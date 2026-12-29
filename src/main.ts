import { startArena } from "./arena";
import "./style.css";

type Hero = { name:string; role:string; symbol:string; color:string; hp:number; damage:number; speed:number; story:string };
const heroes:Hero[] = [
 {name:"AURELION",role:"ВАРТОВИЙ · ТАНК",symbol:"♜",color:"#d9ad65",hp:980,damage:58,speed:245,story:"Незламний щит загону. Тримає лінію та приймає удар."},
 {name:"NYX",role:"ТІНЬ · АСАСИН",symbol:"⚔",color:"#a78bfa",hp:690,damage:92,speed:310,story:"Швидкий мисливець. Вривається в бій і зникає в тіні."},
 {name:"ELARA",role:"АРКАНІСТ · МАГ",symbol:"✧",color:"#69c9ee",hp:720,damage:86,speed:270,story:"Володарка аркани. Контролює поле бою магічною силою."}
];
const app=document.querySelector<HTMLDivElement>("#app")!;
type TelegramWebApp={ready():void;expand():void;requestFullscreen?():void;initData?:string;initDataUnsafe?:{user?:{first_name?:string}}};
const tg=(window as Window & {Telegram?:{WebApp?:TelegramWebApp}}).Telegram?.WebApp;
tg?.ready(); tg?.expand();
let player=tg?.initDataUnsafe?.user?.first_name || "МАНДРІВНИК";
let telegramVerified=false;
async function verifyTelegramSession(){if(!tg?.initData)return;try{const response=await fetch("/api/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({initData:tg.initData})});if(!response.ok)return;const data=await response.json() as {profile?:{display_name?:string}};telegramVerified=true;player=data.profile?.display_name||player;if(app.querySelector(".shell"))renderHome()}catch{/* Browser preview can run as a guest without a backend. */}}
let chosen=0;
function renderHome(){
 const h=heroes[chosen];
 app.innerHTML=`<main class="shell">
 <header class="topbar"><div class="brand"><span class="sigil">✦</span><div><b>MYTHIC FRONTIER</b><small>THE BATTLE BEGINS</small></div></div><div class="profile"><i></i>${safe(player)}<small>${telegramVerified?" · VERIFIED":" · GUEST"}</small></div></header>
 <section class="hero-stage"><div class="eyebrow">✧ ОБЕРИ СВОЮ ЛЕГЕНДУ ✧</div>
 <div class="hero-art" style="--hero:${h.color}"><div class="orb"><span>${h.symbol}</span></div><small>0${chosen+1} / 03</small></div>
 <div class="hero-info"><label>${h.role}</label><h1>${h.name}</h1><p>${h.story}</p></div>
 <div class="stats"><div><small>ЗДОРОВ’Я</small><b>${h.hp}</b></div><div><small>АТАКА</small><b>${h.damage}</b></div><div><small>ШВИДКІСТЬ</small><b>${h.speed}</b></div></div>
 <div class="picker">${heroes.map((x,i)=>`<button data-hero="${i}" class="${i===chosen?"active":""}" style="--hero:${x.color}"><span>${x.symbol}</span><b>${x.name}</b><small>${x.role.split(" · ")[1]}</small></button>`).join("")}</div></section>
 <section class="match"><div class="match-head"><div><small>РЕЖИМ ГРИ</small><h2>Класична битва 5×5</h2></div><b>5 VS 5</b></div>
 <div class="map-preview"><i></i><i></i><i></i><span>ЗАБУТІ ЗЕМЛІ</span></div><div class="meta"><span>⚔ 10 героїв</span><span>◈ 3 лінії</span><span>✦ Стародавній бос</span></div>
 <button id="play">УВІЙТИ НА АРЕНУ <strong>→</strong></button><p>Перший режим — тренувальна битва проти штучного інтелекту</p></section>
 <footer>MYTHIC FRONTIER · ЗА ЛЕГЕНДОЮ ПОЧИНАЄТЬСЯ ІМПЕРІЯ</footer></main>`;
 app.querySelectorAll<HTMLButtonElement>("[data-hero]").forEach(b=>b.onclick=()=>{chosen=Number(b.dataset.hero);renderHome()});
 app.querySelector("#play")!.addEventListener("click",()=>{tg?.requestFullscreen?.();renderArena()});
}
function renderArena(){ startArena(heroes[chosen], renderHome); }
function safe(s:string){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!))}
renderHome();
void verifyTelegramSession();