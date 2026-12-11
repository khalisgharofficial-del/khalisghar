"use client";

import { useEffect, useRef, useState } from "react";
import { categories, formatPrice } from "@/lib/data";
import { useCart } from "./CartContext";
import { flyToCart } from "./flyToCart";

// tile colour behind each product photo, following its pack (home page colours for the four range packs)
const TILE = {
  pure: "#1F4A2E", sidr: "#3A2A14", phulai: "#EADBA8", comb: "#F2C14E",
  salt: "#F3DCDA", oil: "#4E7D23", ghee: "#F7C934", gift: "#E6D3A3",
};
const catLabel = Object.fromEntries(categories.map((c) => [c.id, c.label]));

export default function ProductCard({ product: p }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const imgRef = useRef(null);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  // the product photo flies into the cart icon, then it is added
  const onAdd = () => {
    flyToCart({
      img: imgRef.current,
      onDone: () => {
        add(p.id);
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1200);
      },
    });
  };

  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  return (
    <article className="pc">
      <div className="pc-img" style={{ "--tc": TILE[p.category] }}>
        {p.inStock === false ? <span className="pc-badge">Out of stock</span> : p.badge && <span className="pc-badge">{p.badge}</span>}
        {off > 0 && <span className="pc-off">-{off}%</span>}
        <img ref={imgRef} src={p.img || "/img/jar-sm.png"} alt={p.name} className={p.img ? "" : p.look} loading="lazy" />
      </div>
      <div className="pc-body">
        <span className="pc-cat">{catLabel[p.category]}</span>
        <h3 title={p.name}>{p.short}<small>{p.weight}</small></h3>
        {p.reviews > 0 && (
          <div className="pc-rate">
            <span aria-label={`${p.rating} out of 5 stars`}>{"★".repeat(Math.round(p.rating || 0))}{"☆".repeat(5 - Math.round(p.rating || 0))}</span>
            ({p.reviews})
          </div>
        )}
        <div className="pc-row">
          <span className="pc-price">
            {p.oldPrice && <s>{formatPrice(p.oldPrice)}</s>}
            {formatPrice(p.price)}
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
