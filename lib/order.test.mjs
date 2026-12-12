import { test } from "node:test";
import assert from "node:assert/strict";
import { isGujranwala, normalizePhone, priceCart, validateCheckout, waReplyLink } from "./order.mjs";
import { products } from "./data.js";

const good = {
  customer: { name: "Ali", phone: "0300-1234567", city: "Lahore", address: "House 1, Street 2", note: "" },
  payment: { type: "cod" },
  items: { "pure-1kg": 2 },
};

test("normalizePhone accepts Pakistani formats", () => {
  assert.equal(normalizePhone("0300-1234567"), "923001234567");
  assert.equal(normalizePhone("+92 300 1234567"), "923001234567");
  assert.equal(normalizePhone("923001234567"), "923001234567");
  assert.equal(normalizePhone("3001234567"), "923001234567");
  assert.equal(normalizePhone("12345"), null);
  assert.equal(normalizePhone(undefined), null);
});

test("validateCheckout: valid COD order", () => {
  const r = validateCheckout(good);
  assert.equal(r.ok, true);
  assert.equal(r.data.customer.phone, "923001234567");
  assert.equal(r.data.payment.type, "cod");
});

test("validateCheckout: missing name", () => {
  assert.deepEqual(validateCheckout({ ...good, customer: { ...good.customer, name: " " } }), { ok: false, error: "Name is required" });
});

test("validateCheckout: bad phone", () => {
  assert.equal(validateCheckout({ ...good, customer: { ...good.customer, phone: "123" } }).error, "Enter a valid mobile number");
});

test("validateCheckout: online needs transaction ID and method", () => {
  assert.deepEqual(
    validateCheckout({ ...good, payment: { type: "online", methodId: "abc", transactionId: "  " } }),
    { ok: false, error: "Transaction ID required" }
  );
  assert.equal(validateCheckout({ ...good, payment: { type: "online", transactionId: "T1" } }).error, "Choose a payment account");
  const ok = validateCheckout({ ...good, payment: { type: "online", methodId: "abc", transactionId: " T123 " } });
  assert.equal(ok.ok, true);
  assert.equal(ok.data.payment.transactionId, "T123");
});

test("validateCheckout: bad payment type", () => {
  assert.equal(validateCheckout({ ...good, payment: { type: "card" } }).error, "Choose a payment method");
});

test("validateCheckout: quantities and empty cart", () => {
  assert.equal(validateCheckout({ ...good, items: { "pure-1kg": 0 } }).error, "Invalid quantity");
  assert.equal(validateCheckout({ ...good, items: { "pure-1kg": 100 } }).error, "Invalid quantity");
  assert.equal(validateCheckout({ ...good, items: { "pure-1kg": 1.5 } }).error, "Invalid quantity");
  assert.equal(validateCheckout({ ...good, items: {} }).error, "Cart is empty");
  assert.equal(validateCheckout({ ...good, items: null }).error, "Cart is empty");
});

test("validateCheckout: garbage body", () => {
  assert.equal(validateCheckout(null).ok, false);
  assert.equal(validateCheckout("x").ok, false);
});

test("priceCart uses product prices", () => {
  const r = priceCart({ "pure-1kg": 2 }, products);
  assert.equal(r.total, 3500);
  assert.equal(r.subtotal, 3500);
  assert.equal(r.delivery, 0);
  assert.deepEqual(r.lines[0], { slug: "pure-1kg", name: products[0].name, weight: "1 KG", price: 1750, qty: 2 });
  assert.deepEqual(r.missing, []);
});

test("priceCart adds Rs.250 delivery in Gujranwala only", () => {
  const g = priceCart({ "pure-1kg": 1 }, products, "Gujranwala");
  assert.equal(g.delivery, 250);
  assert.equal(g.total, 1750 + 250);
  assert.equal(priceCart({ "pure-1kg": 1 }, products, "Lahore").delivery, 0);
  assert.equal(priceCart({}, products, "Gujranwala").delivery, 0);
});

test("isGujranwala matches common spellings, not Gujrat", () => {
  for (const c of ["Gujranwala", "gujranwala cantt", "GUJRANWLA", "Gujranwalla", "grw", "گوجرانوالہ"]) assert.equal(isGujranwala(c), true, c);
  for (const c of ["Gujrat", "Lahore", "", null]) assert.equal(isGujranwala(c), false, String(c));
});

test("priceCart prices gift boxes", () => {
  const r = priceCart({ "box:desi-ghee-1kg|pink-salt-500g|pure-1kg": 1 }, products);
  assert.equal(r.total, 1750 + 450 + 2800);
});

test("priceCart reports unknown and out-of-stock items", () => {
  const list = products.map((p) => (p.id === "desi-ghee-1kg" ? { ...p, inStock: false } : p));
  const r = priceCart({ "pure-1kg": 1, "nope": 3, "desi-ghee-1kg": 1 }, list);
  assert.equal(r.total, 1750);
  assert.deepEqual(r.missing.sort(), ["desi-ghee-1kg", "nope"]);
});

test("waReplyLink", () => {
  const link = waReplyLink({
    orderNo: "KG-1001", status: "confirmed", total: 3500,
    customer: { name: "Ali", phone: "0300-1234567" },
    items: [{ name: "Pure Honey", weight: "1 KG", qty: 2, price: 1750 }],
  });
  assert.ok(link.startsWith("https://wa.me/923001234567?text="));
  const text = decodeURIComponent(link.split("?text=")[1]);
  assert.ok(text.includes("KG-1001"));
  assert.ok(text.includes("confirm"));
});
