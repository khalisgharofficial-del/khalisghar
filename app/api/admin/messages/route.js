import { Message, plain } from "@/lib/server/models";
import { adminRoute, json } from "@/lib/server/requireAdmin";

export const GET = adminRoute(async (request) => {
  const type = new URL(request.url).searchParams.get("type");
  const filter = type === "contact" || type === "newsletter" ? { type } : {};
  const list = await Message.find(filter).sort({ createdAt: -1 }).limit(1000).lean();
  return json(plain(list));
});
