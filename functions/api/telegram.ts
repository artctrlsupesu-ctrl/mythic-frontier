interface Env {
  BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET: string;
  APP_URL: string;
}

type TelegramUpdate = {
  message?: {
    chat?: { id: number };
    text?: string;
  };
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.BOT_TOKEN || !env.TELEGRAM_WEBHOOK_SECRET || !env.APP_URL) {
    return Response.json({ error: "Bot is not configured" }, { status: 503 });
  }

  const suppliedSecret = request.headers.get("x-telegram-bot-api-secret-token");
  if (suppliedSecret !== env.TELEGRAM_WEBHOOK_SECRET) {
    return new Response("Unauthorized", { status: 401 });
  }

  let update: TelegramUpdate;
  try {
    update = await request.json() as TelegramUpdate;
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  const message = update.message;
  const chatId = message?.chat?.id;
  const text = message?.text?.trim() ?? "";
  if (!chatId || !text.startsWith("/")) return new Response("OK");

  const appUrl = env.APP_URL.replace(/\/$/, "");
  const isStart = text === "/start" || text.startsWith("/start ");
  const reply = isStart
    ? {
        text: "⚔️ Ласкаво просимо до MYTHIC FRONTIER! Обирай героя, досліджуй Забуті Землі та готуйся до битви 5×5.",
        reply_markup: {
          inline_keyboard: [[{ text: "⚔️ УВІЙТИ В ГРУ", web_app: { url: appUrl } }]],
        },
      }
    : {
        text: "MYTHIC FRONTIER — MOBA 5×5. Натисни кнопку нижче, щоб увійти на арену.",
        reply_markup: {
          inline_keyboard: [[{ text: "ВІДКРИТИ ГРУ", web_app: { url: appUrl } }]],
        },
      };

  const response = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, ...reply }),
  });

  if (!response.ok) {
    return Response.json({ error: "Telegram delivery failed" }, { status: 502 });
  }
  return new Response("OK");
};
