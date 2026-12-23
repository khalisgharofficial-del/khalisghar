import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { cartKg, minOrderError, priceCart, validateCheckout } from "@/lib/order.mjs";
import { connectDB } from "@/lib/server/db";
import { nextOrderNo, Order, PaymentMethod, Product, toProduct } from "@/lib/server/models";

const err = (error, status = 400, extra = {}) => NextResponse.json({ error, ...extra }, { status });

export async function POST(request) {
  let body = null;
  try {
    body = await request.json();
  } catch {}
  const v = validateCheckout(body);
  if (!v.ok) return err(v.error);
  const { customer, payment, items } = v.data;

  try {
    await connectDB();
  } catch {
    return err("Orders are not available right now. Please order on WhatsApp.", 503);
  }

  try {
    const products = (await Product.find({ active: true }).lean()).map(toProduct);
    const priced = priceCart(items, products, customer.city);
    if (priced.missing.length) return err("Some items are no longer available", 409, { missing: priced.missing });
    const tooLight = minOrderError(customer.city, cartKg(items, products));
    if (tooLight) return err(tooLight);

    const pay = { type: payment.type };
    if (payment.type === "online") {
      const m = mongoose.isValidObjectId(payment.methodId)
        ? await PaymentMethod.findOne({ _id: payment.methodId, enabled: true }).lean()
        : null;
      if (!m) return err("Choose a payment account");
      pay.methodName = m.name;
      pay.transactionId = payment.transactionId;
    }

    const order = await Order.create({
      orderNo: await nextOrderNo(),
      customer,
      items: priced.lines,
      subtotal: priced.subtotal,
      delivery: priced.delivery,
      total: priced.total,
      payment: pay,
    });
    return NextResponse.json({ orderNo: order.orderNo, total: order.total }, { status: 201 });
  } catch (e) {
    console.error(e);
    return err("Could not save the order. Please try again or order on WhatsApp.", 503);
  }
}
