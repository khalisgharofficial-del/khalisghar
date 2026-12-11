// One-time (safe to re-run): copies products from lib/data.js into MongoDB
// Payment accounts are added from the admin portal.
// Run: npm run seed   (reads MONGODB_URI from .env.local)
import mongoose from "mongoose";
import { products } from "../lib/data.js";
import { connectDB } from "../lib/server/db.js";
import { PaymentMethod, Product } from "../lib/server/models.js";

await connectDB();

for (const [i, p] of products.entries()) {
  const { id, ...rest } = p;
  await Product.updateOne(
    { slug: id },
    { $setOnInsert: { slug: id, ...rest, active: true, inStock: true, createdAt: new Date(Date.now() + i * 1000) } },
    { upsert: true, timestamps: false }
  );
}

// Payment accounts are added by the admin in /admin/payments (no placeholders).

const [pc, mc] = await Promise.all([Product.countDocuments(), PaymentMethod.countDocuments()]);
console.log(`Seeded ${pc} products, ${mc} payment methods`);
await mongoose.disconnect();
