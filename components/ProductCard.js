"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categories, formatPrice } from "@/lib/data";
import { useCart } from "./CartContext";
import { flyToCart } from "./flyToCart";
import SizePills from "./SizePills";
import { sizeOptions } from "@/lib/cart.mjs";

// tile colour behind each product photo, following its pack (home page colours for the four range packs)
const TILE = {
  pure: "#1F4A2E", sidr: "#3A2A14", phulai: "#EADBA8", comb: "#F2C14E",
  salt: "#F3DCDA", oil: "#4E7D23", ghee: "#F7C934", gift: "#E6D3A3",
};
const catLabel = Object.fromEntries(categories.map((c) => [c.id, c.label]));

export default function ProductCard({ product: p }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const opts = sizeOptions(p);
  const [sel, setSel] = useState(0);
  const o = opts[sel] || opts[0];
  const imgRef = useRef(null);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  // the product photo flies into the cart icon, then it is added
  const onAdd = () => {
    flyToCart({
      img: imgRef.current,
      onDone: () => {
        add(o.key);
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1200);
      },
    });
  };

  const href = `/shop/${p.id}`;
  const off = o.oldPrice ?Math.round((1 - o.price / o.oldPrice) * 100) : 0;

  return (
    <article className="pc">
      <Link href={href} className="pc-img" style={{ "--tc": TILE[p.category] }} tabIndex={-1} aria-hidden="true">
        {p.inStock === false ? <span className="pc-badge">Out of stock</span> : p.badge && <span className="pc-badge">{p.badge}</span>}
        {off > 0 && <span className="pc-off">-{off}%</span>}
        <img ref={imgRef} src={p.img || "/img/jar-sm.png"} alt="" className={p.img ? "" : p.look} loading="lazy" />
      </Link>
      <div className="pc-body">
        <span className="pc-cat">{catLabel[p.category]}</span>
        <h3 title={p.name}><Link href={href} className="pc-link">{p.short}</Link><small>{o.label}</small></h3>
        <SizePills options={opts} value={sel} onChange={setSel} />
        {p.reviews > 0 && (
          <div className="pc-rate">
            <span aria-label={`${p.rating} out of 5 stars`}>{"★".repeat(Math.round(p.rating || 0))}{"☆".repeat(5 - Math.round(p.rating || 0))}</span>
            ({p.reviews})
          </div>
        )}
        <div className="pc-row">
          <span className="pc-price">
            {o.oldPrice > 0 && <s>{formatPrice(o.oldPrice)}</s>}
            {formatPrice(o.price)}
          </span>
          <button className={`pc-add${added ? " added" : ""}`} onClick={onAdd} disabled={p.inStock === false}>
            <i className={`ti ${added ? "ti-check" : "ti-shopping-bag-plus"}`} aria-hidden="true" />
            {p.inStock === false ? "Sold out" : added ? "Added" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
