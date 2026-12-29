interface Env { BOT_TOKEN: string; BOT_WEBHOOK_SECRET: string; APP_URL: string }
type Update={message?:{text?:string;chat:{id:number};from?:{first_name?:string}}};
export const onRequestPost:PagesFunction<Env>=async({request,env})=>{
 if(!env.BOT_TOKEN||!env.BOT_WEBHOOK_SECRET||!env.APP_URL)return new Response("Bot is not configured",{status:503});
 if(request.headers.get("X-Telegram-Bot-Api-Secret-Token")!==env.BOT_WEBHOOK_SECRET)return new Response("Unauthorized",{status:401});
 const update=await request.json() as Update; const msg=update.message;
 if(!msg?.chat?.id||!msg.text?.trim().startsWith("/start"))return Response.json({ok:true});
 const first=msg.from?.first_name??"мандрівнику";
 const response=await fetch("https://api.telegram.org/bot"+env.BOT_TOKEN+"/sendMessage",{
  method:"POST",headers:{"Content-Type":"application/json"},
  body:JSON.stringify({chat_id:msg.chat.id,text:"Вітаю, "+first+"! ⚔️\nТвоя легенда починається у MYTHIC FRONTIER. Обирай героя та вирушай на поле бою.",reply_markup:{inline_keyboard:[[{text:"⚔️ УВІЙТИ НА АРЕНУ",web_app:{url:env.APP_URL}}]]}})
 });
 if(!response.ok)return new Response("Telegram API request failed",{status:502});
 return Response.json({ok:true});
};
