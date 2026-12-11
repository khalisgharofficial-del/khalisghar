import PageHero from "@/components/PageHero";
import "@/components/pages/pages.css";
import Reveal from "@/components/Reveal";
import { posts } from "@/lib/data";

export const metadata = { title: "Blog" };

export default function BlogPage() {
  const [featured, ...rest] = posts;
  return (
    <>
      <PageHero script="Honey journal" title="Our" accent="Blogs" crumb="Blog" />

      <section className="pg pg-sec">
        <div className="pg-in">
          <Reveal as="article" className="bl-feat">
            <div className="bl-feat-img"><img src={featured.img} alt={featured.title} style={{ objectPosition: featured.pos }} /></div>
            <div className="bl-feat-body">
              <span className="bl-tag">{featured.cat}</span>
              <h2>{featured.title}</h2>
              <div className="bl-meta">
                <span><i className="ti ti-calendar" aria-hidden="true" /> {featured.date}</span>
                <span><i className="ti ti-clock" aria-hidden="true" /> {featured.read}</span>
              </div>
              <p>{featured.excerpt}</p>
              <a href="#" className="pg-btn pg-btn-green" style={{ alignSelf: "flex-start", marginTop: 6 }}>
                Read article <i className="ti ti-arrow-right" aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <div className="bl-grid">
            {rest.map((p, i) => (
              <Reveal as="article" key={p.slug} className="bl-card" delay={i * 90}>
                <div className="bl-card-img">
                  <img src={p.img} alt={p.title} style={{ objectPosition: p.pos }} loading="lazy" />
                  <span className="bl-tag">{p.cat}</span>
                </div>
                <div className="bl-card-body">
                  <div className="bl-meta">
                    <span><i className="ti ti-calendar" aria-hidden="true" /> {p.date}</span>
                    <span><i className="ti ti-clock" aria-hidden="true" /> {p.read}</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.excerpt}</p>
                  <a href="#" className="bl-more">Read more <i className="ti ti-arrow-right" aria-hidden="true" /></a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
