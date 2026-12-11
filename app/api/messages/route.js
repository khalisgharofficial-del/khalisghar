import { NextResponse } from "next/server";
import { connectDB } from "@/lib/server/db";
import { Message } from "@/lib/server/models";

const s = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request) {
  let b = null;
  try {
    b = await request.json();
  } catch {}
  if (!b || (b.type !== "contact" && b.type !== "newsletter")) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const doc = { type: b.type, name: s(b.name, 100), phone: s(b.phone, 30), email: s(b.email, 120), message: s(b.message, 2000) };
  if (doc.type === "newsletter" && !/^\S+@\S+\.\S+$/.test(doc.email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (doc.type === "contact" && (!doc.name || !doc.message)) {
    return NextResponse.json({ error: "Enter your name and a message." }, { status: 400 });
  }

  try {
    await connectDB();
    if (doc.type === "newsletter" && (await Message.exists({ type: "newsletter", email: doc.email }))) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }
    await Message.create(doc);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not send right now. Please try WhatsApp." }, { status: 503 });
  }
}
