import nodemailer from "nodemailer";
import { Twilio } from "twilio";

export async function notifyImportant({
  caller,
  summary,
  timeISO
}: { caller: string; summary: string; timeISO: string }) {
  await Promise.all([
    sendWhatsapp({ caller, summary, timeISO }).catch(() => {}),
    sendEmail({ caller, summary, timeISO }).catch(() => {})
  ]);
}

async function sendWhatsapp({ caller, summary, timeISO }: { caller: string; summary: string; timeISO: string }) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;
  const to = process.env.EMAN_WHATSAPP_TO;
  if (!accountSid || !authToken || !from || !to) return;
  const client = new Twilio(accountSid, authToken);
  const body = `Iqra alert (Important call)\nCaller: ${caller}\nTime: ${timeISO}\nSummary: ${summary}`;
  await client.messages.create({ from, to, body });
}

async function sendEmail({ caller, summary, timeISO }: { caller: string; summary: string; timeISO: string }) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const secure = String(process.env.SMTP_SECURE || "false").toLowerCase() === "true";
  const to = process.env.EMAN_EMAIL_TO;
  if (!host || !user || !pass || !to) return;
  const transporter = nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
  await transporter.sendMail({
    from: `Iqra Assistant <${user}>`,
    to,
    subject: "Important call for Eman",
    text: `Important call detected.\nCaller: ${caller}\nTime: ${timeISO}\nSummary: ${summary}`
  });
}
