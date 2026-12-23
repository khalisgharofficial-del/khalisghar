"use client";

import { Analytics } from "@vercel/analytics/next";

// Counts shop visits only; admin pages are left out.
function skipAdmin(event) {
  const { pathname } = new URL(event.url);
  return pathname === "/admin" || pathname.startsWith("/admin/") ? null : event;
}

export default function SiteAnalytics() {
  return <Analytics beforeSend={skipAdmin} />;
}
