import Link from "next/link";

export default function NotFound() {
  return (
    <section className="green-band page-hero" style={{ paddingBottom: 120 }}>
      <div className="drip" />
      <div className="container">
        <span className="script">Oops</span>
        <h1>Page not <em>found</em></h1>
        <p className="lead" style={{ margin: "14px auto 26px" }}>This page drifted away like a drop of honey.</p>
        <Link href="/" className="btn btn-green">Back to home</Link>
      </div>
    </section>
  );
}
