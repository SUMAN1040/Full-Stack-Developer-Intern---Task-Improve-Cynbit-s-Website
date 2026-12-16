import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "cynbit-ai-architect",
    timestamp: new Date().toISOString(),
  });
}

