import PageHero from "@/components/PageHero";
import "@/components/pages/pages.css";
import ShopGrid from "@/components/ShopGrid";
import { range, site } from "@/lib/data";

export const metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <>
      <PageHero script="Khalis Ghar store" title="Our Products" accent="Shop" crumb="Shop" />

      <section className="pg pg-sec">
        <div className="pg-in">
          <ShopGrid />
        </div>
      </section>

      <section className="pg" style={{ paddingBottom: 80 }}>
        <div className="pg-in">
          <div className="pg-band">
            <div>
              <span className="pg-kicker">Bulk &amp; wholesale</span>
              <h2>Ordering for family or business?</h2>
              <p>Message us on WhatsApp for bulk prices.</p>
              <div className="pg-band-packs" aria-hidden="true">
                {range.map((r) => (
                  <span key={r.key} style={{ "--cc": r.bg }}><img src={r.front} alt="" loading="lazy" /></span>
                ))}
              </div>
            </div>
            <div className="pg-band-btns">
              <a href={`https://wa.me/${site.whatsapp}`} className="pg-btn pg-btn-gold" target="_blank" rel="noreferrer">
                <i className="ti ti-brand-whatsapp" aria-hidden="true" /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
