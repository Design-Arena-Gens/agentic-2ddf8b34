import { NextRequest, NextResponse } from "next/server";
import { gatherSpeech } from "@/lib/twilio";

export async function POST(req: NextRequest) {
  const host = req.headers.get("x-forwarded-host") || req.nextUrl.host;
  const proto = req.headers.get("x-forwarded-proto") || req.nextUrl.protocol.replace(":", "");
  const base = `${proto}://${host}`;
  const actionUrl = `${base}/api/voice/handle`;
  const greeting = "Assalamualaikum, this is Iqra, Syed Eman Ali Shah?s virtual assistant. How may I help you today?";
  const xml = gatherSpeech({ prompt: greeting, actionUrl });
  return new NextResponse(xml, { headers: { "Content-Type": "text/xml" } });
}

export async function GET() {
  // Twilio may send GET during validation; respond safely
  return NextResponse.json({ ok: true });
}
