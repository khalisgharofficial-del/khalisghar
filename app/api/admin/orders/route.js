import { ORDER_STATUSES, Order, plain } from "@/lib/server/models";
import { adminRoute, json } from "@/lib/server/requireAdmin";

export const GET = adminRoute(async (request) => {
  const status = new URL(request.url).searchParams.get("status");
  const filter = ORDER_STATUSES.includes(status) ? { status } : {};
  const [orders, counts] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).limit(500).lean(),
    Order.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  return json({ orders: plain(orders), counts: Object.fromEntries(counts.map((c) => [c._id, c.n])) });
});
