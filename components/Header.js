"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/lib/data";
import { useCart } from "./CartContext";
import Logo from "./Logo";

export default function Header() {
  const path = usePathname();
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);
  const prev = useRef(count);

  useEffect(() => setMenu(false), [path]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (count > prev.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 400);
      prev.current = count;
      return () => clearTimeout(t);
    }
    prev.current = count;
  }, [count]);

  const isActive = (href) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className={`header${scrolled ? " scrolled" : ""}`}>
      <div className="topbar">
        <div className="topbar-in">
          <span><i className="ti ti-truck-delivery" /> Cash on delivery across Pakistan</span>
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer"><i className="ti ti-brand-whatsapp" /> Order on WhatsApp {site.phone}</a>
        </div>
      </div>
      <div className="header-shell">
        <Logo />
        <nav className="nav" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={isActive(n.href) ? "active" : ""}>{n.label}</Link>
          ))}
        </nav>
        <div className="header-actions">
          <a className="header-call" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
            <i className="ti ti-brand-whatsapp" />
            <span><small>Order on WhatsApp</small><b>{site.phone}</b></span>
          </a>
          <button className="icon-btn" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
            <i className="ti ti-shopping-bag" />
            {count > 0 && <span className={`count${bump ? " bump" : ""}`}>{count}</span>}
          </button>
          <Link href="/shop" className="btn btn-gold btn-sm">Order now <i className="ti ti-arrow-up-right" aria-hidden="true" /></Link>
          <button className="icon-btn menu-btn" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
            <i className={`ti ${menu ? "ti-x" : "ti-menu-2"}`} />
          </button>
        </div>
      </div>
      <nav className={`mobile-nav${menu ? " open" : ""}`} aria-label="Mobile">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className={isActive(n.href) ? "active" : ""}>{n.label}</Link>
        ))}
      </nav>
    </header>
  );
}
