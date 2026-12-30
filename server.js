import express from "express";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;
const MINI_APP_LINK = process.env.MINI_APP_LINK;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => res.json({ ok: true, app: "LOVE.ME" }));

async function telegram(method, payload) {
  if (!BOT_TOKEN) throw new Error("BOT_TOKEN is not configured");
  const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok || !data.ok) {
    throw new Error(data.description || `Telegram API error: ${response.status}`);
  }
  return data.result;
}

function isLoveCommand(text) {
  return /^\.люблю(?:\s+тебя)?[.!?]*$/iu.test((text || "").trim());
}

app.post("/telegram/webhook", async (req, res) => {
  if (WEBHOOK_SECRET) {
    const supplied = req.get("X-Telegram-Bot-Api-Secret-Token") || "";
    const a = Buffer.from(supplied);
    const b = Buffer.from(WEBHOOK_SECRET);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.sendStatus(401);
    }
  }

  // Acknowledge quickly; Telegram retries webhook requests that time out.
  res.sendStatus(200);

  const message = req.body?.business_message;
  if (!message?.business_connection_id || !isLoveCommand(message.text)) return;
  if (!MINI_APP_LINK) {
    console.error("MINI_APP_LINK is not configured");
    return;
  }

  try {
    await telegram("editMessageText", {
      business_connection_id: message.business_connection_id,
      chat_id: message.chat.id,
      message_id: message.message_id,
      text: "♡\n\nЭто для тебя",
      reply_markup: {
        inline_keyboard: [[{ text: "Открыть", url: MINI_APP_LINK }]]
      }
    });
  } catch (error) {
    console.error("Could not transform the Business message:", error.message);
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`LOVE.ME listening on ${PORT}`);
});