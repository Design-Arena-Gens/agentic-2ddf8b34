import { z } from "zod";

const LogSchema = z.object({
  callSid: z.string(),
  timeISO: z.string(),
  caller: z.string().optional().default("unknown"),
  topic: z.string().optional().default(""),
  durationSec: z.number().optional(),
  importance: z.enum(["urgent", "business", "casual", "spam"]).optional()
});

export type CallLog = z.infer<typeof LogSchema>;

async function writeRedis(entry: CallLog) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return false;
  try {
    await fetch(`${url}/set/call:${entry.callSid}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(entry)
    });
    await fetch(`${url}/lpush/call_logs`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(JSON.stringify(entry))
    });
    return true;
  } catch {
    return false;
  }
}

async function writeFile(entry: CallLog) {
  // File writes are best-effort and may not persist in serverless
  try {
    const fs = await import("fs/promises");
    await fs.mkdir("data", { recursive: true });
    await fs.appendFile("data/call-log.jsonl", JSON.stringify(entry) + "\n");
    return true;
  } catch {
    return false;
  }
}

export async function logCall(entry: CallLog) {
  const safe = LogSchema.parse(entry);
  const okRedis = await writeRedis(safe);
  if (okRedis) return true;
  const okFile = await writeFile(safe);
  return okFile;
}

export async function readLogs(): Promise<CallLog[]> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const resp = await fetch(`${url}/lrange/call_logs/0/200`, { headers: { Authorization: `Bearer ${token}` } });
      const data = (await resp.json()) as { result?: string[] };
      return (data.result || []).map((s) => JSON.parse(s));
    } catch {
      // fall through
    }
  }
  try {
    const fs = await import("fs/promises");
    const content = await fs.readFile("data/call-log.jsonl", "utf8");
    return content
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  } catch {
    return [];
  }
}
