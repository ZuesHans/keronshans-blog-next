const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const script = path.join(__dirname, "publish-selection.cjs");
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function run(file, out, extra = []) {
  return spawnSync(process.execPath, [script, "--file", file, "--out", out, ...extra], { encoding: "utf8" });
}

function post(id, slug, body) {
  return `---\nschemaVersion: 1\nkind: post\nid: ${id}\nslug: ${slug}\nstatus: ready\ntitle: ${slug}\ndate: '2026-10-03'\nupdatedAt: '2026-10-03T12:00:00+08:00'\ncategory: study\ntags: []\ndescription: ''\npinned: false\naliases: []\n---\n${body}\n`;
}

function initGit(directory) {
  for (const args of [["init", "-q"], ["config", "user.email", "test@example.invalid"], ["config", "user.name", "Selection Test"]]) {
    assert.equal(spawnSync("git", ["-C", directory, ...args], { encoding: "utf8" }).status, 0);
  }
  fs.writeFileSync(path.join(directory, "README.md"), "content repo\n");
  for (const args of [["add", "README.md"], ["commit", "-qm", "baseline"]]) assert.equal(spawnSync("git", ["-C", directory, ...args], { encoding: "utf8" }).status, 0);
}

test("plain Markdown gets a stable URL, one heading and the original publication date", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "plain-post-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const out = path.join(root, "content");
  fs.mkdirSync(out);
  initGit(out);
  const file = path.join(root, "二分查找.md");
  const original = "# 二分查找\r\n\r\n![图](sample.png)\r\n";
  fs.writeFileSync(file, original);
  fs.writeFileSync(path.join(root, "sample.png"), png);
  fs.utimesSync(file, 1704067200, 1704067200);
  const preview = run(file, out, ["--dry-run"]);
  assert.equal(preview.status, 0, preview.stderr);
  const [first] = JSON.parse(preview.stdout).selected;
  assert.match(first.slug, /^post-[a-f0-9]+$/);
  assert.equal(fs.existsSync(path.join(out, first.path)), false);
  const result = run(file, out, ["--commit"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.readFileSync(file, "utf8"), original);
  const read = () => require("gray-matter")(fs.readFileSync(path.join(out, first.path), "utf8"));
  assert.equal(read().data.title, "二分查找");
  assert.doesNotMatch(read().content, /# 二分查找/);
  assert.match(read().content, /\/assets\/articles\/md-/);
  fs.writeFileSync(file, "# 修改标题\n\n修订。");
  const update = run(file, out, ["--commit"]);
  assert.equal(update.status, 0, update.stderr);
  assert.deepEqual(JSON.parse(update.stdout).selected, [first]);
  assert.equal(read().data.date, "2024-01-01");
  assert.equal(read().data.title, "修改标题");
});

test("short metadata is optional, drafts and invalid explicit schemas stay unpublished", (t) => {
  const { readSelected } = require("./selection-source.cjs");
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "short-post-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const file = path.join(root, "hello-world.md");
  fs.writeFileSync(file, "---\ntags: [DP]\ndate: 2026-04-01\n---\nBody");
  const { data } = readSelected(file, "post");
  assert.equal(data.title, "hello-world");
  assert.equal(data.slug, "hello-world");
  assert.equal(data.date, "2026-04-01");
  assert.deepEqual(data.tags, ["DP"]);
  for (const field of ["draft: true", "published: false", "status: draft"]) {
    fs.writeFileSync(file, "---\n" + field + "\n---\nPrivate");
    assert.throws(() => readSelected(file, "post"), /草稿/);
  }
  fs.writeFileSync(file, "---\nschemaVersion: 1\nkind: post\n---\nIncomplete");
  assert.equal(readSelected(file, "post").data.id, undefined);
});

test("publishes a selected article and only its referenced local images", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "selection-publish-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const workspace = path.join(root, "notes");
  const articleDir = path.join(workspace, "算法");
  const out = path.join(root, "content");
  fs.mkdirSync(path.join(articleDir, "images"), { recursive: true });
  fs.mkdirSync(out);
  fs.writeFileSync(path.join(articleDir, "images", "used.png"), png);
  fs.writeFileSync(path.join(articleDir, "images", "unused.png"), png);
  const file = path.join(articleDir, "二分.md");
  fs.writeFileSync(file, post("post_binary", "binary-search", "![图](images/used.png)\n\n正文。"));
  initGit(out);

  const preview = run(file, out, ["--dry-run"]);
  assert.equal(preview.status, 0, preview.stderr);
  const summary = JSON.parse(preview.stdout);
  assert.equal(summary.mode, "dry-run");
  assert.deepEqual(summary.referencedAssets, ["assets/articles/post_binary/images/used.png"]);
  assert.equal(summary.changedFiles.some((item) => item.path.includes("unused")), false);
  assert.equal(fs.existsSync(path.join(out, "posts", "binary-search.md")), false);

  const published = run(file, out, ["--commit"]);
  assert.equal(published.status, 0, published.stderr);
  assert.equal(fs.existsSync(path.join(out, "posts", "binary-search.md")), true);
  assert.equal(fs.existsSync(path.join(out, "assets", "articles", "post_binary", "images", "used.png")), true);
  assert.equal(fs.existsSync(path.join(out, "assets", "articles", "post_binary", "images", "unused.png")), false);
  assert.match(fs.readFileSync(path.join(out, "posts", "binary-search.md"), "utf8"), /\/assets\/articles\/post_binary\/images\/used\.png/);
});

