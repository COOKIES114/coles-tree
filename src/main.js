import {boundary} from './markers.js';
import {isGuest,profiles} from './profiles.js';
import {check,formation} from './field.js';
import * as T from 'three';
import {presets} from './presets.js';
import {modifiers} from './modifiers.js';
import {effects} from './effects.js';
import {clearing} from './world.js';
import {actor} from './cast.js';
import {villains,dress} from './roster.js';
import {Fight,initial,arrange,limit,place} from './sim.js';
import {clamp,group} from './shapes.js';
const $=id=>document.getElementById(id),canvas=$('game');
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
if(!gl){
  $('loading').textContent='This game needs WebGL 2. Turn on graphics acceleration or open it in another browser.';
  throw Error('WebGL 2 is required');
}
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
renderer.localClippingEnabled=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.12,220),ambience=clearing(scene);
const layout=initial(),people=group(scene),rings=group(scene),models=[],pointer=new T.Vector2(),ray=new T.Raycaster();
let fight,mode='edit',paused=false,speed=1,t=0,yaw=0,pitch=.405,zoom=1,shake=0,drag=null,enabled=true,ac,chosen=-1;
let costumes=false,tool='cole',formationIndex=0,hintTimer;
const history=[],boundaryLines=boundary(scene);
function snapshot(){
  if(history.length>=60)history.shift();
  history.push(layout.map(u=>({...u})));
  $('back').disabled=false;
}
function hint(message){
  clearTimeout(hintTimer);
  const base=tool==='cole'?'Place Cole on blue':tool==='erase'?'Drag to remove fighters':'Place '+(tool==='heavy'?'big birds':tool==='bird'?'little birds':'goblins')+' on red';
  $('hint').textContent=message||(innerWidth<650?base:base+'   ·   Drag to place   ·   Shift + drag to orbit');
  if(message)hintTimer=setTimeout(()=>hint(),1650);
}
function selectTool(type){
  tool=type;
  for(const key of ['cole','bird','heavy','goblin','erase'])$(key).setAttribute('aria-pressed',key===type);
  hint();
}

const particles=effects(scene,$('fx'),project),visuals=modifiers(scene);
const outfits={bird:[],heavy:[],goblin:[]};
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
const keys=new Set();
let focusX=0,focusZ=0,focusScale=1,destination=null,overhead=false;
function view(dt=0){
  const portrait=camera.aspect<.85,following=mode==='battle'&&!overhead;
  const a=yaw+(portrait&&!overhead?-.18:0);
  let tx=0,tz=0,scale=1;
  if(following){
    if(fight.control){
      tx=fight.cole.x;tz=fight.cole.z;scale=.43;
    }else{
      const live=fight.units.filter(u=>!u.dead);
      const xs=live.map(u=>u.x),zs=live.map(u=>u.z);
      tx=(Math.min(...xs)+Math.max(...xs))/2;tz=(Math.min(...zs)+Math.max(...zs))/2;
      const radius=Math.max(...live.map(u=>Math.hypot(u.x-tx,u.z-tz)));
      scale=clamp((radius+4)/10.2,.52,1.82);
    }
  }
  const alpha=mode==='edit'?1:1-Math.exp(-dt*4.1);
  focusX+=(tx-focusX)*alpha;focusZ+=(tz-focusZ)*alpha;focusScale+=(scale-focusScale)*alpha;
  const tilt=clamp(pitch+(portrait?.174:0)-(following?.098:0),.11,1.42);
  const dist=23.75*focusScale/zoom;
  scene.fog.near=dist+7;scene.fog.far=dist+54;
  camera.position.set(focusX+Math.sin(a)*dist*Math.cos(tilt),1.36+Math.sin(tilt)*dist,focusZ+Math.cos(a)*dist*Math.cos(tilt));
  camera.lookAt(focusX,1.36,focusZ);scene.userData.cut.normal.set(-Math.sin(a),0,-Math.cos(a));camera.position.x+=(Math.random()-.5)*shake;
  camera.position.y+=(Math.random()-.5)*shake;camera.updateMatrixWorld();
}
function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,1920/w));renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.fov=360/Math.PI*Math.atan(Math.tan(35*Math.PI/360)*Math.max(.92,(camera.aspect<.85?1.39:1.52)/camera.aspect,Math.min(1,1.76/camera.aspect)));
  camera.updateProjectionMatrix();view();if($('hint').textContent)hint();
}
resize();addEventListener('resize',resize);
// Render thumbnails once from the same meshes as the battlefield.
const portraits=new Map();
function portrait(type,id){
  const key=id??type;
  if(!portraits.has(key)){
    const studio=new T.Scene(),model=actor(type,id),guest=isGuest(id);
    if(id!=null&&!guest)dress(model,id);
    const [center,r]=guest?[2.31,.636]:type==='heavy'?[1.211,1.133]:type==='bird'?[1.012,.68]:type==='cole'?[2.72,.814]:[1.274,.917];
    const lens=new T.OrthographicCamera(-r,r,r,-r,.01,12);
    lens.position.set(0,center+.48,6);lens.lookAt(0,center,0);
    const keylight=new T.DirectionalLight(0xfff5ec,2.3);
    keylight.position.set(-3,5,4);model.root.rotation.y=type==='cole'?.35:-.35;
    studio.add(model.root,keylight,new T.HemisphereLight(0xffffff,0xffd8c3,1.86));
    renderer.setPixelRatio(1);renderer.setSize(124,124,false);renderer.render(studio,lens);
    portraits.set(key,canvas.toDataURL());resize();
  }
  const img=new Image();img.src=portraits.get(key);img.alt='';img.draggable=false;return img;
}

