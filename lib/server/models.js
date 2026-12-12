import mongoose from "mongoose";

const { Schema } = mongoose;
const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

const productSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    short: { type: String, required: true, trim: true },
    weight: { type: String, default: "", trim: true },
    category: { type: String, default: "", trim: true },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0 },
    badge: { type: String, default: "", trim: true },
    rating: { type: Number, min: 0, max: 5 },
    reviews: { type: Number, min: 0 },
    look: { type: String, default: "normal" },
    img: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    sizes: [{ _id: false, label: { type: String, trim: true }, price: { type: Number, min: 0 }, oldPrice: { type: Number, min: 0 } }],
    inStock: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const orderSchema = new Schema(
  {
    orderNo: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      city: { type: String, required: true },
      address: { type: String, required: true },
      note: { type: String, default: "" },
    },
    items: [
      {
        _id: false,
        slug: String,
        name: String,
        weight: String,
        price: Number,
        qty: Number,
      },
    ],
    subtotal: Number,
    delivery: { type: Number, default: 0 },
    total: Number,
    payment: {
      type: { type: String, enum: ["cod", "online"], required: true },
      methodName: { type: String, default: "" },
      transactionId: { type: String, default: "" },
      verified: { type: Boolean, default: false },
    },
    status: { type: String, enum: ORDER_STATUSES, default: "pending" },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

const paymentMethodSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    accountTitle: { type: String, default: "", trim: true },
    accountNumber: { type: String, default: "", trim: true },
    instructions: { type: String, default: "", trim: true },
    enabled: { type: Boolean, default: true },
    sort: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const messageSchema = new Schema(
  {
    type: { type: String, enum: ["contact", "newsletter"], required: true },
    name: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    message: { type: String, default: "" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const counterSchema = new Schema({ _id: String, seq: Number });

export const Product = model("Product", productSchema);
export const Order = model("Order", orderSchema);
export const PaymentMethod = model("PaymentMethod", paymentMethodSchema);
export const Message = model("Message", messageSchema);
export const Counter = model("Counter", counterSchema);

export async function nextOrderNo() {
  const c = await Counter.findOneAndUpdate(
    { _id: "order" },
    { $inc: { seq: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return `KG-${1000 + c.seq}`;
}

// DB product -> the plain shape the site's client code uses (id = slug).
export function toProduct(d) {
  const p = {
    id: d.slug,
    name: d.name,
    short: d.short,
    weight: d.weight || "",
    category: d.category || "",
    price: d.price,
    look: d.look || "normal",
    inStock: d.inStock !== false,
  };
  if (d.oldPrice) p.oldPrice = d.oldPrice;
  if (d.badge) p.badge = d.badge;
  if (d.rating != null) p.rating = d.rating;
  if (d.reviews != null) p.reviews = d.reviews;
  if (d.img) p.img = d.img;
  if (d.description) p.description = d.description;
  const sizes = (d.sizes || []).filter((s) => s.label && s.price >= 0);
  if (sizes.length) p.sizes = sizes.map((s) => (s.oldPrice ? { label: s.label, price: s.price, oldPrice: s.oldPrice } : { label: s.label, price: s.price }));
  return p;
}

// Plain JSON for admin APIs (string ids, ISO dates).
export const plain = (doc) => JSON.parse(JSON.stringify(doc));
