import * as T from 'three';
import {presets} from './presets.js';
import {effects} from './effects.js';
import {clearing,lights} from './world.js';
import {actor} from './cast.js';
import {villains,dress} from './roster.js';
import {Fight,initial,arrange,limit,place} from './sim.js';
import {clamp,group,TAU} from './shapes.js';
const $=id=>document.getElementById(id),canvas=$('game');
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
if(!gl){
  $('loading').textContent='This game needs WebGL 2. Turn on graphics acceleration or open it in another browser.';
  throw Error('WebGL 2 is required');
}
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
renderer.localClippingEnabled=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
renderer.setSize(190,190,false);
const portraits=new T.Scene();lights(portraits);
for(const [type,y,size,angle] of [['cole',2.064,1.37,.29],['goblin',1.385,1.722,-.19],['tree',1.944,2.52,.19]]){
  const a=actor(type),cam=new T.OrthographicCamera(-size/2,size/2,size/2,-size/2,.1,12);
  a.root.rotation.y=angle;portraits.add(a.root);cam.position.set(0,y+.7,6);cam.lookAt(0,y,0);
  renderer.render(portraits,cam);
  const src=canvas.toDataURL();
  document.querySelectorAll('[data-unit='+type+']').forEach(el=>el.src=src);
  portraits.remove(a.root);
}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.12,100),ambience=clearing(scene);
const layout=initial(),people=group(scene),rings=group(scene),models=[],pointer=new T.Vector2(),ray=new T.Raycaster();
let fight,mode='edit',paused=false,speed=1,t=0,yaw=0,pitch=.24,zoom=1,shake=0,drag=null,enabled=true,ac,chosen=-1;
let costumes=false;
const particles=effects(scene,$('fx'),project);
const outfits={tree:[],goblin:[]};
villains.forEach((entry,i)=>outfits[entry[1]].push(i));
let last=performance.now(),remainder=0;
function sound(f,g,d=.13,vol=.055,kind='sine',delay=0){
  if(!ac||!enabled)return;
  const osc=ac.createOscillator(),gain=ac.createGain(),time=ac.currentTime+delay;
  osc.type=kind;osc.frequency.setValueAtTime(f,time);osc.frequency.exponentialRampToValueAtTime(g,time+d);
  gain.gain.setValueAtTime(vol,time);gain.gain.exponentialRampToValueAtTime(.0001,time+d);
  osc.connect(gain).connect(ac.destination);osc.start(time);osc.stop(time+d);
}
function enableContext(){if(!ac&&window.AudioContext)ac=new AudioContext();ac?.resume()}
addEventListener('pointerdown',enableContext,{passive:true});
addEventListener('keydown',enableContext,{once:true});
function view(){
  const dist=14.2/zoom;
  camera.position.set(Math.sin(yaw)*dist*Math.cos(pitch),1.12+Math.sin(pitch)*dist,Math.cos(yaw)*dist*Math.cos(pitch));
  camera.lookAt(0,1.12,0);scene.userData.cut.normal.set(-Math.sin(yaw),0,-Math.cos(yaw));camera.position.x+=(Math.random()-.5)*shake;
  camera.position.y+=(Math.random()-.5)*shake;camera.updateMatrixWorld();
}
function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,1920/w));renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.fov=360/Math.PI*Math.atan(Math.tan(35*Math.PI/360)*Math.max(1,1.57/camera.aspect));
  camera.updateProjectionMatrix();view();
}
resize();addEventListener('resize',resize);
const ringGeo=new T.RingGeometry(.925,1,48),heroRing=new T.MeshBasicMaterial({color:0x158dff}),foeRing=new T.MeshBasicMaterial({color:0xff513a});
function sync(){
  $('left').textContent=fight.remaining;
  for(const type of ['tree','goblin']){
    const n=layout.filter(u=>u.type===type).length;
    $(type).querySelector('output').textContent=n;
    const [minus,plus]=$(type).querySelectorAll('button');
    minus.disabled=!n;plus.disabled=layout.length>limit;
  }
  $('fight').disabled=layout.length===1;
}
function reset(){
  mode='edit';fight=new Fight(layout,onEvent,chosen);paused=false;speed=1;shake=0;remainder=0;
  people.clear();rings.clear();models.length=0;drag=null;
  for(const u of fight.units){
    const a=actor(u.type);models.push(a);people.add(a.root);
    if(costumes&&u.i){
      const ids=outfits[u.type];
      dress(a,ids[(u.i-1)%ids.length]);
    }
    a.root.userData.index=u.i;
    const r=new T.Mesh(ringGeo,u.i?foeRing:heroRing);
    r.rotation.x=-Math.PI/2;r.scale.setScalar(u.i?u.rad*1.32:1.016);rings.add(r);a.ring=r;
  }
  rings.visible=true;
  $('setup').hidden=false;$('controls').hidden=$('victory').hidden=true;
  particles.clear();$('speed').textContent='1×';
  $('pause').querySelector('use').setAttribute('href','#pauseIcon');
  $('notice').hidden=true;
  $('rule').hidden=chosen<0;
  $('rule').textContent=presets[chosen]?.[1]??'';
  $('presets').classList.toggle('active',chosen>=0||costumes);
  sync();
}
function start(){
  if(layout.length<2)return;
  reset();mode='battle';rings.visible=false;$('setup').hidden=true;$('controls').hidden=false;
  sound(244,485,.21,.13,'triangle');sound(399,730,.2,.134,'triangle',.145);
}
function victory(){
  mode='won';speed=1;
  $('rule').hidden=true;
  particles.event('win',fight.cole,fight);$('controls').hidden=true;$('victory').hidden=false;
  $('stats').textContent=fight.kos+' KOs   •   '+fight.finish.toFixed(2)+'s   •   '+fight.best+'× combo';
  [392,523,659,784,1046].forEach((n,i)=>sound(n,n,.47,.091,'triangle',i*.085));
}
function onEvent(event,u){
  particles.event(event,u,fight);
  if(event==='guard')sound(750,176,.22,.14,'triangle');
  if(event==='poof')sound(299,72,.14,.018);
  if(event==='beat')sound(109,41,.28,.17);
  if(event==='hit'){shake=.18;sync();sound(149,34,.25,.26,'triangle')}
  if(event==='slam'){shake=.57;sound(165,22,.73,.45,'triangle')}
  if(event==='bounce')sound(94,44,.11,.03);
  if(event==='rise')sound(133,799,.43);
  if(event==='swing')sound(423,65,.124,.043,'triangle');
  if(event==='block')sound(909,851,.145,.031);
}
function project(x,y,z){
  const v=new T.Vector3(x,y,z).project(camera);
  return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2];
}
function pose(u){
  const a=models[u.i],hero=!u.i,active=mode!=='edit',won=mode==='won',w=u.walk;
  const b=Math.sin(t*2.9+u.i*1.91),j=Math.sin(u.phase)*w;
  a.root.position.set(u.x,u.y+u.hop+(drag?.index===u.i?.23:0),u.z);
  a.root.rotation.y=u.facing;
  if(won&&hero){
    a.root.position.y=.12*Math.abs(Math.sin(5*t));
    a.root.rotation.y=yaw+Math.sin(3*t)*.24;
  }
  a.ring.position.set(u.x,.033,u.z);
  const scale=u.dead?clamp((1.699-u.down)*2.1,0,1):1;
  a.root.visible=!!scale;
  if(!scale)return;
  a.root.scale.setScalar(scale*u.size);
  const fly=u.dead?Math.sin(u.down*14):0;
  a.pivot.rotation.set(u.dead?u.tilt:u.lean+.021*b+u.punch*.224-u.stagger*.141,
      u.side*(u.punch*.54-u.wind*2.1),u.dead?u.tilt*.56:j*.091+.021*b);
  a.head.rotation.set(.036*b-.047,w*.121*j,-j*.068-.033*b);
  a.body.scale.y=1+b*.012;
  for(let i=0;i<2;i++){
    const side=i?1:-1,p=side===u.side?u.punch:0;
    a.legs[i].rotation.x=u.dead?fly*side:j*side*.711-(hero?.138:0)*side;
    a.legs[i].rotation.z=side*(u.dead?.54:.085);
    a.arms[i].rotation.set(u.dead?side*fly*2.2:-j*side*.89-.191+b*.096-p*1.91+(side===u.side?u.wind*3.66:0),
      0,side*(u.dead?1.26:hero&&(won||fight.slamTime>0)?2.58:.221+b*.054+(active?.183:0)));
  }
  if(won&&hero){
    a.arms[0].rotation.z=-2.47-.29*Math.sin(t*10);
    a.arms[1].rotation.z=2.47+.29*Math.sin(t*10);
  }
  if(hero){
    const [x,y]=project(u.x,u.y+3.025+u.hop,u.z);
    $('tag').style.left=x+'px';$('tag').style.top=y+'px';$('tag').hidden=won;
  }
}
function loop(now){
  const dt=Math.max(0,Math.min(.125,(now-last)/1e3));last=now;
  const delta=paused||$('dialog').open?0:dt*speed;t+=delta;
  if(mode==='battle'){
    remainder+=delta;
    while(remainder>=1/90){fight.step(1/90);remainder-=1/90}
    $('slam').disabled=paused||fight.cool>0||!fight.remaining;
    $('slam').querySelector('span').textContent=fight.cool?fight.cool.toFixed(1)+'s':'Slam';
    if(fight.time-fight.finish>1.66)victory();
  }
  if(mode==='won'){
    const u=fight.cole;
    u.x+=(Math.sin(yaw)*1.19-u.x)*Math.min(1,dt*6.7);
    u.z+=(Math.cos(yaw)*1.19-u.z)*Math.min(1,dt*6.7);
  }
  shake*=Math.exp(-delta*16);view();ambience(t);fight.units.forEach(pose);
  particles.update(delta);renderer.render(scene,camera);requestAnimationFrame(loop);
}
function button(id,fn){$(id).onclick=()=>{sound(386,611,.081,.041);fn()}}
for(const type of ['tree','goblin']){
  const [minus,plus]=$(type).querySelectorAll('button');
  plus.onclick=()=>{place(layout,type);reset();sound(423,689)};
  minus.onclick=()=>{layout.splice(layout.findLastIndex(u=>u.type===type),1);reset();sound(474,215)};
}
button('fight',start);button('again',start);button('edit',reset);button('stop',reset);
button('shuffle',()=>{arrange(layout);reset()});button('slam',()=>fight.slam());
button('speed',()=>{speed=speed===1?.25:speed===.25?.5:speed===.5?2:1;$('speed').textContent=speed+'×'});
button('pause',()=>{
  paused=!paused;$('pause').querySelector('use').setAttribute('href',paused?'#play':'#pauseIcon');
  $('rule').hidden=paused||chosen<0;$('notice').hidden=!paused;$('notice').textContent='Paused';
});
button('audio',()=>{enabled=!enabled;$('audio').querySelector('use').setAttribute('href',enabled?'#sound':'#mute')});
button('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}});
button('home',()=>{yaw=0;pitch=.24;zoom=1;$('home').hidden=true});
button('close',()=>$('dialog').close());
function panel(choose){
  $('heading').textContent=choose?'Battle presets':'How to play';$('instructions').hidden=choose;$('choices').hidden=!choose;
  $('dialog').showModal();
}
button('help',()=>panel(false));
button('presets',()=>{
  $('choices').replaceChildren();
  const clothes=document.createElement('button');
  clothes.textContent='Costumes';
  clothes.setAttribute('aria-pressed',costumes);
  clothes.id='costumes';
  clothes.onclick=()=>{
    costumes=!costumes;clothes.setAttribute('aria-pressed',costumes);
    clothes.textContent=costumes?'Costumes on':'Costumes off';
    reset();
  };
  clothes.textContent=costumes?'Costumes on':'Costumes off';
  for(let i=-1;i<presets.length;i++){
    const option=document.createElement('button');
    const [label,name,details]=presets[i]??['Classic','No modifier','Standard forest battle'];
    const summary=document.createElement('small');summary.textContent=name;
    option.textContent=label;option.append(summary);option.title=details;
    option.setAttribute('aria-pressed',chosen===i);
    option.onclick=()=>{chosen=i;reset();$('dialog').close()};
    $('choices').append(option);
  }
  $('choices').append(clothes);
  panel(true);
});
addEventListener('keydown',e=>{
  if($('dialog').open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  const id={Space:mode==='edit'?'fight':mode==='won'?'again':'pause',KeyR:'stop',KeyE:mode==='battle'?'slam':null,KeyS:mode==='battle'?'speed':null,KeyC:'home',KeyF:'full',KeyM:'audio',Escape:'stop'}[e.code];
  if(id){e.preventDefault();$(id).click()}
});
function point(e){
  pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(pointer,camera);
  const v=new T.Vector3();
  return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),v);
}
canvas.onpointerdown=e=>{
  const v=point(e);let index;
  if(mode==='edit'&&v){
    let target=ray.intersectObject(people,true)[0]?.object;
    while(target&&target.parent!==people)target=target.parent;
    index=target?.userData.index;
  }
  const u=fight.units[index];drag={index,x:e.clientX,y:e.clientY,dx:u?u.x-v.x:0,dz:u?u.z-v.z:0};
  canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
};
canvas.onpointermove=e=>{
  if(!drag)return;
  const u=fight.units[drag.index];
  if(u){
    const v=point(e);if(!v)return;
    layout[u.i].x=u.x=clamp(v.x+drag.dx,-5.2,5.2);layout[u.i].z=u.z=clamp(v.z+drag.dz,-3.44,2.74);
  }else{
    yaw-=(e.clientX-drag.x)*.008;pitch=clamp(pitch+(e.clientY-drag.y)*.005,.106,1.34);
    $('home').hidden=false;drag.x=e.clientX;drag.y=e.clientY;
  }
};
canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='grab'};
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.72,1.98);$('home').hidden=false};
reset();$('loading').hidden=true;requestAnimationFrame(loop);
