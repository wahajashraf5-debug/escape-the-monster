import * as THREE from 'three';
import './style.css';

type Mode = 'menu'|'running'|'paused'|'over';
const $ = (id:string) => document.getElementById(id)!;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8cc8a4);
scene.fog = new THREE.Fog(0x8cc8a4, 18, 65);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 120);
camera.position.set(0,5.2,9.5);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('app').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9fff0,0x31533d,2.0));
const sun = new THREE.DirectionalLight(0xfff1ce,2.5);
sun.position.set(-5,12,7); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mat=(color:number,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x315f42), trunkMat=mat(0x533c29), leafMat=mat(0x1e6545), stoneMat=mat(0x65796b), goldMat=new THREE.MeshStandardMaterial({color:0xffcf42,metalness:.55,roughness:.25});
const ground=new THREE.Mesh(new THREE.BoxGeometry(10,.4,100),groundMat);ground.position.set(0,-.35,-35);ground.receiveShadow=true;scene.add(ground);
const lanes=[-2.15,0,2.15];
const laneMarks:THREE.Mesh[]=[];
for(let x of [-1.08,1.08]){const m=new THREE.Mesh(new THREE.BoxGeometry(.045,.02,100),mat(0x8dbb83));m.position.set(x,-.13,-35);scene.add(m)}
// Jungle scenery
const scenery:THREE.Group[]=[];
function makeTree(x:number,z:number){
 const g=new THREE.Group();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,2.8,7),trunkMat);trunk.position.y=1.2;trunk.castShadow=true;g.add(trunk);
 for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05-i*.13,1),leafMat);crown.position.set((i-1)*.48,2.65+(i%2)*.45,0);crown.castShadow=true;g.add(crown)}
 g.position.set(x,0,z);scene.add(g);scenery.push(g);
}
for(let z=-62;z<12;z+=5.5){makeTree(-6.2-(Math.random()*.8),z);makeTree(6.2+(Math.random()*.8),z-2)}
// distant hills
for(let i=0;i<9;i++){const h=new THREE.Mesh(new THREE.ConeGeometry(5+Math.random()*3,8+Math.random()*7,7),mat(i%2?0x5c9b73:0x477f62));h.position.set((i-4)*9,1,-45-Math.random()*12);scene.add(h)}

function makeRunner(){
 const g=new THREE.Group();
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.72,4,8),mat(0x22a9a0));body.position.y=1.12;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),mat(0xffc99f));head.position.y=1.88;head.castShadow=true;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.35,12,8,0,Math.PI*2,0,Math.PI*.55),mat(0x30251f));hair.position.y=2.02;g.add(hair);
 const eyeMat=mat(0x17251e);
 for(const x of [-.13,.13]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),eyeMat);eye.position.set(x,1.91,.3);g.add(eye)}
 for(const x of [-.2,.2]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.17,.62,.2),mat(0x263b65));leg.position.set(x,.37,0);leg.castShadow=true;g.add(leg)}
 g.position.set(0,0,2.2);scene.add(g);return g;
}
const player=makeRunner();
function makeMonster(){
 const g=new THREE.Group();const skin=mat(0x493d70),dark=mat(0x211d39),eye= new THREE.MeshStandardMaterial({color:0xff423d,emissive:0x9d0808,emissiveIntensity:1.5});
 const torso=new THREE.Mesh(new CapsuleGeometryCompat(.85,1.1),skin);torso.position.y=1.8;torso.castShadow=true;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.72,16,12),skin);head.position.y=3.05;head.castShadow=true;g.add(head);
 for(const x of [-.3,.3]){const e=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),eye);e.position.set(x,3.12,.62);g.add(e)}
 const mouth=new THREE.Mesh(new THREE.BoxGeometry(.5,.12,.1),dark);mouth.position.set(0,2.75,.65);g.add(mouth);
 for(const x of [-.95,.95]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.95,3,7),skin);arm.position.set(x,1.9,.05);arm.rotation.z=x<0?-.35:.35;g.add(arm)}
 g.position.set(0,0,-5);scene.add(g);return g;
}
function CapsuleGeometryCompat(r:number,len:number){return new THREE.CapsuleGeometry(r,len,4,8)}
const monster=makeMonster();

