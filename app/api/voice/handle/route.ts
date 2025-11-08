import { NextRequest, NextResponse } from "next/server";
import { classifyMessage, generateReply } from "@/lib/openai";
import { goodbye, gatherSpeech, say } from "@/lib/twilio";
import { logCall } from "@/lib/logger";
import { Twilio } from "twilio";

function formToObject(form: URLSearchParams) {
  const obj: Record<string, string> = {};
  for (const [k, v] of form.entries()) obj[k] = v;
  return obj;
}

async function fetchDuration(callSid: string) {
  try {
    const sid = process.env.TWILIO_ACCOUNT_SID!;
    const token = process.env.TWILIO_AUTH_TOKEN!;
    if (!sid || !token) return undefined;
    const client = new Twilio(sid, token);
    const call = await client.calls(callSid).fetch();
    const d = (call as any)?.duration; // seconds string
    return d ? Number(d) : undefined;
  } catch {
    return undefined;
  }
}

async function maybeNotify(importance: string, payload: { caller: string; summary: string; timeISO: string }) {
  if (importance === "urgent" || importance === "business") {
    const { notifyImportant } = await import("@/lib/notifier");
    await notifyImportant(payload);
  }
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const form = new URLSearchParams(raw);
  const data = formToObject(form);
  const callSid = data.CallSid || `local-${Date.now()}`;
  const caller = data.Caller || data.From || "unknown";
  const speech = data.SpeechResult || "";

  // Classify and decide next action
  const cls = await classifyMessage(speech);
  const importance: "urgent" | "business" | "casual" | "spam" = cls.importance || "business";
  const language: "en" | "ur" = cls.language || "en";
  const summary: string = cls.summary || speech.slice(0, 100);

  // Log (duration best-effort via REST fetch)
  const durationSec = await fetchDuration(callSid);
  const timeISO = new Date().toISOString();
  await logCall({ callSid, timeISO, caller, topic: summary, durationSec, importance });

  // Notify if needed
  await maybeNotify(importance, { caller, summary, timeISO });

  if (importance === "casual" || importance === "spam") {
    const xml = goodbye();
    return new NextResponse(xml, { headers: { "Content-Type": "text/xml" } });
  }

  // Generate a warm, concise reply and continue the conversation
  const reply = await generateReply(speech, language);
  const host = req.headers.get("x-forwarded-host") || req.nextUrl.host;
  const proto = req.headers.get("x-forwarded-proto") || req.nextUrl.protocol.replace(":", "");
  const base = `${proto}://${host}`;
  const actionUrl = `${base}/api/voice/handle`;
  const xml = gatherSpeech({ prompt: reply, actionUrl });
  return new NextResponse(xml, { headers: { "Content-Type": "text/xml" } });
}
