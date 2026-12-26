import test from "node:test";
import assert from "node:assert/strict";
import { money } from "../src/lib/money.ts";

test("prices format integer PKR values safely", () => {
  assert.equal(money(0), "Rs. 0");
  assert.equal(money(6500), "Rs. 6,500");
  assert.equal(money(7999), "Rs. 7,999");
  assert.equal(money(-500), "-Rs. 500");
  assert.throws(() => money(NaN));
  assert.throws(() => money(1.5));
});
