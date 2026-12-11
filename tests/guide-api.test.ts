import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error Optional server adapter is native JavaScript.
import handler, { safeId, takeBudget, validate } from "../api/guide.mjs";
test("Optional live matcher validates input and restricts output to known ids", () => {
  assert.equal(validate({ question: " hi " }), "hi");
  assert.equal(validate({ question: "a".repeat(361) }), null);
  assert.equal(safeId("traffic-ai"), "traffic-ai");
  assert.equal(safeId("https://example.org"), "unknown");
  assert.equal(safeId("__proto__"), "unknown");
});
test("Live request budget expires after a minute", () => {
  for (let i = 0; i < 8; i++) assert.equal(takeBudget("test", 1000), true);
  assert.equal(takeBudget("test", 1500), false);
  assert.equal(takeBudget("test", 62000), true);
});
test("Unavailable server gives a graceful response", async () => {
  let status = 0;
  let answer = "";
  const res = {
    writeHead(n: number) {
      status = n;
    },
    end(s: string) {
      answer = s;
    },
  };
  const snapshot = process.env.GUIDE_API_KEY;
  delete process.env.GUIDE_API_KEY;
  try {
    await handler({ method: "POST" }, res);
    assert.equal(status, 503);
    assert.match(answer, /Local guide/);
  } finally {
    if (snapshot) process.env.GUIDE_API_KEY = snapshot;
  }
});
