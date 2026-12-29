import * as THREE from "three";
export type ModelUnit={id:string;x:number;y:number;team:"ally"|"enemy"|"mob";kind:"hero"|"minion"|"monster"|"boss";variant:"tank"|"assassin"|"mage"|"soldier";moving:boolean;facing:number;attacking?:boolean};
type Actor={root:THREE.Group,leftLeg:THREE.Group,rightLeg:THREE.Group,leftArm:THREE.Group,rightArm:THREE.Group,phase:number,kind:ModelUnit["kind"],attack:number};
const materials=new Map<string,THREE.MeshStandardMaterial>();
const geometries=new Map<string,THREE.BufferGeometry>();
const material=(c:number,m=.25,r=.55)=>{const k=c+":"+m+":"+r;let v=materials.get(k);if(!v){v=new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});materials.set(k,v)}return v};
function geo<T extends THREE.BufferGeometry>(key:string,make:()=>T):T{let v=geometries.get(key);if(!v){v=make();geometries.set(key,v)}return v as T}
const box=(w:number,h:number,d:number)=>geo("b:"+w+":"+h+":"+d,()=>new THREE.BoxGeometry(w,h,d));
const sphere=(r:number)=>geo("s:"+r,()=>new THREE.SphereGeometry(r,10,8));
const capsule=()=>geo("capsule",()=>new THREE.CapsuleGeometry(.27,.5,3,7));
const cone=(r:number,h:number,n:number)=>geo("c:"+r+":"+h+":"+n,()=>new THREE.ConeGeometry(r,h,n));
const cylinder=(a:number,b:number,h:number,n:number)=>geo("cy:"+a+":"+b+":"+h+":"+n,()=>new THREE.CylinderGeometry(a,b,h,n));
const torus=(r:number,t:number)=>geo("t:"+r+":"+t,()=>new THREE.TorusGeometry(r,t,5,18));
const dodeca=(r:number,d:number)=>geo("d:"+r+":"+d,()=>new THREE.DodecahedronGeometry(r,d));
function part(g:THREE.Group,w:number,h:number,d:number,m:THREE.Material,x:number,y:number,z:number){const o=new THREE.Mesh(box(w,h,d),m);o.position.set(x,y,z);g.add(o);return o}
function ball(g:THREE.Group,r:number,m:THREE.Material,x:number,y:number,z:number){const o=new THREE.Mesh(sphere(r),m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o}
function warrior(u:ModelUnit):Actor{
 const g=new THREE.Group(),blue=u.team==="ally",armor=material(blue?0x397fa5:0x963f49,.75,.3),bright=material(blue?0x9ce4f0:0xffb09a,.65,.28),dark=material(u.variant==="assassin"?0x272238:0x202a35),gold=material(0xd7ad65,.8,.25);
 const torso=new THREE.Group();torso.position.y=1.12;g.add(torso);const body=new THREE.Mesh(capsule(),armor);torso.add(body);part(torso,.35,.13,.34,bright,0,0,.19);
 const head=new THREE.Group();head.position.y=1.82;g.add(head);ball(head,.22,material(0xc89a76),0,0,0);ball(head,.24,armor,0,.07,0);part(head,.28,.07,.06,bright,0,.02,.19);
 const ll=new THREE.Group(),rl=new THREE.Group();ll.position.set(-.15,.76,0);rl.position.set(.15,.76,0);g.add(ll,rl);
 for(const l of [ll,rl]){part(l,.15,.55,.17,dark,0,-.24,0);part(l,.19,.13,.29,gold,0,-.52,.06)}
 const la=new THREE.Group(),ra=new THREE.Group();la.position.set(-.34,1.4,0);ra.position.set(.34,1.4,0);g.add(la,ra);
 for(const a of [la,ra]){part(a,.14,.45,.16,armor,0,-.19,0);ball(a,.1,bright,0,-.41,.02)}
 part(ra,.045,.8,.06,gold,0,-.15,.12);part(ra,.2,.07,.08,bright,0,-.55,.12);
 if(u.variant==="tank"){const shield=new THREE.Mesh(cylinder(.27,.33,.12,6),gold);shield.position.set(-.5,1.12,.12);shield.rotation.x=Math.PI/2;g.add(shield);const crest=new THREE.Mesh(cone(.12,.4,5),gold);crest.position.y=2.2;g.add(crest)}
 if(u.variant==="mage"){const robe=new THREE.Mesh(cone(.46,.8,7),material(0x51417b));robe.position.y=.76;g.add(robe);ball(g,.12,material(0x83eaff,.7,.18),.48,2,.1);part(g,.035,.85,.035,gold,.48,1.5,.08)}
 if(u.variant==="assassin"){const hood=new THREE.Mesh(cone(.31,.52,5),dark);hood.position.y=2.04;g.add(hood);part(g,.035,.48,.04,bright,-.48,1.2,.1)}
 const cape=new THREE.Mesh(cone(.46,.86,6),dark);cape.position.set(0,.9,-.25);cape.rotation.x=-.2;g.add(cape);
 const ring=new THREE.Mesh(torus(.4,.022),material(blue?0x5dd8f4:0xff6e62));ring.rotation.x=Math.PI/2;ring.position.y=.025;g.add(ring);
 return{root:g,leftLeg:ll,rightLeg:rl,leftArm:la,rightArm:ra,phase:(u.x*7+u.y*3)%6,kind:u.kind,attack:0};
}
function monster(u:ModelUnit):Actor{
 const g=new THREE.Group(),boss=u.kind==="boss",hide=material(boss?0x75448f:0x79603b,.2,.82),bone=material(boss?0xd5a0f2:0xc7a16b),eye=material(0xffc96b);
 const body=new THREE.Mesh(dodeca(boss?.68:.4,1),hide);body.scale.set(1,.72,1.15);body.position.y=.62;g.add(body);ball(g,boss?.34:.22,hide,0,1.05,.26);
 for(const s of [-1,1]){const horn=new THREE.Mesh(cone(boss?.13:.08,boss?.52:.3,5),bone);horn.position.set(s*.21,1.43,.2);horn.rotation.z=s*.35;g.add(horn);ball(g,.05,eye,s*.12,1.1,.46);part(g,.12,.12,.38,bone,s*.43,.32,.32)}
 const ll=new THREE.Group(),rl=new THREE.Group();ll.position.set(-.2,.38,-.15);rl.position.set(.2,.38,-.15);g.add(ll,rl);for(const l of [ll,rl])part(l,.16,.48,.18,hide,0,-.18,0);
 return{root:g,leftLeg:ll,rightLeg:rl,leftArm:g,rightArm:g,phase:(u.x+u.y)%6,kind:u.kind,attack:0};
}
export function createArena3D(container:HTMLElement){
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-200,200,200,-200,.1,3000),renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:"high-performance",precision:"mediump"});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.domElement.className="arena-3d";container.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xd9efff,0x34402e,2));const sun=new THREE.DirectionalLight(0xffe0b3,2.2);sun.position.set(-250,650,350);scene.add(sun);
 const actors=new Map<string,Actor>();let w=1,h=1,renderAccumulator=0;
 function resize(){const r=container.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);renderer.setSize(w,h,false);camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix()}
 const ro=new ResizeObserver(resize);ro.observe(container);resize();
 function update(units:ModelUnit[],cx:number,cy:number,dt:number){const live=new Set(units.map(u=>u.id));for(const [id,a] of actors)if(!live.has(id)){scene.remove(a.root);actors.delete(id)}
  for(const u of units){let a=actors.get(u.id);if(!a){a=u.kind==="monster"||u.kind==="boss"?monster(u):warrior(u);actors.set(u.id,a);scene.add(a.root)}
   a.root.position.set(u.x,0,u.y);a.root.rotation.y=-u.facing;a.root.scale.setScalar(14*(u.kind==="hero"?1.1:u.kind==="boss"?1.6:u.kind==="monster"?.82:u.kind==="minion"?.62:.9));
   a.phase+=dt*(u.moving?10:1.7);if(u.attacking)a.attack=.28;else a.attack=Math.max(0,a.attack-dt);const swing=u.moving?Math.sin(a.phase)*.52:Math.sin(a.phase)*.025;a.leftLeg.rotation.x=swing;a.rightLeg.rotation.x=-swing;if(a.kind!=="monster"&&a.kind!=="boss"){a.leftArm.rotation.x=-swing*.6;a.rightArm.rotation.x=swing*.6-(a.attack>0?Math.sin((1-a.attack/.28)*Math.PI)*1.65:0)}
   a.root.position.y=Math.abs(Math.sin(a.phase*2))*(u.moving?.04:.008);
  }
  camera.position.set(cx,1300,cy+750);camera.up.set(0,1,0);camera.lookAt(cx,0,cy);renderAccumulator+=dt;if(renderAccumulator>=1/30){renderAccumulator%=1/30;renderer.render(scene,camera)}
 }
 function dispose(){ro.disconnect();renderer.dispose();for(const a of actors.values())scene.remove(a.root);actors.clear();renderer.domElement.remove()}
 return{update,dispose,element:renderer.domElement};
}