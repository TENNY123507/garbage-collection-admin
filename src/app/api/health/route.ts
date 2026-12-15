import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "garbage-collection-admin",
    timestamp: new Date().toISOString(),
  });
}
