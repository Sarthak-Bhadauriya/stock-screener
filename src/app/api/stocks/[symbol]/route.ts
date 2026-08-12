import { NextResponse } from "next/server";
import { getStockBySymbol } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { symbol: string } },
) {
  const stock = getStockBySymbol(params.symbol);

  if (!stock) {
    return NextResponse.json({ message: "Stock not found" }, { status: 404 });
  }

  return NextResponse.json(stock);
}
