import { notFound } from "next/navigation";
import { connection } from "next/server";
import PageHero from "@/components/PageHero";
import "@/components/pages/pages.css";
import { formatPrice, site } from "@/lib/data";
import { STATUS_LABELS } from "@/lib/order.mjs";
import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models";

export const metadata = { title: "Order placed", robots: { index: false } };

export default async function OrderPage({ params }) {
  await connection();
  const { orderNo } = await params;
  if (!/^KG-\d+$/.test(orderNo)) notFound();
  let order = null;
  try {
    await connectDB();
    // Only non-personal fields: anyone with the link sees just these.
    order = await Order.findOne({ orderNo }, { orderNo: 1, status: 1, total: 1, delivery: 1, "payment.type": 1 }).lean();
  } catch {}
  if (!order) notFound();

  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Assalam o Alaikum! Mera order number ${order.orderNo} hai.`)}`;

  return (
    <>
      <PageHero script="Shukriya!" title="Order" accent="Placed" crumb="Order" />
      <section className="pg pg-sec">
        <div className="pg-in">
          <div className="cf co-done">
            <i className="ti ti-circle-check" aria-hidden="true" />
            <h2>Your order number is {order.orderNo}</h2>
            <p>Hum jald aap ko call ya WhatsApp kar ke order confirm karenge.</p>
            <dl>
              <div><dt>Total</dt><dd>{formatPrice(order.total)}{order.delivery === null && " + delivery"}</dd></div>
              {order.delivery === null && <div><dt>Delivery</dt><dd>By distance (km), told on confirmation</dd></div>}
              <div><dt>Payment</dt><dd>{order.payment?.type === "online" ? "Online (we will verify your transaction)" : "Cash on Delivery"}</dd></div>
              <div><dt>Status</dt><dd>{STATUS_LABELS[order.status]}</dd></div>
            </dl>
            <div className="co-done-btns">
              <a href="/shop" className="pg-btn pg-btn-green">Continue shopping</a>
              <a href={wa} target="_blank" rel="noreferrer" className="pg-btn pg-btn-gold"><i className="ti ti-brand-whatsapp" aria-hidden="true" /> Ask on WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
