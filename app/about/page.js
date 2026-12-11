import Link from "next/link";
import PageHero from "@/components/PageHero";
import "@/components/pages/pages.css";
import Reveal from "@/components/Reveal";
import { range, site } from "@/lib/data";

export const metadata = { title: "About us" };

// CHECK: these numbers and lines came with the earlier About page. Confirm they are true for
// Khalis Ghar (years, beekeepers, families, purity checks) or change them before going live.
const stats = [
  { n: "8+", t: "Years of experience" },
  { n: "50+", t: "Partner beekeepers" },
  { n: "10k+", t: "Happy families" },
];
const journey = [
  { icon: "ti-home-heart", title: "A family start", text: "Started as a small family business in Punjab, sharing pure village honey with friends and neighbours." },
  { icon: "ti-users-group", title: "The team", text: "Beekeepers, quality checkers and packers who care about every drop." },
  { icon: "ti-heart-handshake", title: "Our customers", text: "Families across Pakistan now trust Khalis Ghar for their daily staples." },
  { icon: "ti-certificate", title: "Quality first", text: "Every batch is checked for purity, moisture and sugar syrup before it is packed." },
];
// values: only what the site and the pack labels already say
const values = [
  { icon: "ti-leaf", t: "Nothing mixed in", s: "No sugar syrup, no vanaspati, no palm oil, no added colour. Honey is never heated." },
  { icon: "ti-box-seam", t: "Small batches", s: "Filled and sealed in small batches so every pack reaches you fresh." },
  { icon: "ti-certificate", t: "Certified packs", s: "Halal, Pakistan Standards and ISO 9001 marks printed on every pack." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero script="Our story" title="About" accent="Khalis Ghar" crumb="About">
        <p className="urdu" style={{ fontSize: 22, marginTop: 6 }}>ہر قطرے میں قدرت کا کمال</p>
      </PageHero>

      {/* story: text left, photo collage right */}
      <section className="pg pg-sec">
        <div className="pg-in ab2-story">
          <Reveal className="ab2-text">
            <span className="pg-kicker">Who we are</span>
            <h2 className="pg-h2">Pure honey, <em>pure trust.</em></h2>
            <p>
              We work directly with local beekeepers and farmers, collect honey straight from the hive and pack it without
              heating or mixing anything. The same care goes into our pink salt, kachi ghani mustard oil and desi ghee.
            </p>
            <ul className="ab2-range" aria-label="Our range">
              {range.map((r) => (
                <li key={r.key}>
                  <span className="ab2-range-img" style={{ "--cc": r.bg }}><img src={r.front} alt="" loading="lazy" /></span>
                  {r.name}
                </li>
              ))}
            </ul>
            <dl className="ab2-stats">
              {stats.map((s) => (
                <div key={s.t}><dt>{s.n}</dt><dd>{s.t}</dd></div>
              ))}
            </dl>
          </Reveal>
          <Reveal className="ab2-photos" delay={120}>
            <img className="ab2-ph-main" src="/img/photo-jar.jpg" alt="Khalis Ghar pure honey jar" />
            <img className="ab2-ph-small" src="/img/photo-dipper-bowl.jpg" alt="Honey dipper in a bowl of honey" loading="lazy" />
            <span className="ab2-ph-tag"><i className="ti ti-map-pin-heart" aria-hidden="true" /> Made in Pakistan</span>
          </Reveal>
        </div>
      </section>

      {/* promises: coloured bento cards */}
      <section className="pg pg-sec pg-soft">
        <div className="pg-in">
          <Reveal className="ab2-head">
            <span className="pg-kicker">What we stand for</span>
            <h2 className="pg-h2">Three promises, <em>every pack.</em></h2>
          </Reveal>
          <div className="ab2-values">
            {values.map((v, i) => (
              <Reveal key={v.t} className={`ab2-val ab2-val-${i + 1}`} delay={i * 90}>
                <div className="ab2-val-top">
                  <span className="ab2-val-ic"><i className={`ti ${v.icon}`} aria-hidden="true" /></span>
                  <span className="ab2-val-no">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3>{v.t}</h3>
                <p>{v.s}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* journey: photo left, numbered timeline right */}
      <section className="pg pg-sec">
        <div className="pg-in ab2-journey">
          <Reveal className="ab2-j-photo">
            <img src="/img/photo-scene.jpg" alt="Khalis Ghar honey on the table" loading="lazy" />
            <div className="ab2-j-card">
              <span className="pg-kicker">Our journey</span>
              <h2>From a family kitchen to homes across Pakistan.</h2>
            </div>
          </Reveal>
          <ol className="ab2-steps">
            {journey.map((j, i) => (
              <Reveal as="li" key={j.title} className="ab2-step" delay={i * 90}>
                <span className="ab2-step-no">{String(i + 1).padStart(2, "0")}</span>
                <div className="ab2-step-body">
                  <h3><i className={`ti ${j.icon}`} aria-hidden="true" /> {j.title}</h3>
                  <p>{j.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* call to action */}
      <section className="pg" style={{ paddingBottom: 80 }}>
        <div className="pg-in">
          <div className="pg-band ab2-band">
            <div>
              <span className="pg-kicker">Try it today</span>
              <h2>Taste the difference at home.</h2>
              <p>Four pure staples, cash on delivery across Pakistan.</p>
            </div>
            <div className="ab2-band-packs" aria-hidden="true">
              {range.map((r) => (
                <span key={r.key} style={{ "--cc": r.bg }}><img src={r.front} alt="" loading="lazy" /></span>
              ))}
            </div>
            <div className="pg-band-btns">
              <Link href="/shop" className="pg-btn pg-btn-gold">Shop the range <i className="ti ti-arrow-up-right" aria-hidden="true" /></Link>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="pg-btn pg-btn-line">
                <i className="ti ti-brand-whatsapp" aria-hidden="true" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
