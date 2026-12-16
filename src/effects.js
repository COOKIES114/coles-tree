import * as T from 'three';
import {TAU,clamp} from './shapes.js';
// Reuse one batch for feathers, chips, dust and victory confetti.
export function effects(scene,overlay,project){
  const shards=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),420);
  shards.frustumCulled=false;shards.count=0;scene.add(shards);
  const dummy=new T.Object3D(),bits=[],waves=[],words=[];
  const geometry=new T.RingGeometry(.93,1,48);
  function wave(p,color,r=1.12,d=.34){
    const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide}));
    scene.add(m);m.position.set(p.x,.059,p.z);m.rotation.x=-Math.PI/2;
    waves.push({m,t:0,r,d});
  }
  function burst(p,colors,n,force,y=1){
    for(let j=0;j<n;j++){
      const a=Math.random()*TAU,v=(Math.random()*.82+.18)*force;
      bits.push({x:p.x,y:y+p.y,z:p.z,vx:Math.sin(a)*v,vy:Math.random()*force*1.14,vz:Math.cos(a)*v,
        life:.351+Math.random()*.48,spin:Math.random()*18,width:.062+Math.random()*.097,col:new T.Color(colors[j%colors.length])});
    }
  }
  function word(p,text,c='#fff'){
    const el=document.createElement('div');el.className='word';el.textContent=text;el.style.color=c;
    overlay.append(el);words.push({el,x:p.x,z:p.z,y:p.type==='heavy'?2.25:p.type==='bird'?1.33:1.8,age:0});
  }
  function event(name,u,fight){
    if(name==='bump'){
      burst(u,[0xfff8dd,0xffd36c,0xfffffe],7,2.37,1.31);
      if(words.length<2)word(u,u.hp+' HP','#fff5ba');
    }else if(name==='hit'){
      burst(u,u.type==='bird'||u.type==='heavy'?[0xf44432,0xff7758,0xffdf36,0xffae0d]:[0xfcd732,0xffffff,0xff842c,0xc451e8],15,4.14);
      if(fight.combo>1)burst(u,[0xffefbb,0xb8efff],4,2.4);
      if(words.length<2&&fight.combo>1)word(u,fight.combo+'× KO');
      else if(fight.combo>2)words[words.length-1].el.textContent=fight.combo+'× KO';
    }else if(name==='guard'||name==='block'){
      burst(u,[0x38acff,0xbaefff,0xffffff],13,3.17);
      if(!words.length)word(u,name==='guard'?'Blocked':'0 damage','#8be8ff');
    }else if(name==='beat'){
      wave(u,0xea79ff,6,.48);
    }else if(name==='bounce'||name==='poof'||name==='spawn'){
      burst(u,[0xffe7b7,0xfffcdd,0xffd781],12,2.13,.41);
    }else if(name==='win'){
      burst(u,[0xffce22,0xff5331,0x29b8fb,0xfff6ed,0xb270ff],83,6.1,1.9);
    }
  }
  function update(dt){
    let i=0;
    for(let j=bits.length-1;j>=0;j--){
      const b=bits[j];
      b.life-=dt;b.vy-=12.5*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
      if(b.life<=0||b.y<.02){bits.splice(j,1);continue}
      if(i>=420)continue;
      const size=b.width*Math.min(1,b.life*4);
      dummy.position.set(b.x,b.y,b.z);dummy.scale.set(size*1.63,size*.68,size*.31);
      dummy.rotation.set(b.spin*b.life,b.vy,b.life*8);dummy.updateMatrix();
      shards.setMatrixAt(i,dummy.matrix);shards.setColorAt(i++,b.col);
    }
    shards.count=i;shards.instanceMatrix.needsUpdate=true;if(shards.instanceColor)shards.instanceColor.needsUpdate=true;
    for(let j=waves.length-1;j>=0;j--){
      const w=waves[j];w.t+=dt;const v=w.t/w.d;
      w.m.material.opacity=Math.max(0,1-v);w.m.scale.setScalar(.15+v*w.r);
      if(v>=1){scene.remove(w.m);w.m.material.dispose();waves.splice(j,1)}
    }
    for(let j=words.length-1;j>=0;j--){
      const w=words[j];w.age+=dt;
      const [x,y]=project(w.x,w.y+w.age*1.84,w.z);
      Object.assign(w.el.style,{left:x+'px',top:y+'px',opacity:clamp((.655-w.age)*4,0,1),scale:Math.min(1,w.age*15)});
      if(w.age>.655){w.el.remove();words.splice(j,1)}
    }
  }
  return {event,update,clear(){
    for(const w of waves){scene.remove(w.m);w.m.material.dispose()}
    overlay.replaceChildren();words.length=waves.length=bits.length=shards.count=0;
  }};
}
