import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { COOKIE, verifyToken } from "../auth.mjs";
import { connectDB } from "./db.js";

// Returns a 401 response when the admin cookie is missing/invalid, otherwise null.
export async function requireAdmin() {
  const jar = await cookies();
  const ok = await verifyToken(process.env.AUTH_SECRET, jar.get(COOKIE)?.value);
  return ok ? null : NextResponse.json({ error: "Not logged in" }, { status: 401 });
}

export const json = (data, status = 200) => NextResponse.json(data, { status });
export const notFound = () => json({ error: "Not found" }, 404);
export const isId = (id) => mongoose.isValidObjectId(id);

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

// Wraps a handler: admin check + DB connect + JSON error responses.
export function adminRoute(fn) {
  return async (request, ctx) => {
    const denied = await requireAdmin();
    if (denied) return denied;
    try {
      await connectDB();
      return await fn(request, ctx);
    } catch (err) {
      if (err?.name === "ValidationError" || err?.name === "CastError") return json({ error: err.message }, 400);
      if (err?.code === 11000) return json({ error: "That slug / value already exists" }, 409);
      console.error(err);
      return json({ error: "Server error. Check the database connection." }, 503);
    }
  };
}
