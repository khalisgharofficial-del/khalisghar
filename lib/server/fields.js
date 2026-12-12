// Picks and cleans the editable fields from an admin form body.
const text = (v, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : undefined);
const num = (v) => (v === "" || v === null ? null : Number.isFinite(Number(v)) ? Number(v) : undefined);
const bool = (v) => (typeof v === "boolean" ? v : undefined);

function pick(body, spec) {
  const out = {};
  for (const [k, f] of Object.entries(spec)) {
    if (body?.[k] === undefined) continue;
    const v = f(body[k]);
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export const productFields = (b) => {
  const out = pick(b, {
    slug: (v) => text(v, 80)?.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, ""),
    name: (v) => text(v, 200),
    short: (v) => text(v, 80),
    weight: (v) => text(v, 40),
    category: (v) => text(v, 40),
    price: num,
    oldPrice: num,
    badge: (v) => text(v, 40),
    rating: num,
    reviews: num,
    look: (v) => text(v, 20),
    img: (v) => text(v, 500),
    description: (v) => text(v, 2000),
    inStock: bool,
    active: bool,
    sizes: (v) =>
      Array.isArray(v)
        ? v.slice(0, 10)
            .map((s) => ({ label: text(s?.label, 40), price: num(s?.price), oldPrice: num(s?.oldPrice) }))
            .filter((s) => s.label && typeof s.price === "number" && s.price >= 0)
            .map((s) => (s.oldPrice > 0 ? s : { label: s.label, price: s.price }))
        : undefined,
  });
  // empty optional numbers -> remove the field
  for (const k of ["oldPrice", "rating", "reviews"]) if (out[k] === null) out[k] = undefined;
  if (out.price === null) delete out.price;
  return out;
};

export const methodFields = (b) =>
  pick(b, {
    name: (v) => text(v, 60),
    accountTitle: (v) => text(v, 100),
    accountNumber: (v) => text(v, 60),
    instructions: (v) => text(v, 500),
    enabled: bool,
    sort: num,
  });
