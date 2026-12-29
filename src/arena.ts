import { createArena3D, type ModelUnit } from "./arena3d";
export type ArenaHero={name:string;symbol:string;color:string;hp:number;damage:number;speed:number};
type Unit={x:number;y:number;hp:number;max:number;kind:"mob"|"enemy"|"ally";attack:number;radius:number;cool:number;respawn:number;minion?:boolean;lane?:number;};
export function startArena(hero:ArenaHero,back:()=>void){
 const app=document.querySelector<HTMLDivElement>("#app")!;
 app.innerHTML=`<main class="arena-live"><header class="live-top"><button id="back">‹</button><div><b>ЗАБУТІ ЗЕМЛІ</b><small>ТРЕНУВАЛЬНА БИТВА · 5×5</small></div><span id="clock">00:00</span></header>
 <div class="world-wrap"><canvas id="world"></canvas><div class="world-label">ПОЛЕ БОЮ · ЗАБУТІ ЗЕМЛІ</div><div class="minimap-live" id="minimap"></div><div class="float-hint" id="hint">Торкнись поля та веди палець — герой рухатиметься за ним</div></div>
 <section class="live-hud"><div class="live-player"><div class="live-avatar" style="--hero:${hero.color}">${hero.symbol}</div><div class="live-vitals"><b>${hero.name} <small id="level">РІВЕНЬ 1</small></b><div class="live-hp"><i id="hpbar"></i></div><div class="live-xp"><i id="xpbar"></i></div><small id="numbers">100% HP · 0 / 100 XP</small></div><b class="live-gold" id="gold">0<small>ЗОЛОТО</small></b></div>
 <div class="live-controls"><div class="touch-tip">РУХ<br/><span>◉</span></div><div class="live-skills"><button data-skill="0">⚔<small>Q</small></button><button data-skill="1">✦<small>W</small></button><button data-skill="2">◈<small>E</small></button><button class="ult" data-skill="3">✧<small>R</small></button></div><button id="attack-live" class="live-attack">✹<small>АТАКА</small></button></div><p id="combat-message">Знищуй нейтралів, отримуй досвід і золото.</p></section></main>`;
 let stop=()=>{}; app.querySelector("#back")!.addEventListener("click",()=>{stop();back()});
 const canvas=app.querySelector<HTMLCanvasElement>("#world")!,ctx=canvas.getContext("2d")!;
 const wrap=app.querySelector<HTMLElement>(".world-wrap")!;const threeD=createArena3D(wrap);const modelPrev=new Map<string,{x:number;y:number}>();
 const hint=app.querySelector<HTMLElement>("#hint")!,message=app.querySelector<HTMLElement>("#combat-message")!;
 let width=0,height=0,dpr=1,last=0,elapsed=0,level=1,xp=0,gold=0,hp=hero.hp,alive=true,attackCd=0,attackAnim=0,playerFacing=0;
 const world={w:2400,h:1800}; const player={x:1200,y:900,r:20,speed:hero.speed};
 let pointerId:number|null=null,origin={x:0,y:0},input={x:0,y:0},touchPoint={x:0,y:0};
 const cooldown=[0,0,0,0];
 const skillTimers:number[]=[];
 const mobs:Unit[]=[];
 for(let i=0;i<16;i++){const angle=i*2.399,rad=220+(i%4)*95;mobs.push({x:1200+Math.cos(angle)*rad,y:900+Math.sin(angle)*rad,hp:65,max:65,kind:"mob",attack:0,radius:13,cool:0,respawn:0})}
 const jungleBoss:Unit={x:1200,y:500,hp:1250,max:1250,kind:"mob",attack:24,radius:34,cool:0,respawn:75};mobs.push(jungleBoss);
 const enemies:Unit[]=[];
 for(let i=0;i<5;i++)enemies.push({x:1700+(i%2)*100,y:500+i*145,hp:120,max:120,kind:"enemy",attack:12,radius:17,cool:0,respawn:0});
 const allies:Unit[]=[];
 for(let i=0;i<4;i++)allies.push({x:1120+(i%2)*48,y:820+Math.floor(i/2)*52,hp:150,max:150,kind:"ally",attack:18,radius:16,cool:0,respawn:0});
 const minions:Unit[]=[];let waveTimer=0,waveNumber=0;
 const towers=[{x:430,y:1430,team:"ally" as const,hp:700,max:700,cool:0},{x:820,y:1150,team:"ally" as const,hp:700,max:700,cool:0},{x:1970,y:370,team:"enemy" as const,hp:700,max:700,cool:0},{x:1580,y:650,team:"enemy" as const,hp:700,max:700,cool:0}];
 const cores={ally:{x:150,y:1650,hp:1800,max:1800},enemy:{x:2250,y:150,hp:1800,max:1800}};let ended=false;
 function spawnWave(){waveNumber++;for(let lane=0;lane<3;lane++)for(let i=0;i<3;i++){const t=i*24;minions.push({x:lane===0?180+t:lane===1?220+t:260+t,y:lane===0?1640-t:lane===1?1500-t:1370-t,hp:85,max:85,kind:"ally",attack:10+Math.floor(waveNumber/3),radius:10,cool:0,respawn:0,minion:true,lane});minions.push({x:lane===0?2220-t:lane===1?2180-t:2140-t,y:lane===0?160-t:lane===1?300+t:430+t,hp:85,max:85,kind:"enemy",attack:10+Math.floor(waveNumber/3),radius:10,cool:0,respawn:0,minion:true,lane})}}
 function resize(){const r=wrap.getBoundingClientRect();width=r.width;height=r.height;dpr=Math.min(devicePixelRatio||1,1.25);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=width+"px";canvas.style.height=height+"px";ctx.setTransform(dpr,0,0,dpr,0,0)}
 const ro=new ResizeObserver(resize);ro.observe(wrap);resize();
 function pointerDown(e:PointerEvent){if((e.target as HTMLElement).closest("button"))return;pointerId=e.pointerId;canvas.setPointerCapture(pointerId);origin={x:e.clientX,y:e.clientY};touchPoint={x:e.clientX,y:e.clientY};input={x:0,y:0};hint.style.opacity="0";e.preventDefault()}
 function pointerMove(e:PointerEvent){if(pointerId!==e.pointerId)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y,len=Math.hypot(dx,dy),max=62;input={x:len?dx/Math.max(len,max):0,y:len?dy/Math.max(len,max):0};touchPoint={x:origin.x+input.x*Math.min(len,max),y:origin.y+input.y*Math.min(len,max)}}
 function pointerUp(e:PointerEvent){if(pointerId!==e.pointerId)return;pointerId=null;input={x:0,y:0}}
 canvas.addEventListener("pointerdown",pointerDown);canvas.addEventListener("pointermove",pointerMove);canvas.addEventListener("pointerup",pointerUp);canvas.addEventListener("pointercancel",pointerUp);
 function say(s:string){message.textContent=s}
 function nearest(list:Unit[],range:number){let best:Unit|null=null,dist=range;for(const u of list){if(u.hp<=0)continue;const d=Math.hypot(u.x-player.x,u.y-player.y);if(d<dist){dist=d;best=u}}return best}
 function damage(target:Unit,amount:number){if(target.hp<=0)return;target.hp-=amount;if(target.hp<=0){if(target.kind==="mob"){const boss=target.radius>25;const rewardXp=boss?260:28,rewardGold=boss?140:6;xp+=rewardXp;gold+=rewardGold;target.respawn=boss?75:12;say(boss?"БОСА ПЕРЕМОЖЕНО! +260 XP · +140 золота":"Табір очищено! +28 XP · +6 золота")}else if(target.kind==="enemy"){xp+=55;gold+=18;say("Ворожого бійця переможено! +55 XP · +18 золота");target.respawn=8}else{target.respawn=6}while(xp>=level*100){xp-=level*100;level++;hero.hp+=35;hp=Math.min(hero.hp,hp+35);say("НОВИЙ РІВЕНЬ! Твої характеристики зросли.")}updateHud()}}
 function updateHud(){const xpNeed=level*100;app.querySelector("#level")!.textContent="РІВЕНЬ "+level;(app.querySelector("#xpbar") as HTMLElement).style.width=(xp/xpNeed*100)+"%";(app.querySelector("#hpbar") as HTMLElement).style.width=(hp/hero.hp*100)+"%";app.querySelector("#numbers")!.textContent=Math.ceil(hp)+" / "+hero.hp+" HP · "+xp+" / "+xpNeed+" XP";app.querySelector("#gold")!.innerHTML=gold+'<small>ЗОЛОТО</small>'}
 function attack(){if(attackCd>0||ended)return;attackCd=.42;attackAnim=.28;const target=nearest([...mobs,...enemies,...minions.filter(u=>u.kind==="enemy")],112);if(target){damage(target,hero.damage+level*4);say("Удар! "+Math.round(hero.damage+level*4)+" шкоди");return}const tower=towers.find(t=>t.team==="enemy"&&t.hp>0&&Math.hypot(t.x-player.x,t.y-player.y)<105);if(tower){tower.hp=Math.max(0,tower.hp-(hero.damage+level*4));say(tower.hp===0?"Ворожу вежу зруйновано!":"Атакуєш ворожу вежу");return}if(Math.hypot(cores.enemy.x-player.x,cores.enemy.y-player.y)<100&&towers.filter(t=>t.team==="enemy").every(t=>t.hp<=0)){cores.enemy.hp=Math.max(0,cores.enemy.hp-hero.damage-level*4);if(!cores.enemy.hp){ended=true;say("ПЕРЕМОГА! Вороже ядро знищено.")}else say("Атакуєш вороже ядро!")}else say("Підійди ближче до цілі") }
 app.querySelector("#attack-live")!.addEventListener("click",attack);
 app.querySelectorAll<HTMLButtonElement>("[data-skill]").forEach(b=>b.addEventListener("click",()=>{const n=Number(b.dataset.skill);if(cooldown[n]>0)return;if(cooldown[n]>0)return;cooldown[n]=n===3?12:5;b.classList.add("cooldown");b.setAttribute("disabled","true");const targets=[...mobs,...enemies,...minions.filter(u=>u.kind==="enemy")].filter(u=>u.hp>0&&Math.hypot(u.x-player.x,u.y-player.y)<(n===3?220:145));if(n===2){hp=Math.min(hero.hp,hp+hero.hp*.18);updateHud();say("Арканне відновлення: +18% здоров'я")}else{for(const t of targets)damage(t,hero.damage*(n===3?2.1:n===1?1.45:1.1));say(targets.length?"Здібність влучила по "+targets.length+" цілях":"Здібність активована — цілей поруч немає")}skillTimers[n]=window.setTimeout(()=>{b.classList.remove("cooldown");b.removeAttribute("disabled")},(n===3?12000:5000))}));
 function poly(points:number[][],fill:string,stroke="#171b20"){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(const p of points.slice(1))ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=stroke;ctx.stroke()}
 function drawWarrior(x:number,y:number,scale:number,team:"ally"|"enemy",variant:"tank"|"assassin"|"mage"|"soldier"="soldier",angle=0,phase=0,moving=false,attackPose=0){
  const friendly=team==="ally",metal=friendly?"#4b91b9":"#a94f55",edge=friendly?"#a9e3f2":"#f2aaa0",dark=friendly?"#18394d":"#4a2028";
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
  // Ground shadow, boots and flowing cloak
  ctx.fillStyle="#07100db0";ctx.beginPath();ctx.ellipse(0,5,13,8,0,0,Math.PI*2);ctx.fill();
  const stride=moving?Math.sin(phase*10)*3:Math.sin(phase*2)*.45;
  poly([[-8,-4],[-13,8+stride],[-7,6],[0,13],[7,6],[13,8-stride],[8,-4]],variant==="assassin"?"#33283f":dark);
  ctx.save();ctx.translate(0,-3);ctx.rotate(Math.sin(phase*3)*.035);poly([[-10,-8],[-16,0-stride],[-13,10-stride],[0,15],[13,10+stride],[16,0+stride],[10,-8]],variant==="assassin"?"#33283f":dark);ctx.restore();
  ctx.fillStyle="#171b22";ctx.save();ctx.translate(-5,4);ctx.rotate(moving?Math.sin(phase*10)*.22:0);ctx.fillRect(-3,-3,5,9);ctx.restore();ctx.save();ctx.translate(5,4);ctx.rotate(moving?-Math.sin(phase*10)*.22:0);ctx.fillRect(-2,-3,5,9);ctx.restore();
  // Shoulders and plated torso
  poly([[-10,-8],[-15,-5],[-12,1],[-7,0],[-5,7],[5,7],[7,0],[12,1],[15,-5],[10,-8],[6,-11],[-6,-11]],metal);
  poly([[-6,-9],[0,-12],[6,-9],[5,1],[0,5],[-5,1]],friendly?"#9dc2c9":"#d49a8b",edge);
  ctx.strokeStyle=edge;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(0,2);ctx.stroke();
  // Arms and gauntlets
  ctx.save();ctx.translate(-10,-5);ctx.rotate(Math.sin(phase*10)*.16-(attackPose>0?attackPose*1.1:0));poly([[-3,-2],[-8,1],[-5,8],[0,7],[3,1]],dark,edge);ctx.restore();ctx.save();ctx.translate(10,-5);ctx.rotate(-Math.sin(phase*10)*.16+(attackPose>0?attackPose*1.1:0));poly([[3,-2],[8,1],[5,8],[0,7],[-3,1]],dark,edge);ctx.restore();
  // Helmet / face
  ctx.beginPath();ctx.ellipse(0,-14,8,8,0,0,Math.PI*2);ctx.fillStyle=variant==="mage"?"#3b638d":"#8b9aa0";ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=edge;ctx.stroke();
  ctx.fillStyle="#17212b";ctx.fillRect(-5,-15,10,3);ctx.fillStyle=variant==="mage"?"#9deaff":"#f5d58e";ctx.fillRect(-3,-14,2,1.5);ctx.fillRect(2,-14,2,1.5);
  if(variant==="tank"){poly([[-7,-20],[0,-31],[7,-20],[3,-17],[-3,-17]],"#d6b36f","#fff0c2");poly([[10,-7],[21,-10],[23,2],[15,7],[10,2]],"#b58d55","#f2d8a0");ctx.fillStyle="#e5c78b";ctx.fillRect(15,-4,4,2)}
  else if(variant==="assassin"){poly([[-8,-17],[-15,-28],[-3,-23],[0,-18]],"#40304e","#b8a0e9");poly([[8,-17],[15,-28],[3,-23],[0,-18]],"#40304e","#b8a0e9");poly([[13,-5],[25,-18],[27,-16],[17,0]],"#c9d4e4","#fff")}
  else if(variant==="mage"){ctx.strokeStyle="#d5c4ff";ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(15,-4);ctx.lineTo(21,-25);ctx.stroke();ctx.beginPath();ctx.arc(21,-27,4,0,Math.PI*2);ctx.fillStyle="#8ceaff";ctx.fill();ctx.strokeStyle="#e2f7ff";ctx.stroke();poly([[-8,-7],[-17,4],[-12,10],[-5,1]],"#51437b","#b7a4ee")}
  else{poly([[12,-5],[22,-16],[24,-14],[16,1]],"#c4d2d8","#fff")}
  ctx.restore();
 }
 const threeDMode=true;
 function drawUnit(u:Unit,cameraX:number,cameraY:number){
  const x=u.x-cameraX,y=u.y-cameraY;if(x<-55||y<-55||x>width+55||y>height+55)return;
  if(!threeDMode&&u.minion){drawWarrior(x,y,.48,u.kind==="ally"?"ally":"enemy","soldier",0,elapsed+u.x*.01,true);}
  else if(!threeDMode&&u.kind==="mob"){
   const boss=u.radius>25,scale=boss?1.65:.72;ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
   ctx.fillStyle="#10120f99";ctx.beginPath();ctx.ellipse(0,7,18,9,0,0,Math.PI*2);ctx.fill();
   // A creature with a hunched body, head, claws and horns — not a token circle.
   poly([[-12,-5],[-18,-1],[-15,8],[-8,12],[0,9],[9,12],[16,5],[13,-6],[7,-12],[-7,-12]],boss?"#573b71":"#795b39",boss?"#d5a4ee":"#c4a16b");
   poly([[-8,-9],[-13,-20],[-4,-15],[0,-18],[5,-14],[13,-20],[10,-7]],boss?"#a16cbd":"#9d8051");
   ctx.beginPath();ctx.ellipse(0,-12,7,6,0,0,Math.PI*2);ctx.fillStyle=boss?"#a779bd":"#b18b5c";ctx.fill();ctx.strokeStyle=boss?"#e8c5ff":"#e2c48c";ctx.stroke();
   ctx.fillStyle="#ffcf78";ctx.fillRect(-4,-13,3,2);ctx.fillRect(3,-13,3,2);
   poly([[-12,0],[-21,8],[-15,10],[-7,5]],boss?"#67467e":"#8a6941");poly([[12,0],[21,8],[15,10],[7,5]],boss?"#67467e":"#8a6941");
   if(boss){poly([[-8,-17],[-13,-29],[-2,-21]],"#c08be0");poly([[8,-17],[13,-29],[2,-21]],"#c08be0")}
   ctx.restore();
  }else if(!threeDMode)drawWarrior(x,y,u.kind==="ally"?.82:.9,u.kind==="ally"?"ally":"enemy",u.kind==="ally"?"tank":"assassin",0,elapsed+u.x*.006,true);
  ctx.fillStyle="#171b20";ctx.fillRect(x-u.radius-2,y-u.radius-13,u.radius*2+4,4);ctx.fillStyle="#82d49a";ctx.fillRect(x-u.radius-1,y-u.radius-12,(u.radius*2+2)*Math.max(0,u.hp/u.max),2);
 }
 function frame(now:number){if(!alive)return;const dt=Math.min((now-last)/1000||0,.04);last=now;elapsed+=dt;attackCd=Math.max(0,attackCd-dt);attackAnim=Math.max(0,attackAnim-dt);if(Math.hypot(input.x,input.y)>.08)playerFacing=Math.atan2(input.y,input.x)+Math.PI/2;cooldown.forEach((v,i)=>cooldown[i]=Math.max(0,v-dt));player.x=Math.max(40,Math.min(world.w-40,player.x+input.x*player.speed*dt));player.y=Math.max(40,Math.min(world.h-40,player.y+input.y*player.speed*dt));
 waveTimer+=dt;if(waveTimer>=14){waveTimer=0;spawnWave();say("Нова хвиля міньйонів вирушила на лінії!")}
 for(const u of [...mobs,...enemies,...allies,...minions]){if(u.hp<=0){if(u.respawn>0){u.respawn-=dt;if(u.respawn<=0){u.hp=u.max;u.cool=0}}continue}if(u.minion){const foes=u.kind==="ally"?[...minions.filter(v=>v.kind==="enemy"&&v.hp>0),...enemies.filter(v=>v.hp>0)]:[...minions.filter(v=>v.kind==="ally"&&v.hp>0),...allies.filter(v=>v.hp>0)];const target=foes.sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];const enemyTowers=towers.filter(t=>t.team!==(u.kind==="ally"?"ally":"enemy")&&t.hp>0);const core= u.kind==="ally"?cores.enemy:cores.ally;if(target&&Math.hypot(target.x-u.x,target.y-u.y)<70){u.cool-=dt;if(u.cool<=0){u.cool=1.1;target.hp-=u.attack;if(target.hp<=0&&target.minion){target.respawn=0}}}else{const enemyTower=enemyTowers.sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];const d=target?Math.hypot(target.x-u.x,target.y-u.y):enemyTower?Math.hypot(enemyTower.x-u.x,enemyTower.y-u.y):Math.hypot(core.x-u.x,core.y-u.y);const tx=target?target.x:enemyTower?enemyTower.x:core.x,ty=target?target.y:enemyTower?enemyTower.y:core.y;if(!target&&enemyTower&&d<46){u.cool-=dt;if(u.cool<=0){u.cool=1;enemyTower.hp=Math.max(0,enemyTower.hp-u.attack)}}else if(!target&&!enemyTower&&d<58){u.cool-=dt;if(u.cool<=0){u.cool=1;core.hp=Math.max(0,core.hp-u.attack*1.5)}}else{u.x+=(tx-u.x)/Math.max(d,1)*34*dt;u.y+=(ty-u.y)/Math.max(d,1)*34*dt}}continue}
 if(u.kind==="mob"&&u.radius>25){const d=Math.hypot(player.x-u.x,player.y-u.y);if(d<230){u.x+=(player.x-u.x)/Math.max(d,1)*24*dt;u.y+=(player.y-u.y)/Math.max(d,1)*24*dt;if(d<58){u.cool-=dt;if(u.cool<=0){u.cool=1.35;hp=Math.max(0,hp-u.attack);updateHud();say("ЛІСОВИЙ БОС завдав "+u.attack+" шкоди!")}}}}
 if(u.kind==="enemy"){const allyTarget=allies.filter(a=>a.hp>0).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];const target=allyTarget&&Math.hypot(allyTarget.x-u.x,allyTarget.y-u.y)<Math.hypot(player.x-u.x,player.y-u.y)?allyTarget:({x:player.x,y:player.y,hp} as Unit);const d=Math.hypot(target.x-u.x,target.y-u.y);if(d<280){u.x+=(target.x-u.x)/Math.max(d,1)*45*dt;u.y+=(target.y-u.y)/Math.max(d,1)*45*dt;if(d<42){u.cool-=dt;if(u.cool<=0){u.cool=1.2;target.hp=Math.max(0,target.hp-u.attack);if(target===allyTarget){if(target.hp<=0)target.respawn=6}else{hp=target.hp;updateHud();say("Ворог атакує!");if(hp<=0){say("ГЕРОЯ ПЕРЕМОЖЕНО · ПОВЕРНЕННЯ ЧЕРЕЗ 5 СЕК.");input={x:0,y:0};setTimeout(()=>{if(!alive)return;hp=hero.hp;player.x=1200;player.y=900;updateHud();say("Ти повернувся на поле бою!")},5000)}}}}}}else if(u.kind==="ally"){const target=enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];if(target){const d=Math.hypot(target.x-u.x,target.y-u.y);if(d>58){u.x+=(target.x-u.x)/Math.max(d,1)*58*dt;u.y+=(target.y-u.y)/Math.max(d,1)*58*dt}else{u.cool-=dt;if(u.cool<=0){u.cool=1.05;damage(target,u.attack)}}}else{const d=Math.hypot(player.x-u.x,player.y-u.y);if(d>105){u.x+=(player.x-u.x)/Math.max(d,1)*65*dt;u.y+=(player.y-u.y)/Math.max(d,1)*65*dt}}}}
 for(const t of towers){if(t.hp<=0)continue;t.cool-=dt;if(t.cool>0)continue;const foes=t.team==="ally"?[...minions.filter(u=>u.kind==="enemy"&&u.hp>0),...enemies.filter(u=>u.hp>0)]:[...minions.filter(u=>u.kind==="ally"&&u.hp>0),...allies.filter(u=>u.hp>0)];const heroInRange=t.team==="enemy"&&Math.hypot(player.x-t.x,player.y-t.y)<175;const target=foes.map(u=>({u,d:Math.hypot(u.x-t.x,u.y-t.y)})).filter(v=>v.d<175).sort((a,b)=>a.d-b.d)[0];if(target||heroInRange){t.cool=1.15;if(target){target.u.hp=Math.max(0,target.u.hp-48);if(target.u.hp===0&&target.u.minion)target.u.respawn=0}else{hp=Math.max(0,hp-32);updateHud();say("Ворожа вежа обстрілює тебе!")}}}
 if(cores.ally.hp<=0){ended=true;say("ПОРАЗКА! Твоє ядро знищено.")}if(cores.enemy.hp<=0){ended=true;say("ПЕРЕМОГА! Вороже ядро знищено.")}if(ended){ctx.clearRect(0,0,width,height);ctx.fillStyle="#101a1b";ctx.fillRect(0,0,width,height);ctx.fillStyle="#e8d6a9";ctx.font="bold 24px Georgia";ctx.textAlign="center";ctx.fillText(cores.enemy.hp<=0?"ПЕРЕМОГА":"ПОРАЗКА",width/2,height/2);return}
 const camX=Math.max(0,Math.min(world.w-width,player.x-width/2)),camY=Math.max(0,Math.min(world.h-height,player.y-height/2));
 ctx.clearRect(0,0,width,height);ctx.fillStyle="#263d32";ctx.fillRect(0,0,width,height);
 for(let x=Math.floor(camX/64)*64;x<camX+width+64;x+=64)for(let y=Math.floor(camY/64)*64;y<camY+height+64;y+=64){ctx.fillStyle=((x/64+y/64)%2===0)?"#ffffff06":"#00000006";ctx.fillRect(x-camX,y-camY,64,64)}
 // Three lanes and river
 ctx.lineCap="round";ctx.strokeStyle="#b9ad8560";ctx.lineWidth=22;ctx.beginPath();ctx.moveTo(-100-camX,world.h-100-camY);ctx.lineTo(world.w/2-camX,world.h/2-camY);ctx.lineTo(world.w+100-camX,100-camY);ctx.stroke();
 ctx.strokeStyle="#4c8290";ctx.lineWidth=30;ctx.beginPath();ctx.moveTo(200-camX,world.h-100-camY);ctx.quadraticCurveTo(world.w/2-camX,world.h/2+260-camY,world.w-150-camX,120-camY);ctx.stroke();
 // Forest groves
 for(const [gx,gy] of [[450,350],[600,1250],[1750,400],[1850,1350],[1100,250],[1200,1550]]){ctx.fillStyle="#1a3028";ctx.beginPath();ctx.arc(gx-camX,gy-camY,100,0,Math.PI*2);ctx.fill();for(let k=0;k<7;k++){const a=k*Math.PI*2/7;ctx.fillStyle="#31533b";ctx.beginPath();ctx.arc(gx-camX+Math.cos(a)*62,gy-camY+Math.sin(a)*62,24,0,Math.PI*2);ctx.fill()}}
 for(const [tx,ty,color] of [[150,1650,"#76d4e9"],[2250,150,"#ec8c82"]] as const){ctx.fillStyle=color;ctx.beginPath();ctx.arc(tx-camX,ty-camY,27,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle="#17232c";ctx.font="bold 18px sans-serif";ctx.textAlign="center";ctx.fillText("◆",tx-camX,ty-camY+6)}
 mobs.forEach(u=>drawUnit(u,camX,camY));allies.forEach(u=>drawUnit(u,camX,camY));enemies.forEach(u=>drawUnit(u,camX,camY));minions.forEach(u=>{if(u.hp>0)drawUnit(u,camX,camY)});
 for(const team of ["ally","enemy"] as const){const c=cores[team],x=c.x-camX,y=c.y-camY;if(x>-70&&y>-70&&x<width+70&&y<height+70){ctx.fillStyle=team==="ally"?"#397b9b":"#9b4b4b";ctx.beginPath();ctx.arc(x,y,29,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#f0d49b";ctx.lineWidth=3;ctx.stroke();ctx.fillStyle="#111";ctx.fillRect(x-28,y-38,56,5);ctx.fillStyle="#82d49a";ctx.fillRect(x-28,y-38,56*c.hp/c.max,5);ctx.fillStyle="#fff";ctx.font="9px sans-serif";ctx.fillText("ЯДРО",x,y+4)}}
 towers.forEach(t=>{const x=t.x-camX,y=t.y-camY;if(x>-80&&y>-80&&x<width+80&&y<height+80){ctx.fillStyle=t.team==="ally"?"#397b9b":"#9b4b4b";ctx.beginPath();ctx.moveTo(x,y-24);ctx.lineTo(x+20,y+18);ctx.lineTo(x-20,y+18);ctx.closePath();ctx.fill();ctx.strokeStyle="#e7d3a9";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle="#332c28";ctx.fillRect(x-23,y-31,46,4);ctx.fillStyle="#83cf8d";ctx.fillRect(x-23,y-31,46*t.hp/t.max,4)}});
 // player marker and soft range ring
 ctx.beginPath();ctx.arc(player.x-camX,player.y-camY,hero.damage>85?55:46,0,Math.PI*2);ctx.strokeStyle="#d8c18a30";ctx.lineWidth=1;ctx.stroke();
 const heroVariant=hero.name==="AURELION"?"tank":hero.name==="NYX"?"assassin":"mage";if(!threeDMode)drawWarrior(player.x-camX,player.y-camY,1.28,"ally",heroVariant,playerFacing,elapsed,Math.hypot(input.x,input.y)>.08,attackAnim>0?attackAnim/.28:0);ctx.fillStyle="#f4e7c9";ctx.font="bold 9px sans-serif";ctx.textAlign="center";ctx.fillText(hero.name,player.x-camX,player.y-camY+30);
 const modelUnits:ModelUnit[]=[];const addModel=(id:string,u:{x:number;y:number;kind?:string;radius?:number},team:"ally"|"enemy"|"mob",variant:"tank"|"assassin"|"mage"|"soldier")=>{if(u.x<camX-180||u.y<camY-180||u.x>camX+width+180||u.y>camY+height+180)return;const old=modelPrev.get(id);const dx=old?u.x-old.x:0,dy=old?u.y-old.y:0;modelPrev.set(id,{x:u.x,y:u.y});modelUnits.push({id,x:u.x,y:u.y,team,kind:u.kind==="mob"?(u.radius&&u.radius>25?"boss":"monster"):id.startsWith("minion-")?"minion":"hero",variant,moving:Math.hypot(dx,dy)>0.08||id==="player"&&Math.hypot(input.x,input.y)>.08,facing:id==="player"?playerFacing:Math.atan2(dy,dx)});};
 addModel("player",player,"ally",heroVariant);mobs.filter(u=>u.hp>0).forEach((u,i)=>addModel("mob-"+i,u,"mob","soldier"));allies.filter(u=>u.hp>0).forEach((u,i)=>addModel("ally-"+i,u,"ally","tank"));enemies.filter(u=>u.hp>0).forEach((u,i)=>addModel("enemy-"+i,u,"enemy","assassin"));minions.filter(u=>u.hp>0).forEach((u,i)=>addModel("minion-"+i,u,u.kind==="ally"?"ally":"enemy","soldier"));threeD.update(modelUnits,player.x,player.y,dt);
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
 stop=()=>{alive=false;skillTimers.forEach(t=>clearTimeout(t));threeD.dispose();ro.disconnect();canvas.removeEventListener("pointerdown",pointerDown);canvas.removeEventListener("pointermove",pointerMove);canvas.removeEventListener("pointerup",pointerUp);canvas.removeEventListener("pointercancel",pointerUp)};
}
