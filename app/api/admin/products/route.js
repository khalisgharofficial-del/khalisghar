import { plain, Product } from "@/lib/server/models";
import { productFields } from "@/lib/server/fields";
import { adminRoute, json, readJson } from "@/lib/server/requireAdmin";

export const GET = adminRoute(async () => {
  const list = await Product.find().sort({ createdAt: 1 }).lean();
  return json(plain(list));
});

export const POST = adminRoute(async (request) => {
  const data = productFields(await readJson(request));
  if (!data.slug || !data.name || !data.short || data.price == null) {
    return json({ error: "Slug, name, short name and price are required" }, 400);
  }
  const p = await Product.create(data);
  return json(plain(p), 201);
});
