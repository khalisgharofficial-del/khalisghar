// Checkout validation, server-side pricing and the WhatsApp reply link.
// Pure functions: used by the API routes and the admin portal, tested with `npm test`.
import { cartProduct, MAX_QTY } from "./cart.mjs";

export const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

// "0300-1234567", "+92 300 1234567", "923001234567", "3001234567" -> "923001234567"
export function normalizePhone(input) {
  if (typeof input !== "string") return null;
  let d = input.replace(/\D/g, "");
  if (d.startsWith("0092")) d = d.slice(2);
  if (d.startsWith("03") && d.length === 11) d = "92" + d.slice(1);
  else if (d.startsWith("3") && d.length === 10) d = "92" + d;
  return /^923\d{9}$/.test(d) ? d : null;
}

const str = (v, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (error) => ({ ok: false, error });

export function validateCheckout(body) {
  if (!body || typeof body !== "object") return fail("Invalid request");
  const c = body.customer && typeof body.customer === "object" ? body.customer : {};
  const customer = {
    name: str(c.name, 100),
    phone: normalizePhone(c.phone),
    city: str(c.city, 80),
    address: str(c.address, 400),
    note: str(c.note, 500),
  };
  if (!customer.name) return fail("Name is required");
  if (!customer.phone) return fail("Enter a valid mobile number");
  if (!customer.city) return fail("City is required");
  if (!customer.address) return fail("Address is required");

  const p = body.payment && typeof body.payment === "object" ? body.payment : {};
  if (p.type !== "cod" && p.type !== "online") return fail("Choose a payment method");
  const payment = { type: p.type };
  if (p.type === "online") {
    payment.transactionId = str(p.transactionId, 100);
    payment.methodId = str(p.methodId, 50);
    if (!payment.transactionId) return fail("Transaction ID required");
    if (!payment.methodId) return fail("Choose a payment account");
  }

  const raw = body.items;
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || Object.keys(raw).length === 0) return fail("Cart is empty");
  const items = {};
  for (const [key, qty] of Object.entries(raw)) {
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return fail("Invalid quantity");
    items[key] = qty;
  }
  return { ok: true, data: { customer, payment, items } };
}

const available = (key, products) => {
  const ids = key.startsWith("box:") ? key.slice(4).split("|") : [key.split("~")[0]];
  return ids.every((id) => products.find((p) => p.id === id)?.inStock !== false);
};

// Gujranwala: fixed charge (Rs.). Every other city: charged by distance (km), told to the
// customer when we confirm the order, and the order must be at least minKgOutside.
export const DELIVERY = { gujranwala: 250, minKgOutside: 5 };

// "Gujranwala", "gujranwla", "GRW", "Gujranwala Cantt", "گوجرانوالہ" -> true. "Gujrat" -> false.
export function isGujranwala(city) {
  const s = String(city || "").trim();
  if (s.includes("گوجرانوال")) return true;
  const c = s.toLowerCase().replace(/[^a-z]/g, "");
  return c === "grw" || /^guj.*w.*l/.test(c);
}

export const isOutsideCity = (city) => Boolean(String(city || "").trim()) && !isGujranwala(city);

// Rs. amount, or null = "by distance (km)", not known yet. No city -> 0.
export const deliveryFee = (city) => (isGujranwala(city) ? DELIVERY.gujranwala : isOutsideCity(city) ? null : 0);

// "1 KG" -> 1, "500 g" -> 0.5, "1 Litre" -> 1 (a litre counts as a kg), unknown -> 0
export function labelKg(label) {
  const m = String(label || "").toLowerCase().match(/(\d+(?:\.\d+)?)\s*(kg|kilo|g|ml|l)/);
  if (!m) return 0;
  return m[2] === "g" || m[2] === "ml" ? Number(m[1]) / 1000 : Number(m[1]);
}

// Total weight of a cart ({ key: qty }) in kg; a gift box is the sum of its packs.
export function cartKg(items, products) {
  let kg = 0;
  for (const [key, qty] of Object.entries(items)) {
    const ids = key.startsWith("box:") ? key.slice(4).split("|") : [key];
    for (const id of ids) kg += labelKg(cartProduct(id, products)?.weight) * qty;
  }
  return Math.round(kg * 1000) / 1000;
}

// Error text when an order for another city is under the minimum weight, else "".
export function minOrderError(city, kg) {
  if (!isOutsideCity(city) || kg >= DELIVERY.minKgOutside) return "";
  return `For any city outside Gujranwala, the minimum order is ${DELIVERY.minKgOutside} kg. Your cart is ${kg} kg, please add ${Math.round((DELIVERY.minKgOutside - kg) * 1000) / 1000} kg more.`;
}

// Prices every cart line from the given product list (never from the browser).
export function priceCart(items, products, city = "") {
  const lines = [];
  const missing = [];
  for (const [key, qty] of Object.entries(items)) {
    const p = cartProduct(key, products);
    if (!p || !available(key, products)) {
      missing.push(key);
      continue;
    }
    lines.push({ slug: key, name: p.name, weight: p.weight, price: p.price, qty });
  }
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const delivery = lines.length ? deliveryFee(city) : 0;
  return { lines, subtotal, delivery, total: subtotal + (delivery ?? 0), missing };
}

const STATUS_TEXT = {
  pending: "Humein aap ka order mil gaya hai, jald confirm karenge.",
  confirmed: "Aap ka order confirm ho gaya hai.",
  shipped: "Aap ka order rawana kar diya gaya hai.",
  delivered: "Aap ka order deliver ho gaya hai. Shukriya!",
  cancelled: "Aap ka order cancel kar diya gaya hai.",
};

const rs = (n) => "Rs." + Number(n || 0).toLocaleString("en-PK");

export function waReplyLink(order) {
  const phone = normalizePhone(order.customer?.phone) || "";
  const text =
    `Assalam o Alaikum ${order.customer?.name || ""}! Khalis Ghar se.\n` +
    `Order ${order.orderNo}: ${STATUS_TEXT[order.status] || ""}\n` +
    (order.items || []).map((i) => `• ${i.name} ${i.weight || ""} × ${i.qty}`).join("\n") +
    `\nTotal: ${rs(order.total)}` +
    (order.delivery === null ? " + delivery charges (km ke hisab se)" : "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
