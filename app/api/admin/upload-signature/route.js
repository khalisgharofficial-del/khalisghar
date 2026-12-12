import { createHash } from "node:crypto";
import { json, requireAdmin } from "@/lib/server/requireAdmin";

// Signs a Cloudinary upload so the browser can send the photo straight to Cloudinary.
// The API secret never leaves the server.
export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloudName || !apiKey || !secret) {
    return json({ error: "Cloudinary keys missing. CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET set karein." }, 500);
  }

  const folder = "khalisghar/products";
  const timestamp = Math.round(Date.now() / 1000);
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest("hex");
  return json({ cloudName, apiKey, folder, timestamp, signature });
}
