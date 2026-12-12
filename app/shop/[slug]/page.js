import { notFound } from "next/navigation";
import "@/components/pages/pages.css";
import ProductDetail from "@/components/ProductDetail";
import { range } from "@/lib/data";
import { getProducts } from "@/lib/server/products";

async function find(params) {
  const { slug } = await params;
  const products = await getProducts();
  return { products, p: products.find((x) => x.id === slug) };
}

export async function generateMetadata({ params }) {
  const { p } = await find(params);
  if (!p) return { title: "Product not found" };
  const r = range.find((x) => x.product === p.id);
  return {
    title: `${p.short} ${p.weight}`.trim(),
    description: (p.description || r?.text || p.name).slice(0, 160),
    openGraph: p.img ? { images: [p.img] } : undefined,
  };
}

export default async function ProductPage({ params }) {
  const { products, p } = await find(params);
  if (!p) notFound();
  // story, highlights and back photo of the four home-page packs
  const r = range.find((x) => x.product === p.id);
  const info = r
    ? { back: r.back, front: r.front, text: r.text, points: r.points, steps: r.steps, urdu: r.urdu, note: r.note }
    : null;
  const related = products.filter((x) => x.id !== p.id).slice(0, 4);
  return <ProductDetail product={p} info={info} related={related} />;
}
