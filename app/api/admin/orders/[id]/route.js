import { ORDER_STATUSES, Order, plain } from "@/lib/server/models";
import { adminRoute, isId, json, notFound, readJson } from "@/lib/server/requireAdmin";

export const GET = adminRoute(async (_req, { params }) => {
  const { id } = await params;
  if (!isId(id)) return notFound();
  const order = await Order.findById(id).lean();
  return order ? json(plain(order)) : notFound();
});

export const PATCH = adminRoute(async (request, { params }) => {
  const { id } = await params;
  if (!isId(id)) return notFound();
  const b = (await readJson(request)) || {};
  const set = {};
  if (b.status !== undefined) {
    if (!ORDER_STATUSES.includes(b.status)) return json({ error: "Invalid status" }, 400);
    set.status = b.status;
  }
  if (typeof b.adminNote === "string") set.adminNote = b.adminNote.slice(0, 2000);
  if (typeof b.verified === "boolean") set["payment.verified"] = b.verified;
  if (!Object.keys(set).length) return json({ error: "Nothing to update" }, 400);
  const order = await Order.findByIdAndUpdate(id, { $set: set }, { new: true, runValidators: true }).lean();
  return order ? json(plain(order)) : notFound();
});

export const DELETE = adminRoute(async (_req, { params }) => {
  const { id } = await params;
  if (!isId(id)) return notFound();
  const r = await Order.findByIdAndDelete(id);
  return r ? json({ ok: true }) : notFound();
});
