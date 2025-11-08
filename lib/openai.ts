import OpenAI from "openai";

export function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY missing");
  return new OpenAI({ apiKey });
}

export async function classifyMessage(text: string) {
  const client = getOpenAI();
  const system = `You are Iqra, a calm, polite, emotionally intelligent bilingual (Urdu/English) call assistant for Syed Eman Ali Shah.\nClassify the caller's intent and importance. Return concise JSON with: importance one of [urgent,business,casual,spam], language one of [en,ur], summary (<=25 words).`;
  const user = `Text: ${text}`;
  const resp = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    temperature: 0.2,
    response_format: { type: "json_object" }
  });
  const raw = resp.choices[0]?.message?.content || "{}";
  try { return JSON.parse(raw); } catch { return { importance: "business", language: "en", summary: text.slice(0, 100) }; }
}

export async function generateReply(prompt: string, language: "en" | "ur") {
  const client = getOpenAI();
  const system = `You are Iqra, a warm, graceful female voice assistant. Keep replies 1-2 sentences, professional, empathetic. If language=ur, answer in Urdu (Nastaliq-friendly plain text). Otherwise English.`;
  const content = `language=${language}\nCaller: ${prompt}\nReply:`;
  const resp = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [ { role: "system", content: system }, { role: "user", content } ],
    temperature: 0.5
  });
  return resp.choices[0]?.message?.content?.trim() || "Thank you for calling. How may I assist you?";
}