test("a one-character revision does not rewrite unchanged assets", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "selection-revision-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const workspace = path.join(root, "notes");
  const articleDir = path.join(workspace, "draft");
  const out = path.join(root, "content");
  fs.mkdirSync(path.join(articleDir, "images"), { recursive: true });
  fs.mkdirSync(out);
  const image = path.join(articleDir, "images", "diagram.png");
  fs.writeFileSync(image, png);
  const file = path.join(articleDir, "article.md");
  fs.writeFileSync(file, post("post_revision", "revision", "![图](images/diagram.png)\n\n正文。"));
  initGit(out);
  assert.equal(run(file, out, ["--workspace", workspace, "--commit"]).status, 0);
  const assetHash = require("node:crypto").createHash("sha256").update(fs.readFileSync(image)).digest("hex");
  fs.writeFileSync(file, post("post_revision", "revision", "![图](images/diagram.png)\n\n正文，"));
  const result = run(file, out, ["--workspace", workspace, "--commit"]);
  assert.equal(result.status, 0, result.stderr);
  const assets = fs.readdirSync(path.join(out, "assets", "articles", "post_revision", "images"));
  assert.deepEqual(assets, ["diagram.png"]);
  assert.equal(require("node:crypto").createHash("sha256").update(fs.readFileSync(image)).digest("hex"), assetHash);
  const changed = JSON.parse(result.stdout).changedFiles.map((item) => item.path);
  assert.equal(changed.some((item) => item.includes("assets/articles/post_revision")), false);
  assert.equal(changed.includes("posts/revision.md"), true);
});

test("rejects an image outside the selected workspace before touching output", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "selection-boundary-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const workspace = path.join(root, "notes");
  const out = path.join(root, "content");
  const outside = path.join(root, "private.png");
  fs.mkdirSync(workspace, { recursive: true });
  fs.mkdirSync(out);
  fs.writeFileSync(outside, png);
  const file = path.join(workspace, "article.md");
  fs.writeFileSync(file, post("post_boundary", "boundary", "![x](../private.png)"));
  initGit(out);
  const result = run(file, out, ["--workspace", workspace, "--dry-run"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /工作区之外/);
  assert.equal(fs.existsSync(path.join(out, "posts")), false);
});

