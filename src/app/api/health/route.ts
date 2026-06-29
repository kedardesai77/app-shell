import { NextResponse } from "next/server";

// Public, unauthenticated endpoint Railway's healthcheck hits after each
// deploy (see railway.toml). Keep this fast and dependency-free.
export async function GET() {
  return NextResponse.json({ status: "ok" });
}
