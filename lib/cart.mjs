export const MAX_QTY = 99;

// "500 g" -> "500-g": the part after "~" in a size's cart key
export const sizeKey = (label) =>
  String(label).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Every size a product is sold in: its main size first (key = product id), then extra sizes.
export function sizeOptions(p) {
  const main = { key: p.id, label: p.weight, price: p.price, oldPrice: p.oldPrice };
  const extra = (p.sizes || []).map((s) => ({ key: `${p.id}~${sizeKey(s.label)}`, label: s.label, price: s.price, oldPrice: s.oldPrice }));
  return [main, ...extra];
}

export function cartProduct(key, products) {
  const single = products.find((p) => p.id === key);
  if (single) return single;
  if (key.includes("~")) {
    const base = products.find((p) => p.id === key.slice(0, key.indexOf("~")));
    const opt = base && sizeOptions(base).find((o) => o.key === key);
    if (!opt) return null;
    return { ...base, id: key, weight: opt.label, price: opt.price, oldPrice: opt.oldPrice,
      name: base.name.includes(opt.label) ? base.name : `${base.short} ${opt.label}` };
  }
  if (!key.startsWith('box:')) return null;
  const ids = key.slice(4).split('|');
  const parts = ids.map((id) => products.find((p) => p.id === id));
  if (parts.length !== 3 || parts.some((p) => !p)) return null;
  return { id: key, short: 'Gift box', weight: '3 packs',
    name: `Gift box: ${parts.map((p) => `${p.short} ${p.weight}`).join(' + ')}`,
    price: parts.reduce((sum, p) => sum + p.price, 0), img: parts[0].img };
}

export function sanitizeCart(saved, products) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
  return Object.fromEntries(Object.entries(saved).filter(([key, qty]) =>
    cartProduct(key, products) && Number.isInteger(qty) && qty > 0 && qty <= MAX_QTY));
}
