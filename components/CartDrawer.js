"use client";

import { useEffect } from "react";
import { useCart } from "./CartContext";
import { formatPrice, site } from "@/lib/data";

export default function CartDrawer() {
  const { lines, total, setQty, open, setOpen, toast } = useCart();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  const orderText = encodeURIComponent(
    "Assalam o Alaikum Khalis Ghar! Mujhe ye order karna hai:\n" +
      lines.map((l) => `• ${l.product.name} × ${l.qty} = ${formatPrice(l.qty * l.product.price)}`).join("\n") +
      `\nTotal: ${formatPrice(total)}`
  );

  return (
    <>
      <div className={`overlay${open ? " open" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer${open ? " open" : ""}`} aria-hidden={!open} aria-label="Shopping cart">
        <div className="drawer-head">
          <h3>Your Cart</h3>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close cart">
            <i className="ti ti-x" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="drawer-empty">
            <i className="ti ti-shopping-bag" />
            <p>Your cart is empty.</p>
            <a href="/shop" className="btn btn-green btn-sm" style={{ marginTop: 18 }} onClick={() => setOpen(false)}>
              Shop now
            </a>
          </div>
        ) : (
          <>
            <div className="drawer-items" data-lenis-prevent>
              {lines.map(({ product: p, qty }) => (
                <div className="ci" key={p.id}>
                  <div className="thumb"><img src={p.img || "/img/jar-sm.png"} alt="" /></div>
                  <div className="info-t">
                    <b>{p.short}</b>
                    <span>{p.weight} · {formatPrice(p.price)}</span>
                    <div className="qty">
                      <button onClick={() => setQty(p.id, qty - 1)} aria-label="Decrease"><i className="ti ti-minus" /></button>
                      <span>{qty}</span>
                      <button onClick={() => setQty(p.id, qty + 1)} aria-label="Increase"><i className="ti ti-plus" /></button>
                    </div>
                  </div>
                  <button className="rm" onClick={() => setQty(p.id, 0)} aria-label={`Remove ${p.name}`}><i className="ti ti-trash" /></button>
                </div>
              ))}
            </div>
            <div className="drawer-foot">
              <div className="row"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
              <div className="row"><span>Delivery</span><span>At checkout</span></div>
              <div className="row total"><span>Total</span><span>{formatPrice(total)}</span></div>
              <a className="btn btn-green" href="/checkout" onClick={() => setOpen(false)} style={{ width: "100%", justifyContent: "center", marginBottom: 10 }}>
                <i className="ti ti-lock" /> Checkout
              </a>
              <a className="btn btn-wa" href={`https://wa.me/${site.whatsapp}?text=${orderText}`} target="_blank" rel="noreferrer">
                <i className="ti ti-brand-whatsapp" /> Order on WhatsApp
              </a>
              <p style={{ fontSize: 12, color: "var(--muted)", textAlign: "center", marginTop: 10 }}><b>Gujranwala:</b> any quantity, delivery Rs.250.<br /><b>Any city outside Gujranwala:</b> minimum order 5 kg, delivery by distance (km).</p>
            </div>
          </>
        )}
      </aside>
      <div className={`toast${toast ? " show" : ""}`} role="status"><i className="ti ti-circle-check" /> {toast}</div>
    </>
  );
}
