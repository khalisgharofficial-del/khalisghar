import { Message, plain } from "@/lib/server/models";
import { adminRoute, isId, json, notFound, readJson } from "@/lib/server/requireAdmin";

export const PATCH = adminRoute(async (request, { params }) => {
  const { id } = await params;
  if (!isId(id)) return notFound();
  const b = (await readJson(request)) || {};
  if (typeof b.read !== "boolean") return json({ error: "Nothing to update" }, 400);
  const m = await Message.findByIdAndUpdate(id, { $set: { read: b.read } }, { new: true }).lean();
  return m ? json(plain(m)) : notFound();
});

export const DELETE = adminRoute(async (_req, { params }) => {
  const { id } = await params;
  if (!isId(id)) return notFound();
  const r = await Message.findByIdAndDelete(id);
  return r ? json({ ok: true }) : notFound();
});
