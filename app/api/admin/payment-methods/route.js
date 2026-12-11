import { PaymentMethod, plain } from "@/lib/server/models";
import { methodFields } from "@/lib/server/fields";
import { adminRoute, json, readJson } from "@/lib/server/requireAdmin";

export const GET = adminRoute(async () => {
  const list = await PaymentMethod.find().sort({ sort: 1, createdAt: 1 }).lean();
  return json(plain(list));
});

export const POST = adminRoute(async (request) => {
  const data = methodFields(await readJson(request));
  if (!data.name) return json({ error: "Name is required" }, 400);
  if (data.sort === null) delete data.sort;
  return json(plain(await PaymentMethod.create(data)), 201);
});
