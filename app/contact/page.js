import ContactForm from "@/components/ContactForm";
import PageHero from "@/components/PageHero";
import "@/components/pages/pages.css";
import { site } from "@/lib/data";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  const wa = `https://wa.me/${site.whatsapp}`;
  return (
    <>
      <PageHero script="We'd love to hear from you" title="Contact" accent="Us" crumb="Contact" />

      <section className="pg pg-sec">
        <div className="pg-in">
          <div className="ct-grid">
            <div className="ct-cards">
              <div className="ct-card ct-wa">
                <i className="ti ti-brand-whatsapp" aria-hidden="true" />
                <div><b>Fastest reply</b><span>Chat on WhatsApp</span></div>
                <a href={wa} target="_blank" rel="noreferrer" className="pg-btn pg-btn-gold">Open chat <i className="ti ti-arrow-up-right" aria-hidden="true" /></a>
              </div>
              <a className="ct-card" href={`tel:${site.phone.replace(/\s+/g, "")}`}>
                <i className="ti ti-phone" aria-hidden="true" />
                <div><b>Call us</b><span>{site.phone}</span></div>
              </a>
              <a className="ct-card" href={`mailto:${site.email}`}>
                <i className="ti ti-mail" aria-hidden="true" />
                <div><b>Email</b><span>{site.email}</span></div>
              </a>
              <div className="ct-card">
                <i className="ti ti-map-pin" aria-hidden="true" />
                <div><b>Address</b><span>{site.address}</span></div>
              </div>
              <div className="ct-card">
                <i className="ti ti-truck-delivery" aria-hidden="true" />
                <div><b>Delivery</b><span>Gujranwala: any quantity, delivery Rs.250.<br />Any city outside Gujranwala: minimum order 5 kg, delivery by distance (km).<br />Cash on delivery.</span></div>
              </div>
            </div>
            <ContactForm />
          </div>
          <div className="ct-map">
            <iframe title="Khalis Ghar location" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(site.address)}&z=15&output=embed`} />
          </div>
        </div>
      </section>
    </>
  );
}
