"use client";

import { useMemo, useState } from "react";
import { categories, formatPrice } from "@/lib/data";
import { useProducts } from "./ProductsContext";
import ProductCard from "./ProductCard";

const PRICES = [
  { id: "all", label: "Any price", test: () => true },
  { id: "u1000", label: `Under ${formatPrice(1000)}`, test: (p) => p.price < 1000 },
  { id: "1to2", label: `${formatPrice(1000)} – ${formatPrice(2000)}`, test: (p) => p.price >= 1000 && p.price <= 2000 },
  { id: "o2000", label: `Over ${formatPrice(2000)}`, test: (p) => p.price > 2000 },
];
const FLAGS = [
  { id: "sale", label: "On sale", icon: "ti-discount", test: (p) => !!p.oldPrice },
  { id: "new", label: "New arrivals", icon: "ti-sparkles", test: (p) => p.badge === "New" },
  { id: "top", label: "Top rated (5★)", icon: "ti-star", test: (p) => p.rating === 5 && p.reviews > 0 },
];

export default function ShopGrid() {
  const products = useProducts();
  const catCount = useMemo(() => Object.fromEntries(
    categories.map((c) => [c.id, c.id === "all" ? products.length : products.filter((p) => p.category === c.id).length])
  ), [products]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [price, setPrice] = useState("all");
  const [flags, setFlags] = useState([]);
  const [sort, setSort] = useState("popular");
  const [open, setOpen] = useState(false); // filter panel on phones

  const toggleFlag = (id) => setFlags((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const clearAll = () => { setQ(""); setCat("all"); setPrice("all"); setFlags([]); };

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const pr = PRICES.find((x) => x.id === price);
    const l = products.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        pr.test(p) &&
        flags.every((id) => FLAGS.find((f) => f.id === id).test(p)) &&
        (!term || `${p.name} ${p.short}`.toLowerCase().includes(term))
    );
    if (sort === "low") return [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...l].sort((a, b) => b.price - a.price);
    if (sort === "rated") return [...l].sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0));
    return l;
  }, [q, cat, price, flags, sort, products]);

  // the filters that are on, shown as removable chips above the grid
  const active = [
    q.trim() && { k: "q", label: `“${q.trim()}”`, off: () => setQ("") },
    cat !== "all" && { k: "cat", label: categories.find((c) => c.id === cat).label, off: () => setCat("all") },
    price !== "all" && { k: "price", label: PRICES.find((x) => x.id === price).label, off: () => setPrice("all") },
    ...flags.map((id) => ({ k: id, label: FLAGS.find((f) => f.id === id).label, off: () => toggleFlag(id) })),
  ].filter(Boolean);

  return (
    <div className="sg">
      <aside className={`sg-side${open ? " open" : ""}`} aria-label="Filters">
        <div className="sg-side-head">
          <b><i className="ti ti-adjustments-horizontal" aria-hidden="true" /> Filters</b>
          {active.length > 0 && <button type="button" className="sg-clear" onClick={clearAll}>Clear all</button>}
        </div>

        <div className="sg-block">
          <label className="sg-search">
            <i className="ti ti-search" aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" />
          </label>
        </div>

        <div className="sg-block">
          <h4>Category</h4>
          <ul className="sg-opts">
            {categories.map((c) => (
              <li key={c.id}>
                <button type="button" className={`sg-opt${cat === c.id ? " on" : ""}`} onClick={() => setCat(c.id)} aria-pressed={cat === c.id}>
                  <span className="sg-radio" aria-hidden="true" />
                  {c.label}
                  <span className="sg-n">{catCount[c.id]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="sg-block">
          <h4>Price</h4>
          <ul className="sg-opts">
            {PRICES.map((x) => (
              <li key={x.id}>
                <button type="button" className={`sg-opt${price === x.id ? " on" : ""}`} onClick={() => setPrice(x.id)} aria-pressed={price === x.id}>
                  <span className="sg-radio" aria-hidden="true" />
                  {x.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="sg-block">
          <h4>Show only</h4>
          <ul className="sg-opts">
            {FLAGS.map((f) => (
              <li key={f.id}>
                <button type="button" className={`sg-opt sg-check${flags.includes(f.id) ? " on" : ""}`} onClick={() => toggleFlag(f.id)} aria-pressed={flags.includes(f.id)}>
                  <span className="sg-box" aria-hidden="true"><i className="ti ti-check" /></span>
                  <i className={`ti ${f.icon} sg-flag-ic`} aria-hidden="true" />
                  {f.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <button type="button" className="sg-done" onClick={() => setOpen(false)}>
          Show {list.length} {list.length === 1 ? "product" : "products"}
        </button>
      </aside>

      <div className="sg-main">
        <div className="sg-bar">
          <button type="button" className="sg-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            <i className="ti ti-adjustments-horizontal" aria-hidden="true" /> Filters{active.length ? ` (${active.length})` : ""}
          </button>
          <span className="sg-count">{list.length} {list.length === 1 ? "product" : "products"}</span>
          <select className="sg-sort" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
            <option value="popular">Sort: Popular</option>
            <option value="rated">Top rated</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>

        {active.length > 0 && (
          <div className="sg-active">
            {active.map((a) => (
              <button type="button" key={a.k} className="sg-pill" onClick={a.off} aria-label={`Remove filter ${a.label}`}>
                {a.label} <i className="ti ti-x" aria-hidden="true" />
              </button>
            ))}
            <button type="button" className="sg-clear" onClick={clearAll}>Clear all</button>
          </div>
        )}

        {list.length ? (
          <div className="sg-grid">
            {list.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <div className="sg-empty">
            <i className="ti ti-search-off" aria-hidden="true" />
            <p>No products match these filters.</p>
            <button type="button" className="pg-btn pg-btn-green" onClick={clearAll}>Clear filters</button>
          </div>
        )}
      </div>
    </div>
  );
}
