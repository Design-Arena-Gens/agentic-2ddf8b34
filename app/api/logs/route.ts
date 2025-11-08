import { NextRequest, NextResponse } from "next/server";
import { readLogs } from "@/lib/logger";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  if (!process.env.LOGS_ACCESS_TOKEN || token !== process.env.LOGS_ACCESS_TOKEN) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const logs = await readLogs();
  return NextResponse.json({ logs });
}
