import { NextResponse } from "next/server";
import { getProducts } from "@/lib/server/products";

export async function GET() {
  return NextResponse.json(await getProducts());
}
