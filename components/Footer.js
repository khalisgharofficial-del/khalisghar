import Link from "next/link";
import { range, site } from "@/lib/data";
import Logo from "./Logo";

const company = [
  { href: "/about", label: "About us" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];
const help = [
  { href: "/contact", label: "Orders & delivery" },
  { href: "/contact", label: "Returns" },
  { href: `https://wa.me/${site.whatsapp}`, label: "WhatsApp support", ext: true },
];
const trust = [
  { icon: "ti-truck-delivery", t: "Cash on delivery" },
  { icon: "ti-certificate", t: "Halal" },
  { icon: "ti-shield-check", t: "Pak Standards" },
  { icon: "ti-award", t: "ISO 9001" },
];

export default function Footer() {
  const wa = `https://wa.me/${site.whatsapp}`;
  return (
    <footer className="ft">
      <div className="ft-in">
        {/* call to action */}
        <div className="ft-cta">
          <div>
            <span className="ft-kicker">Khalis Ghar</span>
            <h2>Pure food, <em>delivered to your door.</em></h2>
          </div>
          <div className="ft-cta-btns">
            <Link href="/shop" className="ft-btn ft-btn-gold">Shop the range <i className="ti ti-arrow-up-right" aria-hidden="true" /></Link>
            <a href={wa} target="_blank" rel="noreferrer" className="ft-btn ft-btn-line"><i className="ti ti-brand-whatsapp" aria-hidden="true" /> Order on WhatsApp</a>
          </div>
        </div>

        {/* columns */}
        <div className="ft-grid">
          <div className="ft-brand">
            <Logo />
            <p>Pure honey, Himalayan pink salt, kachi ghani mustard oil and desi ghee. Made in small batches in Pakistan.</p>
            <div className="ft-social">
              {[["facebook", "Facebook"], ["instagram", "Instagram"], ["tiktok", "TikTok"]].map(([k, label]) =>
                site.social?.[k] ? (
                  <a key={k} href={site.social[k]} aria-label={`Khalis Ghar on ${label}`} target="_blank" rel="noreferrer"><i className={`ti ti-brand-${k}`} /></a>
                ) : null
              )}
              <a href={wa} aria-label="WhatsApp" target="_blank" rel="noreferrer"><i className="ti ti-brand-whatsapp" /></a>
            </div>
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              {range.map((r) => (
                <li key={r.key}>
                  <Link href="/shop"><span className="ft-dot" style={{ background: r.bg }} />{r.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>{company.map((l) => <li key={l.label}><Link href={l.href}>{l.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4>Help</h4>
            <ul>
              {help.map((l) => (
                <li key={l.label}>
                  {l.ext ? <a href={l.href} target="_blank" rel="noreferrer">{l.label}</a> : <Link href={l.href}>{l.label}</Link>}
                </li>
              ))}
            </ul>
          </div>
          <div className="ft-contact">
            <h4>Get in touch</h4>
            <ul>
              <li><a href={`tel:${site.phone.replace(/\s+/g, "")}`}><i className="ti ti-phone" aria-hidden="true" /> {site.phone}</a></li>
              <li><a href={`mailto:${site.email}`}><i className="ti ti-mail" aria-hidden="true" /> {site.email}</a></li>
              <li><span><i className="ti ti-map-pin" aria-hidden="true" /> {site.address}</span></li>
            </ul>
          </div>
        </div>

        {/* trust strip, with back to top on the right */}
        <div className="ft-trustrow">
          <ul className="ft-trust">
            {trust.map((x) => (
              <li key={x.t}><i className={`ti ${x.icon}`} aria-hidden="true" /> {x.t}</li>
            ))}
          </ul>
          <a href="#" className="ft-top" aria-label="Back to top"><i className="ti ti-arrow-up" aria-hidden="true" /></a>
        </div>
      </div>
      {/* big wordmark sits behind the footer content */}
      <div className="ft-mark" aria-hidden="true">KhalisGhar</div>
    </footer>
  );
}
