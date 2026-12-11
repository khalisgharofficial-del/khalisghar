import { Message, Order } from "@/lib/server/models";
import { adminRoute, json } from "@/lib/server/requireAdmin";

// Small numbers for the sidebar badges.
export const GET = adminRoute(async () => {
  const [pending, unread] = await Promise.all([
    Order.countDocuments({ status: "pending" }),
    Message.countDocuments({ type: "contact", read: false }),
  ]);
  return json({ pending, unread });
});
