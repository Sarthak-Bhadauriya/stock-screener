import { NextResponse } from "next/server";
import { getStockFundamentals } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { symbol: string } },
) {
  const fundamentals = getStockFundamentals(params.symbol);

  if (!fundamentals) {
    return NextResponse.json({ message: "Fundamentals not found" }, { status: 404 });
  }

  return NextResponse.json(fundamentals);
}
