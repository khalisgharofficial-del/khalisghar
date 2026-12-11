import { PaymentMethod, plain } from "@/lib/server/models";
import { methodFields } from "@/lib/server/fields";
import { adminRoute, isId, json, notFound, readJson } from "@/lib/server/requireAdmin";

export const PATCH = adminRoute(async (request, { params }) => {
  const { id } = await params;
  if (!isId(id)) return notFound();
  const data = methodFields(await readJson(request));
  if (data.sort === null) data.sort = 0;
  if (data.name === "") return json({ error: "Name is required" }, 400);
  const m = await PaymentMethod.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean();
  return m ? json(plain(m)) : notFound();
});

export const DELETE = adminRoute(async (_req, { params }) => {
  const { id } = await params;
  if (!isId(id)) return notFound();
  const r = await PaymentMethod.findByIdAndDelete(id);
  return r ? json({ ok: true }) : notFound();
});
