import { plain, Product } from "@/lib/server/models";
import { productFields } from "@/lib/server/fields";
import { adminRoute, isId, json, notFound, readJson } from "@/lib/server/requireAdmin";

export const GET = adminRoute(async (_req, { params }) => {
  const { id } = await params;
  if (!isId(id)) return notFound();
  const p = await Product.findById(id).lean();
  return p ? json(plain(p)) : notFound();
});

export const PATCH = adminRoute(async (request, { params }) => {
  const { id } = await params;
  if (!isId(id)) return notFound();
  const data = productFields(await readJson(request));
  const unset = Object.fromEntries(Object.entries(data).filter(([, v]) => v === undefined).map(([k]) => [k, 1]));
  const set = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  if (set.slug === "") return json({ error: "Slug cannot be empty" }, 400);
  const p = await Product.findByIdAndUpdate(id, { $set: set, $unset: unset }, { new: true, runValidators: true }).lean();
  return p ? json(plain(p)) : notFound();
});

export const DELETE = adminRoute(async (_req, { params }) => {
  const { id } = await params;
  if (!isId(id)) return notFound();
  const r = await Product.findByIdAndDelete(id);
  return r ? json({ ok: true }) : notFound();
});