const ringGeo=new T.RingGeometry(.947,1,64),heroRing=new T.MeshBasicMaterial({color:0x177d9d}),foeRing=new T.MeshBasicMaterial({color:0xbf503b});
function sync(){
  $('left').textContent=fight.remaining;
  $('enemyLabel').textContent=fight.remaining===1?'Enemy':'Enemies';
  $('blueCount').textContent=fight.heroes.length;
  $('teamName').textContent=fight.heroes.length===1?'Cole':'Coles';
  $('back').disabled=!history.length;
  for(const type of ['cole','bird','heavy','goblin']){
    const n=layout.filter(u=>u.type===type&&u.id==null).length;
    $(type).querySelector('output').textContent=n;

  }
  $('clear').disabled=!layout.length;
  const count=layout.filter(u=>u.id!=null).length;
  $('cast').textContent=count?'Roster · '+count:'Roster';
  $('fight').disabled=!fight.remaining||!fight.heroes.length;
}
function reset(keepDrag=false){
  $('pilot').setAttribute('aria-pressed','false');$('pilot').textContent='Control Cole';
  destination=null;mode='edit';fight=new Fight(layout,onEvent,chosen);paused=false;speed=1;shake=0;remainder=0;
  people.clear();rings.clear();models.length=0;if(!keepDrag)drag=null;
  for(const u of fight.units){
    const a=actor(u.type,u.id);models.push(a);people.add(a.root);
    if(!u.guest&&Number.isInteger(u.id))dress(a,u.id);
    else if(costumes&&!u.hero&&!u.guest){
      const ids=outfits[u.type];
      dress(a,ids[u.i%ids.length]);
    }
    a.root.userData.index=u.i;
    const r=new T.Mesh(ringGeo,u.hero?heroRing:foeRing);
    r.rotation.x=-Math.PI/2;r.scale.setScalar(u.hero?.895:u.rad*1.24);rings.add(r);a.ring=r;
  }
  boundaryLines.visible=rings.visible=true;$('hint').hidden=false;
  $('swing').disabled=false;
  $('setup').hidden=false;$('controls').hidden=$('victory').hidden=true;
  particles.clear();$('speed').textContent='1×';
  $('pause').querySelector('use').setAttribute('href','#pauseIcon');
  $('notice').hidden=true;
  $('rule').hidden=chosen<0;
  $('rule').textContent=presets[chosen]?.[1]??'';
  $('rule').title=presets[chosen]?.[2]??'';
  $('presets').classList.toggle('active',chosen>=0||costumes);
  sync();
}
function start(){
  if(!fight.heroes.length||!fight.foes.length)return;
  reset();if(overhead){overhead=false;pitch=.405;zoom=1}mode='battle';boundaryLines.visible=rings.visible=false;$('hint').hidden=true;$('setup').hidden=true;$('controls').hidden=false;
  sound(244,485,.21,.13,'triangle');sound(399,730,.2,.134,'triangle',.145);
}
function victory(){
  mode='won';speed=1;
  $('rule').hidden=true;
  particles.event('win',fight.cole,fight);$('controls').hidden=true;$('victory').hidden=false;
  const tally=new Map();
  for(const u of fight.eliminations){
    const name=presets[u.id]?.[0]??(u.type==='heavy'?'Big bird':u.type==='bird'?'Little bird':'Goblin');
    tally.set(name,(tally.get(name)??0)+1);
  }
  $('names').textContent=[...tally].map(([name,n])=>n===1?name:name+' × '+n).join('  ·  ');
  $('stats').textContent=fight.kos+' KOs   •   '+fight.finish.toFixed(2)+'s   •   '+fight.best+'× combo';
  [392,523,659,784,1046].forEach((n,i)=>sound(n,n,.47,.091,'triangle',i*.085));
}
function onEvent(event,u){
  particles.event(event,u,fight);
  if(event==='guard')sound(750,176,.22,.14,'triangle');
  if(event==='poof')sound(299,72,.14,.018);
  if(event==='beat')sound(109,41,.28,.17);
  if(event==='bump'){shake=.051;sound(195,67,.14,.114,'triangle')}
  if(event==='hit'){shake=.095;sync();sound(149,34,.25,.26,'triangle')}

  if(event==='bounce')sound(94,44,.11,.03);

  if(event==='swing'){sound(423,65,.124,.043,'triangle');sound(986,212,.075,.047,'square')}
  if(event==='block')sound(909,851,.145,.031);
}
function project(x,y,z){
  const v=new T.Vector3(x,y,z).project(camera);
  return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2];
}
const qArm=new T.Quaternion(),qTilt=new T.Quaternion(),tilt=new T.Euler();
function pose(u){
  const a=models[u.i],hero=u.hero,active=mode!=='edit',won=mode==='won',w=u.walk;
  const b=Math.sin(t*2.9+u.i*1.91),j=Math.sin(u.phase)*w;
  a.root.visible=true;a.root.scale.setScalar(u.size);
  if(u.dead){u.doll.pose(a,u);return}
  a.root.rotation.set(0,0,0);
  a.root.position.set(u.x,u.y+u.hop+(drag?.index===u.i?.23:0),u.z);
  a.root.rotation.y=u.facing-(hero&&!active&&camera.aspect<.85?.32:0);
  if(won&&hero){
    a.root.position.y=.12*Math.abs(Math.sin(5*t));
    a.root.rotation.y=yaw+(camera.aspect<.85?-.18:0)+Math.sin(3*t)*.24;
  }
  a.ring.position.set(u.x,.033,u.z);
  a.pivot.rotation.set(u.lean+.021*b+u.punch*.238-u.stagger*.141,
      hero?u.punch*.96-u.wind*2.95:u.side*(u.punch*.54-u.wind*2.1),
      u.bank+j*.12+.021*b);
  a.head.rotation.set(.036*b-.047,w*.121*j,-j*.068-.033*b);
  a.body.scale.y=1+b*.012;
  for(let i=0;i<2;i++){
    const side=i?1:-1,reach=side===u.side?u.punch:0;
    if(hero){
      a.knees[i].rotation.x=.03+Math.max(0,-j*side)*.81;
      a.legs[i].rotation.x=-.08-j*side*.69+side*.089;
      a.legs[i].rotation.z=side*.089;
      if(i===0){
        // The forearm winds up. The open computer moves as one rigid piece with the hand.
        a.elbows[i].rotation.x=-1.06+u.punch*.8;
        a.arms[i].rotation.set(won?-1.34:.084+j*.18-u.punch*1.3-u.wind*2.1,
          -.13+u.punch*.68-u.wind*2,won?-1.14:-.36+.023*b-.106*u.wind);
        const grip=a.laptop;
        grip.quaternion.copy(a.elbows[i].quaternion).invert()
          .multiply(qArm.copy(a.arms[i].quaternion).invert())
          .multiply(qTilt.setFromEuler(tilt.set(.16+.79*u.punch-.91*u.wind,-.52+.66*u.punch,-.08+.05*j-.39*u.punch)));
      }else{
        a.elbows[i].rotation.x=won?-1.28:active?-.92:-.52;
        a.arms[i].rotation.set(won?-.58:j*.51+.18+u.punch*.41,-.17,
          won?2.19+.16*b:.134+.036*b+.18*u.punch);
      }
    }else if(u.type==='bird'||u.type==='heavy'){
      const flap=Math.sin(u.phase*1.67)*w;
      a.legs[i].rotation.set(j*side*.78,0,side*.063);
      a.arms[i].rotation.set(-.21+.11*b-j*side*.42-u.punch*1.84,.08*side,
        side*(.36+.39*w+.29*flap+(i===1?1.97*(1-w)+u.wind*3:0)));
      if(i===0){
        a.head.rotation.x+=u.punch*.72-u.wind*1.55;
        a.head.rotation.z+=.131*(1-w);
        if(u.type==='heavy'){
          a.pivot.rotation.z+=j*.161;
          a.body.scale.y+=.047*Math.cos(u.phase*2)*w;
        }
      }
    }else{
      a.legs[i].rotation.x=j*side*.711;
      a.legs[i].rotation.z=side*.085;
      a.arms[i].rotation.set(-j*side*.89-.191+b*.096-reach*1.91+(side===u.side?u.wind*3.66:0),
        0,side*(.221+b*.054+(active?.183:0)));
    }
  }
}
function loop(now){
  const dt=Math.max(0,Math.min(.125,(now-last)/1e3));last=now;
  const delta=paused||$('dialog').open?0:dt*speed;t+=delta;
  if(!delta)shake=0;
  if(mode==='battle'){
    if(fight.control){
      const a=yaw+(camera.aspect<.85&&!overhead?-.18:0);
      const x=keys.has('KeyD')-keys.has('KeyA'),z=keys.has('KeyS')-keys.has('KeyW');
      let dx=x*Math.cos(a)+z*Math.sin(a),dz=z*Math.cos(a)-x*Math.sin(a);
      if(x||z)destination=null;
      if(destination){
        dx=destination.x-fight.cole.x;dz=destination.z-fight.cole.z;
        if(Math.hypot(dx,dz)<.28){destination=null;dx=dz=0}
      }
      const n=Math.hypot(dx,dz)||1;
      fight.control.x=dx/n;fight.control.z=dz/n;
    }
    remainder+=delta;
    while(remainder>=1/90){fight.step(1/90);remainder-=1/90}
    $('swing').disabled=paused||fight.cool>0||!fight.remaining;
    $('swing').querySelector('span').textContent=fight.cool?fight.cool.toFixed(1)+'s':'Swing';
    if(fight.time-fight.finish>1.66)victory();
  }
  if(mode==='won'){
    const angle=yaw+(camera.aspect<.85?-.18:0);
    fight.heroes.forEach((u,i)=>{
      const r=2.16+1.81*Math.floor(i/4),x=(i%4-(Math.min(4,fight.heroes.length-4*Math.floor(i/4))-1)*.5)*2.88;
      u.x+=(Math.cos(angle)*x+Math.sin(angle)*r-u.x)*Math.min(1,dt*5);
      u.z+=(Math.cos(angle)*r-Math.sin(angle)*x-u.z)*Math.min(1,dt*5);
    });
  }
  shake*=Math.exp(-delta*16);view(dt);ambience(t);fight.units.forEach(pose);
  visuals(fight,mode,models);particles.update(delta);renderer.render(scene,camera);requestAnimationFrame(loop);
}
function button(id,fn){$(id).onclick=()=>{sound(386,611,.081,.041);fn()}}
for(const type of ['cole','bird','heavy','goblin']){
  $(type).prepend(portrait(type));button(type,()=>selectTool(type));
}
selectTool('cole');
button('erase',()=>selectTool('erase'));
button('clear',()=>{
  snapshot();layout.length=0;chosen=-1;selectTool('cole');$('home').click();reset();
});
button('back',()=>{
  if(!history.length)return;
  layout.splice(0,layout.length,...history.pop());reset();
});
button('fight',start);button('again',start);button('edit',reset);button('stop',reset);
button('shuffle',()=>{
  if(!layout.length){hint('Place some units first');return}
  const kind=['line','column','wedge','scatter'][formationIndex++%4];
  snapshot();formation(layout,kind);overview();reset();hint('Formation · '+kind);
});button('swing',()=>fight.swing());
button('speed',()=>{speed=speed===1?.25:speed===.25?.5:speed===.5?2:1;$('speed').textContent=speed+'×'});
button('pause',()=>{
  paused=!paused;$('pause').querySelector('use').setAttribute('href',paused?'#play':'#pauseIcon');
  $('rule').hidden=paused||chosen<0;$('notice').hidden=!paused;$('notice').textContent='Paused';
});
button('audio',()=>{enabled=!enabled;$('audio').setAttribute('aria-pressed',enabled);$('audio').querySelector('use').setAttribute('href',enabled?'#sound':'#mute')});
$('full').hidden=!document.fullscreenEnabled;
button('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}});
button('pilot',()=>{
  fight.control=fight.control?null:{x:0,z:0};destination=null;
  $('pilot').textContent=fight.control?'Auto':'Control Cole';
  $('pilot').setAttribute('aria-pressed',!!fight.control);
  if(fight.control){$('home').click();pitch=.492;$('home').hidden=false}
});
button('overview',()=>overhead?$('home').click():overview());
button('home',()=>{overhead=false;yaw=0;pitch=.405;zoom=1;$('home').hidden=true});
button('close',()=>$('dialog').close());
function panel(choose){
  $('roster').hidden=true;
  $('heading').textContent=choose?'Battle presets':'How to play';$('instructions').hidden=choose;$('choices').hidden=!choose;
  $('dialog').showModal();$('dialog').scrollTop=0;
}
button('help',()=>panel(false));
function addMember(id){
  const type=isGuest(id)?'guest':villains[id][1];
  // Give the newcomer a front-row place on the red half.
  for(const x of [1.18,3.24,5.3,7.36,9.42,11.48,13.54])for(const z of [.04,2.08,-2.08,4.12,-4.12,6.16,-6.16,8.2,-8.2]){
    if(!check(layout,type,x,z)){layout.push({type,id,x,z});return}
  }
  place(layout,type,id);
}
button('cast',()=>{
  const menu=$('members');menu.replaceChildren();
  presets.forEach(([label,name,info],i)=>{
    const item=document.createElement('button'),sub=document.createElement('small');
    const at=layout.findIndex(u=>u.id===i);
    item.textContent=label;item.title=info;
    sub.textContent=name;item.append(sub);item.prepend(portrait(isGuest(i)?'guest':villains[i][1],i));item.setAttribute('aria-pressed',at>=0);
    item.disabled=at<0&&fight.foes.length>=limit;
    item.onclick=()=>{
      snapshot();if(at>=0)layout.splice(at,1);else addMember(i);
      $('dialog').close();reset();
    };
    menu.append(item);
  });
  $('all').disabled=fight.foes.filter(u=>u.id==null).length+13>limit;
  $('remove').disabled=!layout.some(u=>u.id!=null);
  $('heading').textContent='Roster';$('instructions').hidden=$('choices').hidden=true;$('roster').hidden=false;
  $('dialog').showModal();$('dialog').scrollTop=0;
});
button('all',()=>{
  snapshot();presets.forEach((p,id)=>{if(!layout.some(u=>u.id===id))addMember(id)});
  formation(layout,'wedge');overview();reset();$('dialog').close();
});
button('remove',()=>{
  snapshot();for(let i=layout.length-1;i>=0;i--)if(layout[i].id!=null)layout.splice(i,1);
  reset();$('dialog').close();
});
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
    const summary=document.createElement('small');summary.textContent=label;
    option.textContent=name;option.append(summary);option.title=details;
    option.setAttribute('aria-pressed',chosen===i);
    option.onclick=()=>{chosen=i;reset();$('dialog').close()};
    $('choices').append(option);
  }
  $('choices').append(clothes);
  panel(true);
});
function overview(){overhead=true;yaw=0;pitch=1.16;zoom=.59;$('home').hidden=false}
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
addEventListener('keydown',e=>{
  if(!$('dialog').open)keys.add(e.code);
  if($('dialog').open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  if(mode==='edit'){
    const key={Digit1:'cole',Digit2:'bird',Digit3:'heavy',Digit4:'goblin',KeyX:'erase',KeyZ:'back'}[e.code];
    if(key){$(key).click();return}
  }
  if(e.code==='KeyV'){$('overview').click();return}
  const id={Space:mode==='edit'?'fight':mode==='won'?'again':'pause',KeyR:'stop',KeyE:mode==='battle'?'swing':null,KeyT:mode==='battle'?'speed':null,KeyP:mode==='battle'?'pilot':null,KeyC:'home',KeyF:'full',KeyM:'audio',Escape:'stop'}[e.code];
  if(id){e.preventDefault();$(id).click()}
});
function point(e){
  pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(pointer,camera);
  const v=new T.Vector3();
  return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),v);
}
const touches=new Map();
let pinch=0;
function separation(){
  const [a,b]=[...touches.values()];
  return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
}
function picked(){
  let node=ray.intersectObject(people,true)[0]?.object;
  while(node&&node.parent!==people)node=node.parent;
  return node?.userData.index;
}
function paint(v,first=false){
  if(!v)return;
  let error;
  const {kind,index}=drag;
  if(kind==='erase'){
    let i=picked();
    if(i==null)i=layout.findIndex(p=>Math.hypot(p.x-v.x,p.z-v.z)<.89);
    if(i==null||i<0)return;
    if(!drag.saved)snapshot();
    drag.saved=true;layout.splice(i,1);reset(true);
  }else if(kind==='move'){
    const x=v.x+drag.dx,z=v.z+drag.dz;
    error=check(layout,layout[index].type,x,z,index);
    if(!error){
      if(!drag.saved)snapshot();
      drag.saved=true;Object.assign(layout[index],{x,z});Object.assign(fight.units[index],{x,z});
    }
  }else if(kind==='place'){
    const {x,z}=v;
    error=check(layout,tool,x,z);
    if(!error){
      if(!drag.saved)snapshot();
      drag.saved=true;layout.push({type:tool,x,z});reset(true);sound(425,622,.061,.032);
    }
  }
  if(first&&error)hint(error);
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  if(e.pointerType==='touch'){
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size>1){
      if(drag?.saved&&drag.kind==='place')$('back').click();
      pinch=separation();drag=null;return;
    }
  }
  const v=point(e),index=mode==='edit'&&v?picked():null;
  if(mode==='battle'&&fight.control&&e.button===0&&!e.shiftKey&&v){
    destination={x:clamp(v.x,-14,14),z:clamp(v.z,-9,9)};return;
  }
  const kind=mode!=='edit'||e.shiftKey||e.button===1?'orbit':
    e.button===2||tool==='erase'?'erase':index!=null?'move':'place';
  const u=fight.units[index];
  drag={kind,index,x:e.clientX,y:e.clientY,dx:u?u.x-v.x:0,dz:u?u.z-v.z:0,prev:v};
  if(kind==='erase'||kind==='place')paint(v,true);
  canvas.style.cursor='grabbing';
};
canvas.onpointermove=e=>{
  if(touches.has(e.pointerId)){
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size>1){
      const d=separation();zoom=clamp(zoom*d/pinch,.49,3.7);pinch=d;
      $('home').hidden=false;return;
    }
  }
  if(!drag){canvas.style.cursor=mode==='edit'&&!e.shiftKey?'crosshair':'grab';return}
  if(drag.kind==='orbit'){
    yaw-=(e.clientX-drag.x)*.008;pitch=clamp(pitch+(e.clientY-drag.y)*.005,.106,1.34);
    $('home').hidden=false;drag.x=e.clientX;drag.y=e.clientY;return;
  }
  const v=point(e);if(!v)return;
  if(drag.kind==='place'&&drag.prev){
    const n=Math.min(96,Math.ceil(drag.prev.distanceTo(v)/.28));
    for(let i=1;i<n;i++)paint(drag.prev.clone().lerp(v,i/n));
  }
  paint(v);drag.prev=v;
};
canvas.onlostpointercapture=e=>{touches.delete(e.pointerId);drag=null;canvas.style.cursor=mode==='edit'?'crosshair':'grab'};
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.49,3.7);$('home').hidden=false};
reset();$('loading').hidden=true;requestAnimationFrame(loop);
