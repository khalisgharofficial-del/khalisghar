import { NextResponse } from "next/server";
import { connectDB } from "@/lib/server/db";
import { PaymentMethod } from "@/lib/server/models";

export async function GET() {
  try {
    await connectDB();
    const list = await PaymentMethod.find({ enabled: true }).sort({ sort: 1, createdAt: 1 }).lean();
    return NextResponse.json(
      list.map((m) => ({ id: String(m._id), name: m.name, accountTitle: m.accountTitle, accountNumber: m.accountNumber, instructions: m.instructions }))
    );
  } catch {
    return NextResponse.json([], { status: 503 });
  }
}
