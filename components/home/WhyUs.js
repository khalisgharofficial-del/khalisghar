import { range, site, whyUs } from "@/lib/data";
import Reveal from "../Reveal";
import "./home.css";

/** Home: why Khalis Ghar, as a bento grid. The big tile shows the real range. */
export default function WhyUs() {
  const [main, ...rest] = whyUs;
  return (
    <section className="hw" aria-labelledby="hw-title">
      <div className="hw-in">
        <Reveal className="hw-head">
          <span className="hm-kicker">Why Khalis Ghar</span>
          <h2 id="hw-title">Real food. <em>Nothing added.</em></h2>
        </Reveal>

        <div className="hw-bento">
          <Reveal className="hw-tile hw-main">
            <span className="hw-ic"><i className={`ti ${main.icon}`} aria-hidden="true" /></span>
            <h3>{main.t}</h3>
            <p>{main.s}</p>
            {main.nos && (
              <ul className="hw-nos" aria-label="Never added">
                {main.nos.map((n) => (
                  <li key={n}><i className="ti ti-x" aria-hidden="true" /> {n}</li>
                ))}
              </ul>
            )}
            <div className="hw-packs">
              {range.map((r) => (
                <figure key={r.key}>
                  <span style={{ "--cc": r.bg }}>
                    <img src={r.front} alt="" loading="lazy" />
                  </span>
                  <figcaption>{r.name}</figcaption>
                </figure>
              ))}
            </div>
          </Reveal>

          {rest.map((w, i) => (
            <Reveal key={w.t} className={`hw-tile hw-t${i + 1}`} delay={(i + 1) * 90}>
              <span className="hw-ic"><i className={`ti ${w.icon}`} aria-hidden="true" /></span>
              <div className="hw-txt">
                <h3>{w.t}</h3>
                {w.chips ? (
                  <ul className="hw-chips">{w.chips.map((c) => <li key={c}>{c}</li>)}</ul>
                ) : (
                  <p>{w.s}</p>
                )}
                {w.note && <p className="hw-note">{w.note}</p>}
                {w.list && (
                  <ul className="hw-list">
                    {w.list.map((l) => (
                      <li key={l}><i className="ti ti-check" aria-hidden="true" /> {l}</li>
                    ))}
                  </ul>
                )}
              </div>
              {i === rest.length - 1 && (
                <a className="hw-wa" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
                  <i className="ti ti-brand-whatsapp" aria-hidden="true" /> Order on WhatsApp
                </a>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
