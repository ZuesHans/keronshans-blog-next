const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");
const { publishSelection } = require("./publish-selection.cjs");
const { inspectContentCheckout, pinContentRelease } = require("./pin-content-release.cjs");

const root = path.resolve(__dirname, "..");

function preview(directory, summary) {
  require("./init-content-module.cjs");
  const port = process.env.PORT || "4317";
  console.log(`文章预览 http://127.0.0.1:${port}/posts/${summary.selected[0].slug}`);
  console.log("按 Ctrl+C 退出。修改原稿后重新运行预览命令。");
  // Next handles Ctrl+C. Let the parent unwind the publisher's temporary directories.
  process.once("SIGINT", () => {});
  const result = spawnSync(process.execPath, [
    require.resolve("next/dist/bin/next"), "dev", "--webpack", "--hostname", "127.0.0.1", "--port", port,
  ], {
    cwd: root, stdio: "inherit",
    env: { ...process.env, BLOG_CONTENT_ROOT: directory, WRANGLER_LOG_PATH: path.join(root, ".wrangler/logs") },
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}

function main(args) {
  const [file, mode] = args;
  if (!file || file === "--help" || args.length > 2 || (mode && !["--publish", "--dry-run"].includes(mode))) {
    console.log('用法：npm run post -- "文章.md" [--dry-run | --publish]');
    if (file !== "--help") process.exitCode = 1;
    return;
  }
  if (mode !== "--publish") {
    execFileSync(process.execPath, [path.join(__dirname, "checkout-content.cjs")], { stdio: "inherit" });
    const checkout = process.env.BLOG_CONTENT_ROOT || path.join(root, ".content");
    const result = publishSelection(["--file", file, "--out", checkout, "--dry-run"], mode ? undefined : preview);
    if (mode) console.log(JSON.stringify(result, null, 2));
    return;
  }

  const repo = process.env.BLOG_PUBLISH_ROOT || path.join(root, "../keronshans-blog-content");
  const { contentSha, pin } = inspectContentCheckout(root, repo);
  const pushed = execFileSync("git", ["-C", repo, "rev-parse", "origin/main"], { encoding: "utf8" }).trim();
  if (contentSha !== pushed || contentSha !== pin.contentSha) {
    throw new Error("内容仓库 HEAD、origin/main 和 release.json 不一致。请先核对已有提交，未写入或推送。");
  }
  const result = publishSelection(["--file", file, "--out", repo, "--expected-parent-sha", contentSha, "--push", "--ref", "main"]);
  pinContentRelease(root, repo, pin.contentSha);
  console.log(`内容已推送，release.json 已更新。网站部署后可访问 /posts/${result.selected[0].slug}`);
}

try { main(process.argv.slice(2)); }
catch (error) { console.error("[post]", error.message); process.exitCode = 1; }
