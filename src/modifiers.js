import {limit} from './field.js';
// Each rule owns only its small, temporary scene props. Reuse the geometry on replay.
import * as T from 'three';
import {actor} from './cast.js';
import {bake,box,branch,clamp,group,ico,rock,tube} from './shapes.js';

function horse(){
  const h=group(),wood=0x965a38;
  box(h,wood,0,.43,0,.52,.27,1.03,.14);
  branch(h,wood,[0,.43,.371],[0,.88,.55],.146,.125);
  box(h,wood,0,.91,.68,.23,.24,.437,.16).rotation.x=.26;
  for(const s of [-1,1]){
    tube(h,wood,s*.073,1.042,.54,0,.063,.16,6);
    ico(h,0x39251d,s*.116,.935,.654,.017,.035,.032);
  }
  for(const s of [-1,1])for(const d of [-1,1]){
    box(h,0x44342c,s*.21,.153,d*.33,.091,.248,.243,.4).rotation.x=.23;
    tube(h,0x965a38,s*.21,.146,d*.33,.141,.141,.11,12).rotation.z=Math.PI/2;
    tube(h,0xefc67e,s*.257,.146,d*.33,.056,.056,.056).rotation.z=Math.PI/2;
  }
  bake(h);return h;
}
function table(){
  const g=group();box(g,0x855737,0,.832,0,1.47,.122,.689,.08);
  for(const s of [-1,1])for(const d of [-1,1])box(g,0x453a34,s*.58,.396,d*.25,.083,.792,.083);
  box(g,0xfafff5,0,.907,.03,.463,.028,.313).rotation.y=.312;
  tube(g,0x2e6878,.43,1.027,0,.097,.079,.262,10);bake(g);return g;
}
function cake(){
  const g=group();tube(g,0xa8622f,0,.131,0,.191,.13,.236,10);
  rock(g,0xf7b0b9,0,.273,0,.216,.138,.216);ico(g,0xe24a47,0,.42,0,.063,.063,.063,1);
  bake(g,false,false);return g;
}
export function modifiers(scene){
  const props=group(scene),desk=table(),cup=cake(),pony=horse(),rides=[];
  props.add(desk,cup);
  const shore=new T.Mesh(new T.RingGeometry(.957,1,64),new T.MeshBasicMaterial({color:0x4e9da1,transparent:true,opacity:.76,side:T.DoubleSide}));
  shore.rotation.x=-Math.PI/2;props.add(shore);
  const ghosts=[0x00aaba,0xa652c7,0xed8c34].map(color=>{
    const m=actor('cole').root;
    const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:.38,depthWrite:false});
    m.traverse(n=>{if(n.isMesh)n.material=mat});
    m.rotation.y=.71;props.add(m);return m;
  });
  const lines=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(limit*3),3);
  lines.setAttribute('position',pos);
  const links=new T.Line(lines,new T.LineBasicMaterial({color:0xf1e695}));
  links.frustumCulled=false;props.add(links);
  return (fight,mode,models)=>{
    const {time,foes,cole}=fight;
    props.visible=mode==='battle'&&fight.rules.size>0&&fight.remaining>0;
    if(!props.visible)return;
    desk.visible=fight.has(8)&&time<1.03;
    desk.position.set(fight.table.x,0,fight.table.z);
    cup.visible=fight.has(12)&&!!fight.giant;
    if(cup.visible){
      const g=fight.giant;
      cup.position.set(g.x,g.hop+g.size*(g.guest?3.05:g.type==='heavy'?2.464:g.type==='bird'?1.65:1.816)+.08*Math.sin(time*6),g.z);
    }
    shore.visible=fight.has(4)&&fight.island>.01;
    shore.position.set(cole.x,.041,cole.z);shore.scale.setScalar(fight.island);
    ghosts.forEach((g,i)=>{
      g.visible=fight.has(10)&&time<1.86;
      const p=fight.decoys[i];
      g.position.set(p.x,.033*Math.cos(time*5+i),p.z);g.scale.setScalar(clamp((1.86-time)*4,0,1));
    });
    links.visible=fight.has(6);
    if(links.visible){
      let i=0;
      for(const u of foes)if(!u.dead&&u.guard)pos.setXYZ(i++,u.x,1+u.hop,u.z);
      lines.setDrawRange(0,i);pos.needsUpdate=true;
    }
    let count=0;
    if(fight.has(7))for(const u of foes){
      if(u.type!=='goblin'||u.dead)continue;
      if(!rides[count]){rides[count]=pony.clone();props.add(rides[count])}
      const mount=rides[count++];
      mount.position.set(u.x,0,u.z);mount.rotation.y=u.facing;
      for(const [i,l] of models[u.i].legs.entries())l.rotation.z=(i?1:-1)*.66;
    }
    rides.forEach((m,i)=>m.visible=i<count);
  };
}
