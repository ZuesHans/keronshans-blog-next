const fs = require("node:fs");
const path = require("node:path");
const matter = require("gray-matter");
const { sha256 } = require("./content-contract.cjs");
const { unified } = require("unified");
const remarkParse = require("remark-parse").default;

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]);
function inside(root, target) {
  const relative = path.relative(root, target);
  return relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

function vaultRoot(file) {
  let directory = path.dirname(path.resolve(file));
  while (true) {
    if (fs.existsSync(path.join(directory, ".obsidian"))) return directory;
    const parent = path.dirname(directory);
    if (parent === directory) return null;
    directory = parent;
  }
}

function selectionWorkspace(files, fallback) {
  const vaults = files.map(vaultRoot);
  if (vaults[0] && vaults.every((root) => root === vaults[0])) return vaults[0];
  const contentRoots = files.map((file) => {
    let directory = path.dirname(path.resolve(file));
    while (true) {
      if (fs.existsSync(path.join(directory, "site.json")) && fs.existsSync(path.join(directory, "posts"))) return directory;
      const parent = path.dirname(directory);
      if (parent === directory) return null;
      directory = parent;
    }
  });
  return contentRoots[0] && contentRoots.every((root) => root === contentRoots[0]) ? contentRoots[0] : fallback;
}

function findEmbeddedImage(reference, file, workspace) {
  const name = reference.split("|", 1)[0].trim();
  if (!IMAGE_EXTENSIONS.has(path.extname(name).toLowerCase())) throw new Error(`只支持 Obsidian 图片嵌入，不能发布笔记嵌入：![[${reference}]]`);
  const articleCandidate = path.resolve(path.dirname(file), name);
  const vaultCandidate = path.resolve(workspace, name);
  for (const candidate of [...new Set([articleCandidate, vaultCandidate])]) {
    if (!inside(workspace, candidate)) throw new Error(`图片不能位于工作区之外：${name}`);
    if (fs.existsSync(candidate)) return candidate;
  }
  if (name.includes("/") || name.includes("\\")) throw new Error(`图片不存在：${name}`);
  const matches = [];
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || entry.isSymbolicLink()) continue;
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) visit(absolute);
      else if (entry.isFile() && entry.name.toLowerCase() === name.toLowerCase()) matches.push(absolute);
    }
  };
  visit(workspace);
  if (matches.length !== 1) throw new Error(matches.length ? `图片名称不唯一，请在 Obsidian 中使用完整路径：${name}\n${matches.join("\n")}` : `图片不存在：${name}`);
  return matches[0];
}

function normalizeEmbeddedImages(content, file, workspace) {
  const tree = unified().use(remarkParse).parse(content);
  const excluded = [];
  const visit = (node) => {
    if (["code", "inlineCode", "html"].includes(node.type)) excluded.push([node.position.start.offset, node.position.end.offset]);
    if (Array.isArray(node.children)) node.children.forEach(visit);
  };
  visit(tree);
  return content.replace(/!\[\[([^\]\r\n]+)\]\]/g, (whole, reference, offset) => {
    if (excluded.some(([start, end]) => offset >= start && offset < end)) return whole;
    const absolute = findEmbeddedImage(reference, file, workspace);
    const relative = path.relative(path.dirname(file), absolute).replaceAll("\\", "/");
    const alt = path.basename(absolute, path.extname(absolute)).replace(/[\\[\]]/g, "\\$&");
    return `![${alt}](${relative.split("/").map(encodeURIComponent).join("/")})`;
  });
}

function imageReferences(content) {
  const tree = unified().use(remarkParse).parse(content);
  const references = [];
  const definitions = new Map();
  const collectDefinitions = (node) => {
    if (node.type === "definition") definitions.set(node.identifier.toLowerCase(), node.url);
    if (Array.isArray(node.children)) node.children.forEach(collectDefinitions);
  };
  collectDefinitions(tree);
  const visit = (node) => {
    if (node.type === "image" && typeof node.url === "string") references.push(node.url);
    if (node.type === "imageReference") {
      const target = definitions.get(node.identifier.toLowerCase());
      if (!target) throw new Error(`Missing image definition: ${node.identifier}`);
      references.push(target);
    }
    if (Array.isArray(node.children)) node.children.forEach(visit);
  };
  visit(tree);
  return references;
}

function rewriteImageUrls(content, replacements) {
  const tree = unified().use(remarkParse).parse(content);
  const edits = [];
  const visit = (node) => {
    const replacement = replacements.get(node.url);
    if (replacement && ["image", "definition"].includes(node.type)) {
      const title = node.title ? ` ${JSON.stringify(node.title)}` : "";
      const label = String(node.type === "image" ? node.alt || "" : node.label).replace(/[\\[\]]/g, "\\$&");
      edits.push({ start: node.position.start.offset, end: node.position.end.offset,
        text: node.type === "image" ? `![${label}](${replacement}${title})` : `[${label}]: ${replacement}${title}` });
    }
    if (Array.isArray(node.children)) node.children.forEach(visit);
  };
  visit(tree);
  for (const edit of edits.sort((a, b) => b.start - a.start)) content = content.slice(0, edit.start) + edit.text + content.slice(edit.end);
  return content;
}

function readSelected(filePath, kind) {
  if (!/\.md$/i.test(filePath)) throw new Error("请选择 .md 文件");
  const raw = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
  const document = matter(raw, { engines: { javascript() { throw new Error("文章属性请使用 YAML"); } } });
  const data = document.data;
  if (data.status === "draft" || data.draft === true || data.published === false) {
    throw new Error("选中的文章仍是草稿，未加入发布内容");
  }
  if (kind !== "post" || data.schemaVersion !== undefined || data.kind !== undefined) return document;

  const name = path.parse(filePath).name.normalize("NFC");
  const key = sha256(name).slice(0, 16);
  const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) && name.length <= 100 ? name : "post-" + key;
  const heading = document.content.match(/^\s*#\s+([^\n]+)(?:\n|$)/);
  const updatedAt = fs.statSync(filePath).mtime.toISOString();
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : data.date;
  if (heading && (!data.title || data.title === heading[1].trim())) {
    document.content = document.content.slice(heading[0].length).trimStart();
  }
  document.data = {
    schemaVersion: 1, kind: "post", status: "ready", id: "md-" + key, slug,
    title: heading?.[1].trim() || name, category: "study", tags: [], description: "", pinned: false, aliases: [],
    ...data, date: date ?? updatedAt.slice(0, 10),
    updatedAt: data.updatedAt instanceof Date ? data.updatedAt.toISOString() : data.updatedAt ?? updatedAt,
  };
  document.keepPublishedDate = date === undefined;
  return document;
}

module.exports = { readSelected, selectionWorkspace, normalizeEmbeddedImages, imageReferences, rewriteImageUrls };
