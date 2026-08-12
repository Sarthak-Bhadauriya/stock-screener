import { NextResponse } from "next/server";
import { getStockHistory } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { symbol: string } },
) {
  const history = getStockHistory(params.symbol);

  if (!history) {
    return NextResponse.json({ message: "Stock history not found" }, { status: 404 });
  }

  return NextResponse.json(history);
}
