import { NextResponse } from "next/server";
import { getStockUniverse } from "@/lib/mock-data";

// we need this so it doesn't cache
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // fetching all data here
    console.log("fetching stocks data...");
    let data = getStockUniverse();
    return NextResponse.json(data);
  } catch (error) {
    console.log("error fetching data", error);
    return NextResponse.json({ message: "error" }, { status: 500 });
  }
}

