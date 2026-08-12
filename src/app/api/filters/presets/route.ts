import { NextResponse } from "next/server";
import { saveFilterPreset, getFilterPresets } from "@/lib/mock-data";
import type { FilterPreset } from "@/types/market";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getFilterPresets());
}

export async function POST(request: Request) {
  const payload = (await request.json()) as Pick<FilterPreset, "name" | "description" | "filters">;

  if (!payload.name || !Array.isArray(payload.filters)) {
    return NextResponse.json({ message: "Invalid preset payload" }, { status: 400 });
  }

  return NextResponse.json(saveFilterPreset(payload), { status: 201 });
}
