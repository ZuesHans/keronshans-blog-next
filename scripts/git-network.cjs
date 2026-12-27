const { spawnSync } = require("node:child_process");

const RETRYABLE_NETWORK_ERROR = /unable to access|recv failure|connection (?:was )?reset|connection (?:timed out|refused)|could not resolve host|failed to connect|operation timed out|remote end hung up unexpectedly|early eof|unexpected disconnect|tls connection|http\s+5\d\d/i;

function isRetryableGitNetworkError(output) {
  return RETRYABLE_NETWORK_ERROR.test(String(output || ""));
}

function runGitWithRetry(args, options = {}) {
  const run = options.run || ((gitArgs) => spawnSync("git", gitArgs, {
    cwd: options.cwd,
    encoding: "utf8",
    windowsHide: true,
    timeout: options.timeoutMs || 30000,
  }));
  const attempts = Math.max(1, options.attempts || 3);
  const wait = options.wait || ((milliseconds) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, milliseconds));
  const onRetry = options.onRetry || (() => {});

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const result = run(args);
    if (result.status === 0) return result;
    const detail = [result.stderr, result.stdout, result.error?.message].filter(Boolean).join("\n").trim();
    if (attempt === attempts || !isRetryableGitNetworkError(detail)) {
      return { ...result, error: detail || "git 命令失败" };
    }
    const delayMs = attempt * 1500;
    onRetry({ attempt, nextAttempt: attempt + 1, delayMs, detail });
    wait(delayMs);
  }
  return { status: 1, error: "git 命令失败" };
}

module.exports = { isRetryableGitNetworkError, runGitWithRetry };
