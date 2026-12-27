const test = require("node:test");
const assert = require("node:assert/strict");
const { isRetryableGitNetworkError, runGitWithRetry } = require("./git-network.cjs");

test("retries a reset connection and returns the successful git result", () => {
  let calls = 0;
  const retries = [];
  const waits = [];
  const result = runGitWithRetry(["push", "origin", "HEAD:main"], {
    attempts: 3,
    run: () => {
      calls += 1;
      return calls < 3
        ? { status: 128, stderr: "fatal: unable to access remote: Recv failure: Connection was reset" }
        : { status: 0, stdout: "pushed", stderr: "" };
    },
    onRetry: (retry) => retries.push(retry),
    wait: (milliseconds) => waits.push(milliseconds),
  });

  assert.equal(result.status, 0);
  assert.equal(result.stdout, "pushed");
  assert.equal(calls, 3);
  assert.deepEqual(waits, [1500, 3000]);
  assert.equal(retries.length, 2);
});

test("does not retry authentication or repository errors", () => {
  let calls = 0;
  const result = runGitWithRetry(["push"], {
    run: () => { calls += 1; return { status: 128, stderr: "remote: Permission denied" }; },
    wait: () => assert.fail("a permanent error must not wait"),
  });

  assert.equal(result.status, 128);
  assert.match(result.error, /Permission denied/);
  assert.equal(calls, 1);
});

test("recognizes common network-reset messages", () => {
  assert.equal(isRetryableGitNetworkError("Recv failure: Connection was reset"), true);
  assert.equal(isRetryableGitNetworkError("Could not resolve host: github.com"), true);
  assert.equal(isRetryableGitNetworkError("Permission denied (publickey)"), false);
});
