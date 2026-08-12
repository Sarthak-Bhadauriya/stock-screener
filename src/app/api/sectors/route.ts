import { NextResponse } from "next/server";
import { getSectorTree } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getSectorTree());
}