test("rejects a missing referenced image before touching output", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "selection-missing-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const workspace = path.join(root, "notes");
  const out = path.join(root, "content");
  fs.mkdirSync(workspace, { recursive: true });
  fs.mkdirSync(out);
  const file = path.join(workspace, "article.md");
  fs.writeFileSync(file, post("post_missing", "missing", "![x](images/nope.png)"));
  initGit(out);
  const result = run(file, out, ["--workspace", workspace, "--dry-run"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /图片不存在/);
  assert.equal(fs.existsSync(path.join(out, "posts")), false);
});

test("exports Obsidian images from the vault root and attachment folder without editing notes", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "selection-obsidian-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const vault = path.join(root, "vault");
  const articleDir = path.join(vault, "算法");
  const out = path.join(root, "content");
  fs.mkdirSync(path.join(vault, ".obsidian"), { recursive: true });
  fs.mkdirSync(path.join(articleDir, "sources"), { recursive: true });
  fs.mkdirSync(out);
  fs.writeFileSync(path.join(vault, "root.png"), png);
  fs.writeFileSync(path.join(articleDir, "sources", "屏幕截图 032237.png"), png);
  fs.writeFileSync(path.join(articleDir, "sources", "unused.png"), png);
  const file = path.join(articleDir, "培训.md");
  const raw = post("post_training", "training", "![[root.png]]\n![[屏幕截图 032237.png|700]]\n\n```md\n![[example.png]]\n```\n`![[inline.png]]`").replaceAll("\n", "\r\n");
  fs.writeFileSync(file, `\uFEFF${raw}`);
  initGit(out);
  const result = run(file, out, ["--commit"]);
  assert.equal(result.status, 0, result.stderr);
  const summary = JSON.parse(result.stdout);
  assert.equal(summary.referencedAssets.length, 2);
  assert.equal(summary.referencedAssets.some((asset) => /\s/.test(asset) || asset.includes("unused")), false);
  const exported = fs.readFileSync(path.join(out, "posts", "training.md"), "utf8");
  assert.match(exported, /!\[root\]\(\/assets\/articles\/post_training\//);
  assert.match(exported, /```md\n!\[\[example.png\]\]\n```/);
  assert.match(exported, /`!\[\[inline.png\]\]`/);
  assert.equal(exported.includes("\r"), false);
  assert.equal(fs.readFileSync(file, "utf8"), `\uFEFF${raw}`);
});

test("refuses ambiguous Obsidian attachment names instead of selecting a private image", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "selection-ambiguous-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const vault = path.join(root, "vault");
  const out = path.join(root, "content");
  for (const dir of [".obsidian", "notes", "a", "b"]) fs.mkdirSync(path.join(vault, dir), { recursive: true });
  fs.mkdirSync(out);
  for (const dir of ["a", "b"]) fs.writeFileSync(path.join(vault, dir, "duplicate.png"), png);
  const file = path.join(vault, "notes", "article.md");
  fs.writeFileSync(file, post("post_duplicate", "duplicate", "![[duplicate.png]]"));
  initGit(out);
  const result = run(file, out, ["--dry-run"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /图片名称不唯一/);
  assert.equal(fs.existsSync(path.join(out, "posts")), false);
});

test("uses safe URLs for standard Markdown images with spaces and parent directories", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "selection-spaces-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const workspace = path.join(root, "notes");
  const articleDir = path.join(workspace, "articles");
  const out = path.join(root, "content");
  fs.mkdirSync(articleDir, { recursive: true });
  fs.mkdirSync(out);
  fs.writeFileSync(path.join(workspace, "图 1.png"), png);
  const file = path.join(articleDir, "article.md");
  fs.writeFileSync(file, post("post_spaces", "spaces", '![图](<../图 1.png> "说明")\n\n```md\n![示例](<../图 1.png>)\n```'));
  initGit(out);
  const result = run(file, out, ["--workspace", workspace, "--commit"]);
  assert.equal(result.status, 0, result.stderr);
  const exported = fs.readFileSync(path.join(out, "posts", "spaces.md"), "utf8");
  assert.match(exported, /!\[图\]\(\/assets\/articles\/post_spaces\/[a-f0-9]+\.png "说明"\)/);
  assert.match(exported, /```md\n!\[示例\]\(<\.\.\/图 1.png>\)\n```/);
});

