import "./style.css";

type Hero = { name:string; role:string; symbol:string; color:string; hp:number; damage:number; speed:number; story:string };
const heroes:Hero[] = [
 {name:"AURELION",role:"ВАРТОВИЙ · ТАНК",symbol:"♜",color:"#d9ad65",hp:980,damage:58,speed:245,story:"Незламний щит загону. Тримає лінію та приймає удар."},
 {name:"NYX",role:"ТІНЬ · АСАСИН",symbol:"⚔",color:"#a78bfa",hp:690,damage:92,speed:310,story:"Швидкий мисливець. Вривається в бій і зникає в тіні."},
 {name:"ELARA",role:"АРКАНІСТ · МАГ",symbol:"✧",color:"#69c9ee",hp:720,damage:86,speed:270,story:"Володарка аркани. Контролює поле бою магічною силою."}
];
const app=document.querySelector<HTMLDivElement>("#app")!;
type TelegramWebApp={ready():void;expand():void;requestFullscreen?():void;initDataUnsafe?:{user?:{first_name?:string}}};
const tg=(window as Window & {Telegram?:{WebApp?:TelegramWebApp}}).Telegram?.WebApp;
tg?.ready(); tg?.expand();
const player=tg?.initDataUnsafe?.user?.first_name || "МАНДРІВНИК";
let chosen=0;
function renderHome(){
 const h=heroes[chosen];
 app.innerHTML=`<main class="shell">
 <header class="topbar"><div class="brand"><span class="sigil">✦</span><div><b>MYTHIC FRONTIER</b><small>THE BATTLE BEGINS</small></div></div><div class="profile"><i></i>${safe(player)}</div></header>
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
function renderArena(){
 const h=heroes[chosen]; let xp=0,level=1,gold=0;
 app.innerHTML=`<main class="arena"><header><button id="back">‹</button><div><b>ЗАБУТІ ЗЕМЛІ</b><small>ТРЕНУВАЛЬНА БИТВА · 5×5</small></div><time>00:00</time></header>
 <section class="battlefield"><div class="woods w1"></div><div class="woods w2"></div><div class="river"></div><div class="path"></div>
 <span class="tower blue">◆</span><span class="tower red">◆</span><span class="camp c1">♟</span><span class="camp c2">♟</span><span class="creep a">●</span><span class="creep b">●</span><span class="creep c">●</span><span class="creep d">●</span>
 <span class="champion ally">${h.symbol}<small>ВИ</small></span><span class="champion foe">✧</span><div class="minimap">◆<i></i></div><small class="sector">ПОЛЕ БОЮ · СЕКТОР 04</small></section>
 <section class="hud"><div class="player"><div class="portrait" style="--hero:${h.color}">${h.symbol}</div><div class="vitals"><b>${h.name} <small id="level">РІВЕНЬ 1</small></b><div class="health"><i></i></div><small>980 / 980 HP　·　0 / 100 XP</small></div><b class="gold" id="gold">0 <small>ЗОЛОТО</small></b></div>
 <div class="controls"><div class="joystick" id="stick">✥</div><div class="skills"><button data-skill="Q">⚔<small>Q</small></button><button data-skill="W">✦<small>W</small></button><button data-skill="E">◈<small>E</small></button><button class="ultimate" data-skill="R">✧<small>R</small></button></div><button class="attack" id="attack">✹<small>АТАКА</small></button></div><p id="message">Знищуй нейтральних істот, отримуй досвід і золото.</p></section></main>`;
 app.querySelector("#back")!.addEventListener("click",renderHome);
 const message=app.querySelector("#message")!;
 app.querySelector("#attack")!.addEventListener("click",()=>{xp+=12;gold+=8;if(xp>=100){xp-=100;level++}app.querySelector("#level")!.textContent="РІВЕНЬ "+level;app.querySelector("#gold")!.innerHTML=gold+' <small>ЗОЛОТО</small>';message.textContent="Влучання! +12 XP · +8 золота"});
 app.querySelectorAll<HTMLButtonElement>("[data-skill]").forEach(b=>b.addEventListener("click",()=>{b.classList.add("cooldown");message.textContent="Здібність "+b.dataset.skill+" активована · перезарядка 5 с";setTimeout(()=>b.classList.remove("cooldown"),5000)}));
 const stick=app.querySelector<HTMLElement>("#stick")!;stick.addEventListener("pointerdown",e=>{stick.setPointerCapture(e.pointerId);stick.classList.add("pressed");message.textContent="Керування рухом активне"});stick.addEventListener("pointerup",()=>stick.classList.remove("pressed"));
}
function safe(s:string){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!))}
renderHome();