type Thing={mesh:THREE.Mesh,z:number,lane:number,kind:'obstacle'|'coin'};
let things:Thing[]=[];
function spawnThing(){
 const lane=Math.floor(Math.random()*3), z=-52;
 const coin=Math.random()<.43;
 let mesh:THREE.Mesh;
 if(coin){mesh=new THREE.Mesh(new THREE.TorusGeometry(.34,.11,8,16),goldMat);mesh.position.y=1.05;mesh.rotation.y=Math.PI/2}
 else{
  const type=Math.random();
  mesh= type<.5 ? new THREE.Mesh(new THREE.BoxGeometry(.95,1.25,.8),stoneMat) : new THREE.Mesh(new THREE.ConeGeometry(.58,1.4,5),mat(0x9a573a));
  mesh.position.y=.58;
 }
 mesh.position.x=lanes[lane];mesh.position.z=z;mesh.castShadow=true;scene.add(mesh);things.push({mesh,z,lane,kind:coin?'coin':'obstacle'});
}
let mode:Mode='menu',lane=1,distance=0,coins=0,best=Number(localStorage.getItem('etm-best')||0),speed=13,spawnTimer=0,runTime=0,slideTimer=0,jumpVelocity=0,playerY=0,monsterGap=8;
let last=0;
const keys=new Set<string>();
function updateHUD(){ $('distance').textContent=Math.floor(distance)+' m';$('coins').textContent=String(coins); }
function clearThings(){for(const t of things)scene.remove(t.mesh);things=[]}
function start(){
 clearThings();mode='running';lane=1;distance=0;coins=0;speed=13;spawnTimer=.7;runTime=0;monsterGap=8;player.position.x=0;player.position.y=0;player.scale.y=1;monster.position.z=-5;
 $('menu').classList.add('hidden');$('gameover').classList.add('hidden');$('pause').classList.add('hidden');$('hud').classList.remove('hidden');$('toast').textContent='Swipe to move · Collect coins · Avoid obstacles';updateHUD();
}
function finish(){
 mode='over';best=Math.max(best,Math.floor(distance));localStorage.setItem('etm-best',String(best));
 $('finalDistance').textContent=Math.floor(distance)+' m';$('finalCoins').textContent=String(coins);$('best').textContent=best+' m';$('bank').textContent=String(Number(localStorage.getItem('etm-bank')||0));
 $('hud').classList.add('hidden');$('gameover').classList.remove('hidden');
}
function move(d:number){if(mode!=='running')return;lane=Math.max(0,Math.min(2,lane+d))}
function jump(){if(mode==='running'&&playerY<=.02){jumpVelocity=8.4}}
function slide(){if(mode==='running'){slideTimer=.62}}
function action(key:string){if(key==='ArrowLeft'||key==='a')move(-1);if(key==='ArrowRight'||key==='d')move(1);if(key==='ArrowUp'||key==='w'||key===' ')jump();if(key==='ArrowDown'||key==='s')slide()}
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();if(!keys.has(e.key)){keys.add(e.key);action(e.key)}});
window.addEventListener('keyup',e=>keys.delete(e.key));
let sx=0,sy=0;
renderer.domElement.addEventListener('touchstart',e=>{const t=e.changedTouches[0];sx=t.clientX;sy=t.clientY},{passive:true});
renderer.domElement.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1);else if(dy<0)jump();else slide()},{passive:true});
let mouseDown=false,mx=0,my=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){mouseDown=true;mx=e.clientX;my=e.clientY}});
renderer.domElement.addEventListener('pointerup',e=>{if(!mouseDown)return;mouseDown=false;let dx=e.clientX-mx,dy=e.clientY-my;if(Math.max(Math.abs(dx),Math.abs(dy))>30){if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1);else if(dy<0)jump();else slide()}});

$('playBtn').onclick=start;$('retryBtn').onclick=start;
$('pauseBtn').onclick=()=>{if(mode==='running'){mode='paused';$('pause').classList.remove('hidden')}};
$('resumeBtn').onclick=()=>{mode='running';$('pause').classList.add('hidden')};
function toMenu(){mode='menu';$('pause').classList.add('hidden');$('gameover').classList.add('hidden');$('hud').classList.add('hidden');$('menu').classList.remove('hidden');$('best').textContent=best+' m';$('bank').textContent=String(Number(localStorage.getItem('etm-bank')||0))}
$('menuBtn').onclick=toMenu;$('quitBtn').onclick=toMenu;

function animate(now:number){
 requestAnimationFrame(animate);const dt=Math.min((now-last)/1000||0,.04);last=now;
 if(mode==='running'){
  runTime+=dt;distance+=speed*dt*.72;speed=Math.min(25,13+distance*.012);spawnTimer-=dt;
  if(spawnTimer<=0){spawnThing();spawnTimer=Math.max(.48,1.12-(speed-13)*.035)}
  player.position.x=THREE.MathUtils.damp(player.position.x,lanes[lane],12,dt);
  jumpVelocity-=19*dt;playerY=Math.max(0,playerY+jumpVelocity*dt);if(playerY===0)jumpVelocity=0;
  slideTimer=Math.max(0,slideTimer-dt);player.position.y=playerY;
  player.scale.y=slideTimer>0?.58:1;player.rotation.z=THREE.MathUtils.damp(player.rotation.z,(lanes[lane]-player.position.x)*-.08,8,dt);
  // Simple alternating run motion
  player.rotation.x=Math.sin(runTime*speed*.65)*.045;
  monster.position.z=THREE.MathUtils.damp(monster.position.z,-5+Math.min(3,runTime*.08),1.5,dt);
  monster.position.x=THREE.MathUtils.damp(monster.position.x,player.position.x*.65,3,dt);
  monster.rotation.z=Math.sin(runTime*5)*.035;
  for(let i=things.length-1;i>=0;i--){
   const t=things[i];t.z+=speed*dt;t.mesh.position.z=t.z;
   if(t.kind==='coin')t.mesh.rotation.z+=dt*3;
   if(t.z>1.9&&t.z<3.1&&t.lane===lane){
    if(t.kind==='coin'){coins++;localStorage.setItem('etm-bank',String(Number(localStorage.getItem('etm-bank')||0)+1));scene.remove(t.mesh);things.splice(i,1);continue}
    if(playerY<.75&&slideTimer<=0){finish();break}
   }
   if(t.z>8){scene.remove(t.mesh);things.splice(i,1)}
  }
  scenery.forEach(g=>{g.position.z+=speed*dt;if(g.position.z>12)g.position.z=-65-Math.random()*10});
  if(monster.position.z>1.1)finish();
  updateHUD();
 } else if(mode==='menu'){
  player.position.x=Math.sin(now*.0006)*.4;player.position.y=Math.abs(Math.sin(now*.002))*.06;monster.rotation.y=Math.sin(now*.0005)*.12;
 }
 camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*.18,3,dt);
 camera.lookAt(0,1.2,-7);
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
$('best').textContent=best+' m';$('bank').textContent=String(Number(localStorage.getItem('etm-bank')||0));
$('loading').classList.add('hidden');