test("explicit workspace boundaries apply to Obsidian root attachments", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "selection-explicit-vault-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const vault = path.join(root, "vault");
  const notes = path.join(vault, "notes");
  const out = path.join(root, "content");
  fs.mkdirSync(path.join(vault, ".obsidian"), { recursive: true });
  fs.mkdirSync(notes);
  fs.mkdirSync(out);
  fs.writeFileSync(path.join(vault, "root.png"), png);
  const file = path.join(notes, "article.md");
  fs.writeFileSync(file, post("post_boundary", "boundary", "![[../root.png]]"));
  initGit(out);
  const result = run(file, out, ["--workspace", notes, "--dry-run"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /工作区之外/);
  assert.equal(fs.existsSync(path.join(out, "posts")), false);
});

test("site-only publishing previews profile, home and media changes while retaining published articles", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "selection-site-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const author = path.join(root, "author"); const out = path.join(root, "content");
  fs.mkdirSync(author); fs.mkdirSync(out); initGit(out);
  const file = path.join(author, "original.md");
  fs.writeFileSync(file, post("post_keep", "keep", "Original article"));
  assert.equal(run(file, out, ["--commit"]).status, 0);
  const original = fs.readFileSync(path.join(out, "posts", "keep.md"), "utf8");
  const site = require("./site-config.cjs").normalizeSiteConfig({ title: "Updated site", author: { name: "Updated author", avatar: "/assets/site/avatar.png", bio: "Updated profile" }, homepage: { heroTitle: "New homepage", featuredPostSlugs: ["keep"] } });
  fs.mkdirSync(path.join(author, "assets", "site"), { recursive: true });
  fs.writeFileSync(path.join(author, "assets", "site", "avatar.png"), png);
  fs.writeFileSync(path.join(author, "site.json"), JSON.stringify(site));
  const args = [script, "--out", out, "--site", path.join(author, "site.json")];
  const preview = spawnSync(process.execPath, [...args, "--dry-run"], { encoding: "utf8" });
  assert.equal(preview.status, 0, preview.stderr);
  const summary = JSON.parse(preview.stdout);
  assert.equal(summary.siteIncluded, true);
  assert.equal(summary.changedFiles.some((item) => item.path === "site.json"), true);
  assert.equal(summary.changedFiles.some((item) => item.path === "assets/site/avatar.png"), true);
  assert.equal(summary.changedFiles.some((item) => item.path.startsWith("posts/")), false);
  assert.notEqual(JSON.parse(fs.readFileSync(path.join(out, "site.json"))).title, site.title);
  const result = spawnSync(process.execPath, [...args, "--commit"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.readFileSync(path.join(out, "posts", "keep.md"), "utf8"), original);
  assert.equal(JSON.parse(fs.readFileSync(path.join(out, "site.json"))).author.bio, site.author.bio);
});

test("publishes an article with relative images and site settings in one commit", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "selection-library-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const notes = path.join(root, "notes");
  const out = path.join(root, "content");
  fs.mkdirSync(notes);
  fs.mkdirSync(out);
  initGit(out);
  fs.writeFileSync(path.join(notes, "image.png"), png);
  const source = path.join(notes, "note.md");
  fs.writeFileSync(source, post("post_note", "note", "![image](image.png)"));
  const site = require("./site-config.cjs").normalizeSiteConfig({ homepage: { featuredPostSlugs: ["note"] } });
  const siteFile = path.join(root, "site.json");
  fs.writeFileSync(siteFile, JSON.stringify(site));

  const result = run(source, out, ["--site", siteFile, "--commit"]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).referencedAssets, ["assets/articles/post_note/image.png"]);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out, "site.json"))).homepage.featuredPostSlugs, ["note"]);
  assert.match(fs.readFileSync(path.join(out, "posts", "note.md"), "utf8"), /\/assets\/articles\/post_note\/image\.png/);
  assert.deepEqual(fs.readFileSync(path.join(out, "assets", "articles", "post_note", "image.png")), png);
});
