const assert = require("node:assert/strict");
const { test } = require("node:test");

test("require loads the same exports as import", async () => {
  const cjs = require("../index.js");
  const esm = await import("../index.js");
  assert.deepEqual(Object.keys(cjs).sort(), Object.keys(esm).sort());
});
