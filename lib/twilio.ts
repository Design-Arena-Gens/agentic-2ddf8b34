import { twiml } from "twilio";

export function say(text: string) {
  // Choose a gentle female voice; Polly.Amy for English, Polly.Aditi approximates South Asian tone
  const voice = "Polly.Amy";
  const r = new twiml.VoiceResponse();
  r.say({ voice }, text);
  return r.toString();
}

export function gatherSpeech({ prompt, actionUrl }: { prompt: string; actionUrl: string }) {
  const vr = new twiml.VoiceResponse();
  const gather = vr.gather({ input: ["speech"], action: actionUrl, method: "POST", speechTimeout: "auto" });
  gather.say({ voice: "Polly.Amy" }, prompt);
  return vr.toString();
}

export function goodbye() {
  const vr = new twiml.VoiceResponse();
  vr.say({ voice: "Polly.Amy" }, "Thank you for reaching out. Have a peaceful day ahead.");
  vr.hangup();
  return vr.toString();
}
