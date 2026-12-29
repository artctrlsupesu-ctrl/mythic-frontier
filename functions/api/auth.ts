interface Env { BOT_TOKEN: string; DB: D1Database }
interface D1Database { prepare(query:string): { bind(...values:unknown[]): { run():Promise<unknown>; first<T>():Promise<T|null> } } }
async function verify(initData:string,token:string):Promise<boolean>{
 const params=new URLSearchParams(initData); const hash=params.get("hash"); if(!hash)return false; params.delete("hash");
 const authDate=Number(params.get("auth_date")); const now=Date.now()/1000; if(!Number.isFinite(authDate)||authDate>now+30||now-authDate>86400)return false;
 const pairs:Array<[string,string]>=[]; params.forEach((value,key)=>pairs.push([key,value])); const check=pairs.sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>k+"="+v).join("\n");
 const enc=new TextEncoder(); const secret=await crypto.subtle.sign("HMAC",await crypto.subtle.importKey("raw",enc.encode("WebAppData"),{name:"HMAC",hash:"SHA-256"},false,["sign"]),enc.encode(token));
 const key=await crypto.subtle.importKey("raw",secret,{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const sig=await crypto.subtle.sign("HMAC",key,enc.encode(check));
 const expected=[...new Uint8Array(sig)].map(b=>b.toString(16).padStart(2,"0")).join("");
 return expected===hash;
}
export const onRequestPost:PagesFunction<Env>=async({request,env})=>{
 if(!env.BOT_TOKEN)return Response.json({error:"Server auth is not configured"},{status:503});
 const body=await request.json() as {initData?:string};
 if(!body.initData||!(await verify(body.initData,env.BOT_TOKEN)))return Response.json({error:"Invalid Telegram session"},{status:401});
 const params=new URLSearchParams(body.initData); const userRaw=params.get("user"); if(!userRaw)return Response.json({error:"Missing Telegram user"},{status:400});
 let user:{id:number;first_name?:string}; try{user=JSON.parse(userRaw)}catch{return Response.json({error:"Invalid user payload"},{status:400})}
 await env.DB.prepare("INSERT INTO players (telegram_id, display_name, last_seen) VALUES (?, ?, unixepoch()) ON CONFLICT(telegram_id) DO UPDATE SET display_name=excluded.display_name,last_seen=unixepoch()").bind(String(user.id),user.first_name??"Adventurer").run();
 const profile=await env.DB.prepare("SELECT telegram_id,display_name,level,xp,gold FROM players WHERE telegram_id=?").bind(String(user.id)).first<{telegram_id:string;display_name:string;level:number;xp:number;gold:number}>();
 return Response.json({ok:true,profile},{headers:{"Cache-Control":"no-store"}});
};
