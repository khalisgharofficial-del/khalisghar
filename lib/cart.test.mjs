import { test } from "node:test";
import assert from "node:assert/strict";
import { cartProduct, sizeKey, sizeOptions } from "./cart.mjs";
import { priceCart } from "./order.mjs";

const honey = { id: "pure-1kg", name: "Pure Honey 1 KG", short: "Pure Honey", weight: "1 KG", price: 1750, oldPrice: 1850,
  sizes: [{ label: "500 g", price: 950 }, { label: "2 KG", price: 3400, oldPrice: 3600 }] };
const ghee = { id: "desi-ghee-1kg", name: "Desi Ghee", short: "Desi Ghee", weight: "1 KG", price: 2800 };
const list = [honey, ghee];

test("sizeKey makes a stable key from the label", () => {
  assert.equal(sizeKey("500 g"), "500-g");
  assert.equal(sizeKey(" 2 KG "), "2-kg");
  assert.equal(sizeKey("½ KG"), "kg");
});

test("sizeOptions: main size first, then extra sizes", () => {
  assert.deepEqual(sizeOptions(honey).map((o) => [o.key, o.label, o.price]), [
    ["pure-1kg", "1 KG", 1750],
    ["pure-1kg~500-g", "500 g", 950],
    ["pure-1kg~2-kg", "2 KG", 3400],
  ]);
  assert.equal(sizeOptions(ghee).length, 1);
});

test("cartProduct resolves a size key to that size's price", () => {
  const p = cartProduct("pure-1kg~500-g", list);
  assert.equal(p.id, "pure-1kg~500-g");
  assert.equal(p.price, 950);
  assert.equal(p.weight, "500 g");
  assert.equal(p.short, "Pure Honey");
  assert.equal(p.oldPrice, undefined);
  assert.equal(cartProduct("pure-1kg~2-kg", list).oldPrice, 3600);
});

test("cartProduct: unknown size or product is null", () => {
  assert.equal(cartProduct("pure-1kg~5-kg", list), null);
  assert.equal(cartProduct("nope~500-g", list), null);
});

test("priceCart prices sizes and rejects removed sizes", () => {
  const r = priceCart({ "pure-1kg~500-g": 2, "pure-1kg": 1, "pure-1kg~9-kg": 1 }, list);
  assert.equal(r.total, 950 * 2 + 1750);
  assert.deepEqual(r.missing, ["pure-1kg~9-kg"]);
  assert.equal(r.lines[0].weight, "500 g");
});

test("priceCart: out-of-stock product blocks all its sizes", () => {
  const r = priceCart({ "pure-1kg~500-g": 1 }, [{ ...honey, inStock: false }]);
  assert.deepEqual(r.missing, ["pure-1kg~500-g"]);
});
