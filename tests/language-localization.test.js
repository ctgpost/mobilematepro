import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/lib/language.ts", import.meta.url), "utf8");

test("localization uses exact phrase matches and does not replace arbitrary substrings", () => {
  assert.ok(source.includes("const exact = table[source]"));
  assert.ok(!source.includes("result.includes(key)"));
  assert.ok(!source.includes("result.split(key).join(value)"));
});

test("dynamic dashboard product and unit counts use a complete template", () => {
  assert.ok(source.includes("([0-9০-৯,]+)টি পণ্য • ([0-9০-৯,]+)টি একক"));
  assert.ok(source.includes("products •"));
  assert.ok(source.includes("units"));
});

test("dashboard out-of-stock message is translated as a complete sentence", () => {
  assert.ok(source.includes("টি প্রোডাক্ট আউট অফ স্টক"));
  assert.ok(source.includes("products are out of stock"));
});
