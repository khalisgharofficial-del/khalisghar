"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categories, formatPrice, site } from "@/lib/data";
import { MAX_QTY, sizeOptions } from "@/lib/cart.mjs";
import { useCart } from "./CartContext";
import { flyToCart } from "./flyToCart";
import ProductCard from "./ProductCard";

const TILE = {
  pure: "#1F4A2E", sidr: "#3A2A14", phulai: "#EADBA8", comb: "#F2C14E",
  salt: "#F3DCDA", oil: "#4E7D23", ghee: "#F7C934", gift: "#E6D3A3",
};
const catLabel = Object.fromEntries(categories.map((c) => [c.id, c.label]));

export default function ProductDetail({ product: p, info, related }) {
  const router = useRouter();
  const { add, loaded } = useCart();
  const opts = sizeOptions(p);
  const [sel, setSel] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const o = opts[sel] || opts[0];
  const off = o.oldPrice > o.price ? Math.round((1 - o.price / o.oldPrice) * 100) : 0;
  const soldOut = p.inStock === false;

  // photos: the product's own photo, plus the back of the pack when it is one of the four range packs
  const img = p.img || "/img/jar-sm.png";
  const photos = [img, ...(info?.back && (!p.img || p.img === info.front) ? [info.back] : [])];
  const [shown, setShown] = useState(0);
  const imgRef = useRef(null);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const description = p.description || info?.text || "";

  const addToCart = () => {
    flyToCart({
      img: imgRef.current,
      onDone: () => {
        add(o.key, qty);
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1500);
      },
    });
  };
  const buyNow = () => {
    add(o.key, qty);
    router.push("/checkout");
  };

  const waText = encodeURIComponent(`Assalam o Alaikum, I want to order ${p.short} ${o.label} (x${qty}).`);

  return (
    <div className="pg pd">
      <div className="pg-in">
        <nav className="pd-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <i className="ti ti-chevron-right" aria-hidden="true" />
          <Link href="/shop">Shop</Link>
          <i className="ti ti-chevron-right" aria-hidden="true" />
          <span aria-current="page">{p.short}</span>
        </nav>

        <div className="pd-top">
          <div className="pd-gallery">
            <div className="pd-stage" style={{ "--tc": TILE[p.category] }}>
              {soldOut ? <span className="pc-badge">Out of stock</span> : p.badge && <span className="pc-badge">{p.badge}</span>}
              {off > 0 && <span className="pc-off">-{off}%</span>}
              <img ref={imgRef} key={photos[shown]} src={photos[shown]} alt={p.name} className={p.img ? "" : p.look} />
            </div>
            {photos.length > 1 && (
              <div className="pd-thumbs" role="tablist" aria-label="Product photos">
                {photos.map((src, i) => (
                  <button
                    type="button" key={src} role="tab" aria-selected={i === shown}
                    aria-label={i === 0 ? "Front of pack" : "Back of pack"}
                    className={i === shown ? "on" : ""} style={{ "--tc": TILE[p.category] }}
                    onClick={() => setShown(i)}
                  >
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pd-info">
            <span className="pc-cat">{catLabel[p.category]}{info?.note ? ` · ${info.note}` : ""}</span>
            <h1>{p.name}</h1>
            {info?.urdu && <p className="pd-urdu" lang="ur" dir="rtl">{info.urdu}</p>}

            {p.reviews > 0 && (
              <div className="pd-rate">
                <span aria-label={`${p.rating} out of 5 stars`}>{"★".repeat(Math.round(p.rating || 0))}{"☆".repeat(5 - Math.round(p.rating || 0))}</span>
                {p.rating} · {p.reviews} reviews
              </div>
            )}

            <div className="pd-price">
              <b>{formatPrice(o.price)}</b>
              {off > 0 && <><s>{formatPrice(o.oldPrice)}</s><span className="pd-save">Save {formatPrice(o.oldPrice - o.price)}</span></>}
            </div>

            {description && <p className="pd-lead">{description}</p>}

            {opts.length > 1 && (
              <div className="pd-opt">
                <span className="pd-label">Size: <b>{o.label}</b></span>
                <div className="pd-sizes" role="radiogroup" aria-label="Size">
                  {opts.map((x, i) => (
                    <button type="button" key={x.key} role="radio" aria-checked={i === sel} className={i === sel ? "on" : ""} onClick={() => setSel(i)}>
                      {x.label}
                      <small>{formatPrice(x.price)}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pd-buy">
              <div className="pd-qty" aria-label="Quantity">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Less"><i className="ti ti-minus" /></button>
                <span aria-live="polite">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} disabled={qty >= MAX_QTY} aria-label="More"><i className="ti ti-plus" /></button>
              </div>
              <button type="button" className={`pd-add${added ? " added" : ""}`} onClick={addToCart} disabled={soldOut || !loaded}>
                <i className={`ti ${added ? "ti-check" : "ti-shopping-bag-plus"}`} aria-hidden="true" />
                {soldOut ? "Sold out" : added ? "Added to cart" : "Add to cart"}
              </button>
            </div>
            {!soldOut && (
              <div className="pd-buy2">
                <button type="button" className="pg-btn pg-btn-gold" onClick={buyNow} disabled={!loaded}>
                  Buy now · {formatPrice(o.price * qty)}
                </button>
                <a className="pd-wa" href={`https://wa.me/${site.whatsapp}?text=${waText}`} target="_blank" rel="noreferrer">
                  <i className="ti ti-brand-whatsapp" aria-hidden="true" /> Order on WhatsApp
                </a>
              </div>
            )}

            <ul className="pd-trust">
              <li><i className="ti ti-cash" aria-hidden="true" /><span><b>Cash on delivery</b>Pay when it reaches you</span></li>
              <li><i className="ti ti-truck-delivery" aria-hidden="true" /><span><b>Delivery across Pakistan</b>Gujranwala: any quantity, delivery Rs.250.<br />Any city outside Gujranwala: minimum order 5 kg, delivery by distance (km).</span></li>
              <li><i className="ti ti-certificate" aria-hidden="true" /><span><b>Halal · ISO 9001</b>Printed on every pack</span></li>
            </ul>
          </div>
        </div>

        {(info?.points || info?.steps) && (
          <section className="pd-more">
            {info.points && (
              <div>
                <h2 className="pg-h2">Why it&apos;s different</h2>
                <ul className="pd-points">
                  {info.points.map((x) => (
                    <li key={x.t}><i className={`ti ${x.icon}`} aria-hidden="true" /><span><b>{x.t}</b>{x.s}</span></li>
                  ))}
                </ul>
              </div>
            )}
            {info.steps && (
              <div>
                <h2 className="pg-h2">From source to your kitchen</h2>
                <ol className="pd-steps">
                  {info.steps.map((s) => <li key={s}>{s}</li>)}
                </ol>
              </div>
            )}
          </section>
        )}

        {related.length > 0 && (
          <section className="pd-related">
            <div className="pd-related-head">
              <h2 className="pg-h2">You may also like</h2>
              <Link href="/shop" className="pd-all">All products <i className="ti ti-arrow-right" aria-hidden="true" /></Link>
            </div>
            <div className="sg-grid pd-grid">
              {related.map((x) => <ProductCard key={x.id} product={x} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
