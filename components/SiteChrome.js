"use client";

import { usePathname } from "next/navigation";

// Public pages get the shop header/footer/cart; /admin gets the bare page.
export default function SiteChrome({ before, after, children }) {
  const admin = usePathname()?.startsWith("/admin");
  if (admin) return children;
  return (
    <>
      {before}
      <main>{children}</main>
      {after}
    </>
  );
}
