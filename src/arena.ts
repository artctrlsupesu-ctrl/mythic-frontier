export type ArenaHero={name:string;symbol:string;color:string;hp:number;damage:number;speed:number};
type Unit={x:number;y:number;hp:number;max:number;kind:"mob"|"enemy"|"ally";attack:number;radius:number;cool:number;respawn:number;};
export function startArena(hero:ArenaHero,back:()=>void){
 const app=document.querySelector<HTMLDivElement>("#app")!;
 app.innerHTML=`<main class="arena-live"><header class="live-top"><button id="back">‹</button><div><b>ЗАБУТІ ЗЕМЛІ</b><small>ТРЕНУВАЛЬНА БИТВА · 5×5</small></div><span id="clock">00:00</span></header>
 <div class="world-wrap"><canvas id="world"></canvas><div class="world-label">ПОЛЕ БОЮ · ЗАБУТІ ЗЕМЛІ</div><div class="minimap-live" id="minimap"></div><div class="float-hint" id="hint">Торкнись поля та веди палець — герой рухатиметься за ним</div></div>
 <section class="live-hud"><div class="live-player"><div class="live-avatar" style="--hero:${hero.color}">${hero.symbol}</div><div class="live-vitals"><b>${hero.name} <small id="level">РІВЕНЬ 1</small></b><div class="live-hp"><i id="hpbar"></i></div><div class="live-xp"><i id="xpbar"></i></div><small id="numbers">100% HP · 0 / 100 XP</small></div><b class="live-gold" id="gold">0<small>ЗОЛОТО</small></b></div>
 <div class="live-controls"><div class="touch-tip">РУХ<br/><span>◉</span></div><div class="live-skills"><button data-skill="0">⚔<small>Q</small></button><button data-skill="1">✦<small>W</small></button><button data-skill="2">◈<small>E</small></button><button class="ult" data-skill="3">✧<small>R</small></button></div><button id="attack-live" class="live-attack">✹<small>АТАКА</small></button></div><p id="combat-message">Знищуй нейтралів, отримуй досвід і золото.</p></section></main>`;
 let stop=()=>{}; app.querySelector("#back")!.addEventListener("click",()=>{stop();back()});
 const canvas=app.querySelector<HTMLCanvasElement>("#world")!,ctx=canvas.getContext("2d")!;
 const wrap=app.querySelector<HTMLElement>(".world-wrap")!;
 const hint=app.querySelector<HTMLElement>("#hint")!,message=app.querySelector<HTMLElement>("#combat-message")!;
 let width=0,height=0,dpr=1,last=0,elapsed=0,level=1,xp=0,gold=0,hp=hero.hp,alive=true,attackCd=0;
 const world={w:2400,h:1800}; const player={x:1200,y:900,r:20,speed:hero.speed};
 let pointerId:number|null=null,origin={x:0,y:0},input={x:0,y:0},touchPoint={x:0,y:0};
 const cooldown=[0,0,0,0];
 const skillTimers:number[]=[];
 const mobs:Unit[]=[];
 for(let i=0;i<16;i++){const angle=i*2.399,rad=220+(i%4)*95;mobs.push({x:1200+Math.cos(angle)*rad,y:900+Math.sin(angle)*rad,hp:65,max:65,kind:"mob",attack:0,radius:13,cool:0,respawn:0})}
 const enemies:Unit[]=[];
 for(let i=0;i<5;i++)enemies.push({x:1700+(i%2)*100,y:500+i*145,hp:120,max:120,kind:"enemy",attack:12,radius:17,cool:0,respawn:0});
 const allies:Unit[]=[];
 for(let i=0;i<4;i++)allies.push({x:1120+(i%2)*48,y:820+Math.floor(i/2)*52,hp:150,max:150,kind:"ally",attack:18,radius:16,cool:0,respawn:0});
 function resize(){const r=wrap.getBoundingClientRect();width=r.width;height=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=width+"px";canvas.style.height=height+"px";ctx.setTransform(dpr,0,0,dpr,0,0)}
 const ro=new ResizeObserver(resize);ro.observe(wrap);resize();
 function pointerDown(e:PointerEvent){if((e.target as HTMLElement).closest("button"))return;pointerId=e.pointerId;canvas.setPointerCapture(pointerId);origin={x:e.clientX,y:e.clientY};touchPoint={x:e.clientX,y:e.clientY};input={x:0,y:0};hint.style.opacity="0";e.preventDefault()}
 function pointerMove(e:PointerEvent){if(pointerId!==e.pointerId)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y,len=Math.hypot(dx,dy),max=62;input={x:len?dx/Math.max(len,max):0,y:len?dy/Math.max(len,max):0};touchPoint={x:origin.x+input.x*Math.min(len,max),y:origin.y+input.y*Math.min(len,max)}}
 function pointerUp(e:PointerEvent){if(pointerId!==e.pointerId)return;pointerId=null;input={x:0,y:0}}
 canvas.addEventListener("pointerdown",pointerDown);canvas.addEventListener("pointermove",pointerMove);canvas.addEventListener("pointerup",pointerUp);canvas.addEventListener("pointercancel",pointerUp);
 function say(s:string){message.textContent=s}
 function nearest(list:Unit[],range:number){let best:Unit|null=null,dist=range;for(const u of list){if(u.hp<=0)continue;const d=Math.hypot(u.x-player.x,u.y-player.y);if(d<dist){dist=d;best=u}}return best}
 function damage(target:Unit,amount:number){if(target.hp<=0)return;target.hp-=amount;if(target.hp<=0){if(target.kind==="mob"){xp+=28;gold+=6;target.respawn=12;say("Табір очищено! +28 XP · +6 золота")}else if(target.kind==="enemy"){xp+=55;gold+=18;say("Ворожого бійця переможено! +55 XP · +18 золота");target.respawn=8}else{target.respawn=6}while(xp>=level*100){xp-=level*100;level++;hero.hp+=35;hp=Math.min(hero.hp,hp+35);say("НОВИЙ РІВЕНЬ! Твої характеристики зросли.")}updateHud()}}
 function updateHud(){const xpNeed=level*100;app.querySelector("#level")!.textContent="РІВЕНЬ "+level;(app.querySelector("#xpbar") as HTMLElement).style.width=(xp/xpNeed*100)+"%";(app.querySelector("#hpbar") as HTMLElement).style.width=(hp/hero.hp*100)+"%";app.querySelector("#numbers")!.textContent=Math.ceil(hp)+" / "+hero.hp+" HP · "+xp+" / "+xpNeed+" XP";app.querySelector("#gold")!.innerHTML=gold+'<small>ЗОЛОТО</small>'}
 function attack(){if(attackCd>0)return;attackCd=.42;const target=nearest([...mobs,...enemies],112);if(target){damage(target,hero.damage+level*4);say("Удар! "+Math.round(hero.damage+level*4)+" шкоди")}else say("Підійди ближче до цілі")}
 app.querySelector("#attack-live")!.addEventListener("click",attack);
 app.querySelectorAll<HTMLButtonElement>("[data-skill]").forEach(b=>b.addEventListener("click",()=>{const n=Number(b.dataset.skill);if(cooldown[n]>0)return;if(cooldown[n]>0)return;cooldown[n]=n===3?12:5;b.classList.add("cooldown");b.setAttribute("disabled","true");const targets=[...mobs,...enemies].filter(u=>u.hp>0&&Math.hypot(u.x-player.x,u.y-player.y)<(n===3?220:145));if(n===2){hp=Math.min(hero.hp,hp+hero.hp*.18);updateHud();say("Арканне відновлення: +18% здоров'я")}else{for(const t of targets)damage(t,hero.damage*(n===3?2.1:n===1?1.45:1.1));say(targets.length?"Здібність влучила по "+targets.length+" цілях":"Здібність активована — цілей поруч немає")}skillTimers[n]=window.setTimeout(()=>{b.classList.remove("cooldown");b.removeAttribute("disabled")},(n===3?12000:5000))}));
 function drawUnit(u:Unit,cameraX:number,cameraY:number){const x=u.x-cameraX,y=u.y-cameraY;if(x<-50||y<-50||x>width+50||y>height+50)return;ctx.beginPath();ctx.arc(x,y,u.radius,0,Math.PI*2);ctx.fillStyle=u.kind==="mob"?"#9a7846":u.kind==="ally"?"#4d91c8":"#9b4f55";ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=u.kind==="mob"?"#e4c17a":u.kind==="ally"?"#9bd5ff":"#ef9b91";ctx.stroke();ctx.fillStyle="#f5e8c9";ctx.fillRect(x-u.radius,y-u.radius-8,u.radius*2,3);ctx.fillStyle="#83cf8d";ctx.fillRect(x-u.radius,y-u.radius-8,u.radius*2*Math.max(0,u.hp/u.max),3);ctx.fillStyle="#fff";ctx.font="10px sans-serif";ctx.textAlign="center";ctx.fillText(u.kind==="mob"?"♟":u.kind==="ally"?"✚":"✧",x,y+4)}
 function frame(now:number){if(!alive)return;const dt=Math.min((now-last)/1000||0,.04);last=now;elapsed+=dt;attackCd=Math.max(0,attackCd-dt);cooldown.forEach((v,i)=>cooldown[i]=Math.max(0,v-dt));player.x=Math.max(40,Math.min(world.w-40,player.x+input.x*player.speed*dt));player.y=Math.max(40,Math.min(world.h-40,player.y+input.y*player.speed*dt));
 for(const u of [...mobs,...enemies,...allies]){if(u.hp<=0){if(u.respawn>0){u.respawn-=dt;if(u.respawn<=0){u.hp=u.max;u.cool=0}}continue}if(u.kind==="enemy"){const allyTarget=allies.filter(a=>a.hp>0).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];const target=allyTarget&&Math.hypot(allyTarget.x-u.x,allyTarget.y-u.y)<Math.hypot(player.x-u.x,player.y-u.y)?allyTarget:({x:player.x,y:player.y,hp} as Unit);const d=Math.hypot(target.x-u.x,target.y-u.y);if(d<280){u.x+=(target.x-u.x)/Math.max(d,1)*45*dt;u.y+=(target.y-u.y)/Math.max(d,1)*45*dt;if(d<42){u.cool-=dt;if(u.cool<=0){u.cool=1.2;target.hp=Math.max(0,target.hp-u.attack);if(target===allyTarget){if(target.hp<=0)target.respawn=6}else{hp=target.hp;updateHud();say("Ворог атакує!");if(hp<=0){say("ГЕРОЯ ПЕРЕМОЖЕНО · ПОВЕРНЕННЯ ЧЕРЕЗ 5 СЕК.");input={x:0,y:0};setTimeout(()=>{if(!alive)return;hp=hero.hp;player.x=1200;player.y=900;updateHud();say("Ти повернувся на поле бою!")},5000)}}}}}}else if(u.kind==="ally"){const target=enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];if(target){const d=Math.hypot(target.x-u.x,target.y-u.y);if(d>58){u.x+=(target.x-u.x)/Math.max(d,1)*58*dt;u.y+=(target.y-u.y)/Math.max(d,1)*58*dt}else{u.cool-=dt;if(u.cool<=0){u.cool=1.05;damage(target,u.attack)}}}else{const d=Math.hypot(player.x-u.x,player.y-u.y);if(d>105){u.x+=(player.x-u.x)/Math.max(d,1)*65*dt;u.y+=(player.y-u.y)/Math.max(d,1)*65*dt}}}}
 const camX=Math.max(0,Math.min(world.w-width,player.x-width/2)),camY=Math.max(0,Math.min(world.h-height,player.y-height/2));
 ctx.clearRect(0,0,width,height);ctx.fillStyle="#263d32";ctx.fillRect(0,0,width,height);
 for(let x=Math.floor(camX/64)*64;x<camX+width+64;x+=64)for(let y=Math.floor(camY/64)*64;y<camY+height+64;y+=64){ctx.fillStyle=((x/64+y/64)%2===0)?"#ffffff06":"#00000006";ctx.fillRect(x-camX,y-camY,64,64)}
 // Three lanes and river
 ctx.lineCap="round";ctx.strokeStyle="#b9ad8560";ctx.lineWidth=22;ctx.beginPath();ctx.moveTo(-100-camX,world.h-100-camY);ctx.lineTo(world.w/2-camX,world.h/2-camY);ctx.lineTo(world.w+100-camX,100-camY);ctx.stroke();
 ctx.strokeStyle="#4c8290";ctx.lineWidth=30;ctx.beginPath();ctx.moveTo(200-camX,world.h-100-camY);ctx.quadraticCurveTo(world.w/2-camX,world.h/2+260-camY,world.w-150-camX,120-camY);ctx.stroke();
 // Forest groves
 for(const [gx,gy] of [[450,350],[600,1250],[1750,400],[1850,1350],[1100,250],[1200,1550]]){ctx.fillStyle="#1a3028";ctx.beginPath();ctx.arc(gx-camX,gy-camY,100,0,Math.PI*2);ctx.fill();for(let k=0;k<7;k++){const a=k*Math.PI*2/7;ctx.fillStyle="#31533b";ctx.beginPath();ctx.arc(gx-camX+Math.cos(a)*62,gy-camY+Math.sin(a)*62,24,0,Math.PI*2);ctx.fill()}}
 for(const [tx,ty,color] of [[150,1650,"#76d4e9"],[2250,150,"#ec8c82"]] as const){ctx.fillStyle=color;ctx.beginPath();ctx.arc(tx-camX,ty-camY,27,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle="#17232c";ctx.font="bold 18px sans-serif";ctx.textAlign="center";ctx.fillText("◆",tx-camX,ty-camY+6)}
 mobs.forEach(u=>drawUnit(u,camX,camY));allies.forEach(u=>drawUnit(u,camX,camY));enemies.forEach(u=>drawUnit(u,camX,camY));
 // player marker and soft range ring
 ctx.beginPath();ctx.arc(player.x-camX,player.y-camY,hero.damage>85?55:46,0,Math.PI*2);ctx.strokeStyle="#d8c18a30";ctx.lineWidth=1;ctx.stroke();
 ctx.beginPath();ctx.arc(player.x-camX,player.y-camY,player.r,0,Math.PI*2);ctx.fillStyle=hero.color;ctx.fill();ctx.strokeStyle="#fff4d5";ctx.lineWidth=3;ctx.stroke();ctx.fillStyle="#13202b";ctx.font="bold 18px sans-serif";ctx.textAlign="center";ctx.fillText(hero.symbol,player.x-camX,player.y-camY+6);
 if(pointerId!==null){const r=canvas.getBoundingClientRect(),px=touchPoint.x-r.left,py=touchPoint.y-r.top;ctx.beginPath();ctx.arc(px,py,24,0,Math.PI*2);ctx.strokeStyle="#e8d6a9aa";ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(px,py,4,0,Math.PI*2);ctx.fillStyle="#f2d9a4";ctx.fill()}
 const mm=app.querySelector<HTMLElement>("#minimap")!;
 let marker=mm.querySelector<HTMLElement>("span");
 if(!marker){marker=document.createElement("span");mm.append(marker)}
 marker.style.left=(player.x/world.w*100)+"%";
 marker.style.top=(player.y/world.h*100)+"%";
 const clock=app.querySelector("#clock")!;
 clock.textContent=String(Math.floor(elapsed/60)).padStart(2,"0")+":"+String(Math.floor(elapsed%60)).padStart(2,"0");
 requestAnimationFrame(frame)}
 updateHud();requestAnimationFrame(frame);
 stop=()=>{alive=false;skillTimers.forEach(t=>clearTimeout(t));ro.disconnect();canvas.removeEventListener("pointerdown",pointerDown);canvas.removeEventListener("pointermove",pointerMove);canvas.removeEventListener("pointerup",pointerUp);canvas.removeEventListener("pointercancel",pointerUp)};
}
