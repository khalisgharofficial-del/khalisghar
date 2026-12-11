"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/admin/orders", label: "Orders", icon: "ti-receipt", badge: "pending" },
  { href: "/admin/products", label: "Products", icon: "ti-package" },
  { href: "/admin/payments", label: "Payment accounts", icon: "ti-wallet" },
  { href: "/admin/messages", label: "Messages", icon: "ti-message-circle", badge: "unread" },
];

export default function AdminShell({ children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState({});
  const isLogin = path === "/admin/login";

  // refresh badge numbers on every page change and every minute
  useEffect(() => {
    if (isLogin) return;
    const load = () =>
      fetch("/api/admin/summary", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : {}))
        .then(setCounts)
        .catch(() => {});
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, [path, isLogin]);

  useEffect(() => setOpen(false), [path]);

  if (isLogin) return <div className="ad">{children}</div>;

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  const current = NAV.find((n) => path.startsWith(n.href));

  return (
    <div className={`ad ad-app${open ? " nav-open" : ""}`}>
      <aside className="ad-side">
        <Link href="/admin/orders" className="ad-brand">
          <img src="/logo-mark.png" alt="" />
          <span>
            <b>Khalis Ghar</b>
            <small>Admin portal</small>
          </span>
        </Link>

        <nav className="ad-nav">
          {NAV.map((n) => {
            const num = n.badge ? counts[n.badge] : 0;
            return (
              <Link key={n.href} href={n.href} className={path.startsWith(n.href) ? "on" : ""}>
                <i className={`ti ${n.icon}`} aria-hidden="true" />
                <span>{n.label}</span>
                {num > 0 && <em>{num}</em>}
              </Link>
            );
          })}
        </nav>

        <div className="ad-side-foot">
          <a href="/" target="_blank" rel="noreferrer"><i className="ti ti-world" aria-hidden="true" /> <span>View website</span></a>
          <button onClick={logout}><i className="ti ti-logout" aria-hidden="true" /> <span>Log out</span></button>
        </div>
      </aside>

      <div className="ad-scrim" onClick={() => setOpen(false)} />

      <div className="ad-body">
        <header className="ad-mbar">
          <button onClick={() => setOpen(true)} aria-label="Open menu"><i className="ti ti-menu-2" /></button>
          <b>{current?.label || "Admin"}</b>
          <img src="/logo-mark.png" alt="" />
        </header>
        <div className="ad-main">{children}</div>
      </div>
    </div>
  );
}
