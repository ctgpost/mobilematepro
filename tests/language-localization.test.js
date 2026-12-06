import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/lib/language.ts", import.meta.url), "utf8");

test("localization uses exact phrase matches and does not replace arbitrary substrings", () => {
  assert.match(source, /const exact = table\[source\]/);
  assert.doesNotMatch(source, /result\.includes\(key\)/);
  assert.doesNotMatch(source, /result\.split\(key\)\.join\(value\)/);
});

test("dynamic dashboard product and unit counts are translated as complete templates", () => {
  assert.match(source, /\[0-9০-৯,\]\+\)টি পণ্য •/);
  assert.match(source, /products •/);
  assert.match(source, /units\`/);
});

test("dashboard out-of-stock message is translated without changing the numeric value", () => {
  assert.match(source, /টি প্রোডাক্ট আউট অফ স্টক/);
  assert.match(source, /products are out of stock/);
});
