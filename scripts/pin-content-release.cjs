const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { verifyContent } = require("./content-verify.cjs");

function git(root, ...args) {
  return execFileSync("git", ["-C", root, ...args], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }).trim();
}
function normalized(value) {
  const resolved = path.resolve(value).replaceAll("\\", "/");
  return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}

function inspectContentCheckout(projectRoot, contentRoot) {
  const pin = JSON.parse(fs.readFileSync(path.join(projectRoot, "release.json"), "utf8"));
  const root = path.resolve(contentRoot);
  const releaseRoot = normalized(path.join(projectRoot, ".content"));
  const realRoot = normalized(fs.realpathSync.native(root));
  if (realRoot === releaseRoot || realRoot.startsWith(`${releaseRoot}/`)) throw new Error(".content 是只读发行快照；请选择独立的 keronshans-blog-content 作者内容仓库。");
  if (normalized(git(root, "rev-parse", "--show-toplevel")) !== realRoot) throw new Error("请选择独立内容 Git 仓库的根目录。");
  const remote = git(root, "remote", "get-url", "origin");
  let repository;
  if (remote.startsWith("git@github.com:")) repository = remote.slice("git@github.com:".length).replace(/\.git$/, "");
  else {
    try { const url = new URL(remote); if (url.hostname === "github.com") repository = url.pathname.slice(1).replace(/\.git$/, ""); } catch {}
  }
  if (repository !== pin.contentRepository) throw new Error(`内容仓库必须对应 ${pin.contentRepository}。`);
  if (git(root, "status", "--porcelain")) throw new Error("内容仓库有未提交改动，请先处理后再发布。");
  if (git(root, "branch", "--show-current") !== "main") throw new Error("内容仓库必须位于 main 分支。");
  return { root, pin, contentSha: git(root, "rev-parse", "HEAD") };
}

function pinContentRelease(projectRoot, contentRoot, expectedContentSha) {
  const { root, pin, contentSha } = inspectContentCheckout(projectRoot, contentRoot);
  if (expectedContentSha && pin.contentSha !== expectedContentSha) throw new Error("站点发行版本已被其他操作修改，请重新预览后再准备发行。");
  if (git(root, "rev-parse", "refs/remotes/origin/main") !== contentSha) throw new Error("内容提交尚未推送到 origin/main，不能准备站点发行。");
  const verified = verifyContent(root);
  const file = path.join(projectRoot, "release.json");
  const temporary = `${file}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(temporary, `${JSON.stringify({ ...pin, contentSha }, null, 2)}\n`);
    fs.renameSync(temporary, file);
  } finally { if (fs.existsSync(temporary)) fs.rmSync(temporary); }
  return { ok: true, previousContentSha: pin.contentSha, contentSha, snapshotDigest: verified.snapshotDigest };
}

if (require.main === module) {
  try {
    const args = process.argv.slice(2);
    const rootIndex = args.indexOf("--content-root");
    const expectedIndex = args.indexOf("--expected-content-sha");
    if (rootIndex < 0 || !args[rootIndex + 1]) throw new Error("Usage: node scripts/pin-content-release.cjs --content-root <repo> [--expected-content-sha <sha>]");
    console.log(JSON.stringify(pinContentRelease(path.resolve(__dirname, ".."), args[rootIndex + 1], expectedIndex < 0 ? undefined : args[expectedIndex + 1]), null, 2));
  } catch (error) { console.error(`[content-release] ${error.message}`); process.exitCode = 1; }
}
module.exports = { inspectContentCheckout, pinContentRelease };
