"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useProducts } from "./ProductsContext";
import { cartProduct, sanitizeCart, MAX_QTY } from "@/lib/cart.mjs";

const CartContext = createContext(null);
const KEY = "khalis-ghar-cart";

export function CartProvider({ children }) {
  const products = useProducts();
  const [items, setItems] = useState({}); // { productId: qty }
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [loaded, setLoaded] = useState(false);
  const toastTimer = useRef();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      setItems(sanitizeCart(saved, products));
    } catch {}
    setLoaded(true);
  }, [products]);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items, loaded]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    document.body.classList.toggle("no-scroll", open);
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
    return () => {
      document.body.classList.remove("no-scroll");
      window.__lenis?.start();
    };
  }, [open]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  }, []);

  const add = useCallback((id, n = 1) => {
    const p = cartProduct(id, products);
    const qty = Number.isInteger(n) && n > 0 ? n : 1;
    if (!p || !loaded) return;
    setItems((s) => ({ ...s, [id]: Math.min(MAX_QTY, (s[id] || 0) + qty) }));
    if (p) showToast(`${p.short} ${p.weight} added to cart`);
  }, [showToast, loaded, products]);

  const addBox = useCallback((ids) => {
    if (ids.length === 3) add(`box:${[...ids].sort().join('|')}`);
  }, [add]);

  const setQty = useCallback((id, qty) => {
    if (!cartProduct(id, products) || !Number.isInteger(qty) || qty < 0 || qty > MAX_QTY) return;
    setItems((s) => {
      const next = { ...s };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });
  }, [products]);

  const clear = useCallback(() => setItems({}), []);

  const lines = useMemo(
    () =>
      Object.entries(items)
        .map(([id, qty]) => ({ product: cartProduct(id, products), qty }))
        .filter((l) => l.product),
    [items, products]
  );
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.qty * l.product.price, 0);

  const value = { lines, items, count, total, add, addBox, setQty, clear, open, setOpen, toast, loaded };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
