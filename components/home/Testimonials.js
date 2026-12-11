import { range, testimonials } from "@/lib/data";
import Reveal from "../Reveal";
import "./home.css";

// product name -> its range entry, for the product chip and photo on each card
const byName = Object.fromEntries(range.map((r) => [r.name, r]));
const initials = (n) => n.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

function Card({ t }) {
  const r = byName[t.product];
  return (
    <li className="ht-card" style={{ "--cc": r?.bg || "#C9A24A" }}>
      <div className="ht-card-top">
        <span className="ht-qmark" aria-hidden="true"><i className="ti ti-quote" /></span>
        <span className="ht-prod">
          <span className="ht-prod-img">
            {r ? <img src={r.front} alt="" loading="lazy" /> : <i className="ti ti-gift" aria-hidden="true" />}
          </span>
          {t.product}
        </span>
      </div>
      <p>{t.text}</p>
      <div className="ht-who">
        <span className="ht-av" aria-hidden="true">{initials(t.name)}</span>
        <span className="ht-name"><b>{t.name}</b><small><i className="ti ti-map-pin" aria-hidden="true" /> {t.city}</small></span>
      </div>
    </li>
  );
}

/** Home: testimonials in one slow row. Hover pauses it. */
export default function Testimonials() {
  return (
    <section className="ht" aria-labelledby="ht-title">
      <Reveal className="ht-head">
        <span className="hm-kicker">Testimonials</span>
        <h2 id="ht-title">What our customers <em>say.</em></h2>
      </Reveal>
      <div className="ht-rows">
        <div className="ht-track">
          {/* drawn twice so the loop is seamless; the copy is hidden from screen readers */}
          <ul>{testimonials.map((t, i) => <Card t={t} key={i} />)}</ul>
          <ul aria-hidden="true">{testimonials.map((t, i) => <Card t={t} key={i} />)}</ul>
        </div>
      </div>
    </section>
  );
}
