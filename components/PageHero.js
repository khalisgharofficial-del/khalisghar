import Link from "next/link";

export default function PageHero({ script, title, accent, crumb, children }) {
  return (
    <section className="green-band page-hero">
      <div className="drip" />
      <div className="container">
        <span className="script">{script}</span>
        <h1>{title}{accent ? ` ${accent}` : ""}</h1>
        {children}
        <p className="crumbs"><Link href="/">Home</Link> / {crumb}</p>
      </div>
    </section>
  );
}
