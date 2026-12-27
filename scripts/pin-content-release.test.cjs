const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { pinContentRelease, inspectContentCheckout } = require("./pin-content-release.cjs");

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "content-release-pin-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const project = path.join(root, "project");
  const content = path.join(root, "content");
  fs.mkdirSync(project);
  fs.mkdirSync(content);
  const git = (...args) => execFileSync("git", ["-C", content, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  git("init", "-q", "-b", "main");
  git("config", "user.email", "test@example.invalid");
  git("config", "user.name", "Release Test");
  git("config", "core.autocrlf", "false");
  git("remote", "add", "origin", "https://github.com/ZuesHans/keronshans-blog-content.git");
  fs.writeFileSync(path.join(content, "README.md"), "content\n");
  git("add", "README.md");
  git("commit", "-qm", "baseline");
  const previous = git("rev-parse", "HEAD");
  git("update-ref", "refs/remotes/origin/main", previous);
  fs.writeFileSync(path.join(project, "release.json"), JSON.stringify({ schemaVersion: 1, contentRepository: "ZuesHans/keronshans-blog-content", contentSha: previous }));
  const article = path.join(root, "article.md");
  fs.writeFileSync(article, "---\nschemaVersion: 1\nkind: post\nid: post_release\nslug: release\nstatus: ready\ntitle: Release\ndate: '2026-10-11'\nupdatedAt: '2026-10-11T12:00:00+08:00'\ncategory: study\ntags: []\ndescription: ''\npinned: false\naliases: []\n---\nbody\n");
  execFileSync(process.execPath, [path.join(__dirname, "publish-selection.cjs"), "--file", article, "--out", content, "--commit"], { stdio: ["ignore", "pipe", "pipe"] });
  return { project, content, git, previous, sha: git("rev-parse", "HEAD") };
}

test("pins the verified pushed content commit and preserves the pin on stale or unpushed input", (t) => {
  const f = fixture(t);
  const file = path.join(f.project, "release.json");
  const before = fs.readFileSync(file, "utf8");
  assert.throws(() => pinContentRelease(f.project, f.content, f.previous), /尚未推送/);
  assert.equal(fs.readFileSync(file, "utf8"), before);
  f.git("update-ref", "refs/remotes/origin/main", f.sha);
  assert.throws(() => pinContentRelease(f.project, f.content, "0".repeat(40)), /其他操作修改/);
  assert.equal(fs.readFileSync(file, "utf8"), before);
  const prepared = pinContentRelease(f.project, f.content, f.previous);
  assert.equal(prepared.contentSha, f.sha);
  assert.equal(JSON.parse(fs.readFileSync(file, "utf8")).contentSha, f.sha);
  assert.match(prepared.snapshotDigest, /^[a-f0-9]{64}$/);
  fs.appendFileSync(path.join(f.content, "posts", "release.md"), "changed\n");
  assert.throws(() => inspectContentCheckout(f.project, f.content), /未提交/);
});

test("refuses the read-only release checkout and a different content remote", (t) => {
  const f = fixture(t);
  const readonly = path.join(f.project, ".content");
  fs.mkdirSync(readonly);
  assert.throws(() => inspectContentCheckout(f.project, readonly), /只读发行/);
  f.git("remote", "set-url", "origin", "https://github.com/other/private-notes.git");
  assert.throws(() => inspectContentCheckout(f.project, f.content), /内容仓库必须对应/);
});
