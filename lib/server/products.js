import { products as fallback } from "../data.js";
import { connectDB } from "./db.js";
import { Product, toProduct } from "./models.js";

// Active products for the public site. Falls back to lib/data.js if the DB is not reachable,
// so the site never goes blank.
export async function getProducts() {
  try {
    await connectDB();
    const docs = await Product.find({ active: true }).sort({ createdAt: 1 }).lean();
    return docs.map(toProduct);
  } catch (err) {
    console.warn("[products] using lib/data.js fallback:", err.message);
    return fallback;
  }
}
