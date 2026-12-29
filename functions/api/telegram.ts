interface Env {
  BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET: string;
  APP_URL: string;
}

type TelegramMessage = {
  chat?: { id: number };
  text?: string;
};

type TelegramUpdate = {
  message?: TelegramMessage;
  edited_message?: TelegramMessage;
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.BOT_TOKEN || !env.TELEGRAM_WEBHOOK_SECRET || !env.APP_URL) {
    return Response.json({ error: "Bot is not configured" }, { status: 503 });
  }

  if (
    request.headers.get("x-telegram-bot-api-secret-token") !==
    env.TELEGRAM_WEBHOOK_SECRET
  ) {
    return new Response("Unauthorized", { status: 401 });
  }

  let update: TelegramUpdate;
  try {
    update = (await request.json()) as TelegramUpdate;
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  const message = update.message ?? update.edited_message;
  const chatId = message?.chat?.id;
  const rawText = message?.text?.trim() ?? "";

  if (chatId === undefined || !rawText.startsWith("/")) {
    return new Response("OK");
  }

  const command = rawText.split(/\s+/, 1)[0].split("@", 1)[0].toLowerCase();
  const appUrl = env.APP_URL.replace(/\/$/, "");
  const isStart = command === "/start";
  const isPlay = command === "/play";
  const isHelp = command === "/help";
  const isAbout = command === "/about";

  const heading = isStart
    ? "⚔️ Ласкаво просимо до MYTHIC FRONTIER!"
    : isHelp
      ? "📜 Команди MYTHIC FRONTIER"
      : isAbout
        ? "🌍 MYTHIC FRONTIER — фентезійна MOBA 5×5."
        : "Готовий до битви? Арена чекає!";

  const details = isHelp
    ? "/start — увійти в гру\n/play — відкрити арену\n/about — про гру\n/help — список команд"
    : isStart
      ? "Обирай героя, досліджуй Забуті Землі, бийся з нейтральними монстрами та змагайся у битвах 5×5."
      : isAbout
        ? "Розвивай героя, здобувай досвід і золото та допомагай команді знищити ворожу базу."
        : "Натискай кнопку нижче, щоб відкрити арену.";

  const response = await fetch(
    `https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `${heading}\n\n${details}`,
        reply_markup: {
          inline_keyboard: [[{ text: "⚔️ УВІЙТИ В ГРУ", web_app: { url: appUrl } }]],
        },
      }),
    },
  );

  if (!response.ok) {
    return Response.json({ error: "Telegram delivery failed" }, { status: 502 });
  }

  if (isStart) {
    await fetch(
      `https://api.telegram.org/bot${env.BOT_TOKEN}/setChatMenuButton`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          menu_button: {
            type: "web_app",
            text: "Грати",
            web_app: { url: appUrl },
          },
        }),
      },
    );
  }

  return new Response("OK");
};
