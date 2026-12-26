import test from "node:test";
import assert from "node:assert/strict";
import { products } from "../src/data/products.ts";
import {
  filterProducts,
  searchSchema,
} from "../src/features/catalog/search.ts";

test("filters intersect category, size, color and integer PKR price", () => {
  const search = searchSchema.parse({
    category: "Clean Leather",
    size: "M",
    color: "Black",
    maxPrice: "7000",
  });
  const result = filterProducts(products, search);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, "rl-black");

  assert.equal(
    filterProducts(
      products,
      searchSchema.parse({ category: "Racing", color: "Green" }),
    ).length,
    0,
  );
});

test("sort preserves input and invalid URL parameters recover safely", () => {
  const original = products.map((p) => p.id);
  const low = filterProducts(
    products,
    searchSchema.parse({ sort: "price-low" }),
  );
  assert.ok(low.every((p, i) => !i || low[i - 1].price <= p.price));
  const high = filterProducts(
    products,
    searchSchema.parse({ sort: "price-high" }),
  );
  assert.equal(high[0].price, low.at(-1)!.price);
  assert.deepEqual(
    products.map((p) => p.id),
    original,
  );
  const defaults = searchSchema.parse({
    category: "bad",
    sort: "bad",
    maxPrice: "NaN",
  });
  assert.equal(defaults.category, "All");
  assert.equal(defaults.sort, "featured");
  assert.equal(defaults.maxPrice, 100000);
});
