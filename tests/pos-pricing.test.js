import test from "node:test";
import assert from "node:assert/strict";
import { getInitialPosSalePrice, isValidPosSalePrice } from "../src/lib/posPricing.js";

test("every POS cart line starts without an inherited selling price", () => {
  assert.equal(getInitialPosSalePrice(), 0);
});

test("POS requires a finite, positive seller-entered price", () => {
  for (const value of [0, -1, NaN, Infinity, -Infinity]) {
    assert.equal(isValidPosSalePrice(value), false, `expected ${value} to be rejected`);
  }
  for (const value of [0.01, 1, 13500]) {
    assert.equal(isValidPosSalePrice(value), true, `expected ${value} to be accepted`);
  }
});
