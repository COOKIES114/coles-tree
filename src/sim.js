// Fixed-step simulation. Only the red team has a defeated state.
import {X,Z,radius} from './field.js';
import {Ragdoll} from './ragdoll.js';
import {isGuest} from './profiles.js';
export {initial,place,arrange,limit} from './field.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),length=Math.hypot;
function aim(a,b){return Math.atan2(b.x-a.x,b.z-a.z)}
function turn(a,b,dt){
  const d=b-a;return a+Math.atan2(Math.sin(d),Math.cos(d))*Math.min(dt*14,1);
}
export class Fight{
  constructor(layout,emit=()=>{},rule=-1){
    this.eliminations=[];this.rule=rule;this.nextEvent=.59;this.control=null;
    this.rules=new Set(layout.map(u=>u.id).filter(Number.isInteger));
    if(rule>=0)this.rules.add(rule);
    this.emit=emit;this.time=0;this.kos=0;this.combo=0;this.last=-5;this.best=0;this.cool=0;
    this.units=layout.map((p,i)=>this.spawn(p,i));
    this.reserves=this.units.map(p=>p.repeat?Infinity:(p.copies??1)-1);
    this.tally=new Map();
    this.heroes=this.units.filter(u=>u.hero);
    this.cole=this.heroes[0]||{x:-4,z:0};
    this.foes=this.units.filter(u=>!u.hero);
    this.endless=this.foes.some(p=>p.repeat);
    this.total=this.foes.length+this.reserves.reduce((sum,n)=>sum+n,0);
    this.active=this.foes.length;
    this.origin={x:this.cole.x,z:this.cole.z};
    this.table={x:clamp(this.cole.x+1.2,-X,X),z:clamp(this.cole.z-1.6,-Z,Z)};
    this.decoys=[{x:-.85,z:-2.45},{x:1.14,z:.38},{x:-1.55,z:1.96}];
    this.island=0;this.giant=null;
  }
  has(id){return this.rules.has(id)}
  get remaining(){return this.total-this.kos}
  spawn(p,i){
    return {...p,i,hero:p.type==='cole',guest:isGuest(p.id),bank:0,sway:0,vx:0,vz:0,y:0,vy:0,lean:0,tilt:0,spin:0,
      phase:i*1.651,walk:0,wind:0,punch:0,delay:.5+(i*37%10)*.068,stagger:0,dead:false,
      facing:p.type==='cole'?.81:-.82,rad:radius(p.type),side:1,hop:0,swivel:0,
      hp:p.type==='cole'?Infinity:p.id!=null?6:p.type==='heavy'?7:p.type==='bird'?2:3,size:1,guard:p.type!=='cole'&&this.has(6),immune:0,evaded:false};
  }
  reinforce(u){
    const {type,id,i}=u;
    // Try several entry points along the red edge, well away from Cole.
    let best=-1,point;
    for(let j=0;j<12;j++){
      const x=X-1-Math.random()*3.3,z=(Math.random()*2-1)*(Z-.6);
      let distance=Infinity;
      for(const ally of this.heroes)distance=Math.min(distance,Math.hypot(x-ally.x,z-ally.z)*.37);
      for(const f of this.foes)if(!f.dead)distance=Math.min(distance,Math.hypot(x-f.x,z-f.z));
      if(distance>best){point={x,z};best=distance}
      if(best>2.55)break;
    }
    if(this.giant===u)this.giant=null;
    if(this.reserves[i]!==Infinity)this.reserves[i]--;
    Object.assign(u,this.spawn({...point,type,id},i),{down:0,doll:null,bounces:0});
    this.active++;this.emit('spawn',u);
  }
  hit(u,from,boost=1){
    if(u.hero||u.dead||u.immune>0)return;
    if(u.guard){
      u.guard=false;u.immune=.25;u.stagger=1;
      const a=aim(from,u);u.vx=Math.sin(a)*6;u.vz=Math.cos(a)*6;
      this.emit('guard',u);return;
    }
    u.hp-=boost>1.2?2:1;
    if(u.hp>0){
      const a=aim(from,u);
      u.vx=Math.sin(a)*5.86;u.vz=Math.cos(a)*5.86;u.stagger=1;u.immune=.238;
      u.sway+=4;this.emit('bump',u);return;
    }
    // The result is bounded by the number of fighter types, even on long runs.
    const key=u.id??u.type;
    let entry=this.tally.get(key);
    if(!entry){
      entry={id:u.id,type:u.type,count:0};
      this.tally.set(key,entry);this.eliminations.push(entry);
    }
    entry.count++;this.active--;
    u.dead=true;u.down=0;u.bounces=0;this.kos++;
    const a=aim(from,u)+(Math.random()-.5)*.321;
    const power=(u.type==='heavy'?4.86:u.type==='bird'?9.35:7.42)*boost;
    u.vx=Math.sin(a)*power;u.vz=Math.cos(a)*power;u.vy=(5.76+Math.random()*2.06)*boost;
    if(this.has(9)&&from.hero){
      from.vx-=u.vx*.78;from.vz-=u.vz*.78;from.stagger=1;this.emit('guard',from);
    }
    u.spin=(Math.random()>.5?1:-1)*(6+Math.random()*5);u.swivel=4+Math.random()*7;
    u.doll=new Ragdoll(u);
    this.combo=this.time-this.last<1.42?this.combo+1:1;
    this.best=Math.max(this.combo,this.best);this.last=this.time;
    this.emit('hit',u);
    if(!this.remaining)this.finish=this.time;
  }
  swing(){
    if(this.cool>0||!this.remaining||!this.heroes.length)return false;
    this.cool=1.71;
    this.cole.wind=.17;this.cole.punch=0;this.cole.power=true;
    return true;
  }
  step(dt){
    this.time+=dt;this.cool=Math.max(0,this.cool-dt);
    if(this.total>this.foes.length){
      for(const u of this.foes)if(u.dead&&u.down>=1.68&&this.reserves[u.i])this.reinforce(u);
    }
    const c=this.cole,live=this.foes.filter(e=>!e.dead);
    if(live.length&&this.time>=this.nextEvent){
      this.nextEvent+=2.7;
      if(this.has(2)){
        const birds=live.filter(u=>u.type==='bird'),goblins=live.filter(u=>u.type!=='bird');
        const queue=[];
        while(birds.length||goblins.length){
          if(birds.length)queue.push(birds.pop());
          if(goblins.length)queue.push(goblins.pop());
        }
        for(let i=0;i<queue.length;i+=2){
          const a=queue[i],b=queue[i+1];
          if(b){[a.x,b.x]=[b.x,a.x];[a.z,b.z]=[b.z,a.z];this.emit('poof',b)}
          else a.z=a.z<0?a.z+1.93:a.z-1.93;
          this.emit('poof',a);
        }
      }
      if(this.has(3)&&this.time<1){
        this.emit('poof',c);Object.assign(c,this.origin,{vx:0,vz:0,wind:0});this.emit('poof',c);
      }
    }
    if(this.has(4)){
      this.island=Math.max(0,Math.sin(Math.PI*Math.min(1,this.time/1.54)))*2.59;
      if(this.island>0)for(const u of live){
        const r=length(u.x-c.x,u.z-c.z),a=aim(c,u),force=Math.max(0,this.island+u.rad-r)*dt*45;
        u.vx+=Math.sin(a)*force;u.vz+=Math.cos(a)*force;
      }
    }
    if(this.has(5)&&live.length&&Math.floor((this.time-dt)/.85)<Math.floor(this.time/.85))this.emit('beat',c);
    if(this.has(12)&&live.length===1&&!this.giant){
      this.giant=live[0];this.giant.size=1.52;this.emit('poof',this.giant);
    }
    let cx=0,cz=0;
    const groupUp=this.has(1)&&this.time<.93;
    if(groupUp)for(const e of live){cx+=e.x/live.length;cz+=e.z/live.length}
    for(const u of this.units){
      if(u.dead){
        u.down+=dt;
        if(u.doll.advance(u,dt,this.has(9))){u.bounces++;this.emit('bounce',u)}
        if(u.down<(this.has(9)?1.45:.5)&&u.y<1.38)for(const e of live){
          if(!e.dead&&length(e.x-u.x,e.z-u.z)<e.rad+u.rad-.16)this.hit(e,u,.88);
        }
        continue;
      }
      const hero=u.hero,bird=u.type==='bird',heavy=u.type==='heavy';
      u.immune=Math.max(0,u.immune-dt);
      if(this.has(0)&&live.length&&this.time<1.72){
        u.vx-=u.x*dt*7.5;u.vz-=u.z*dt*7.5;
      }
      let target=c,dist=Infinity;
      if(hero){
        target=u;
        for(const e of live){
          if(e.dead)continue;
          const r=length(u.x-e.x,u.z-e.z)-e.rad;
          if(r<dist){target=e;dist=r}
        }
      }else {
        for(const ally of this.heroes){
          const d=length(ally.x-u.x,ally.z-u.z);
          if(d<dist){target=ally;dist=d}
        }
        if(this.has(10)&&this.time<1.86)target=this.decoys[u.i%3];
        dist=length(u.x-target.x,u.z-target.z)-u.rad;
      }
      const distracted=u===c&&this.has(8)&&this.time<1.03&&live.length;
      if(distracted){target=this.table;dist=length(u.x-target.x,u.z-target.z)}
      u.delay=Math.max(0,u.delay-dt);
      u.punch=Math.max(0,u.punch-dt*3.55);
      u.stagger=Math.max(0,u.stagger-dt*4.25);
      const control=u===c&&this.control;
      const steer=control&&Math.hypot(control.x,control.z)>.01;
      const dir=steer&&dist>1.6?Math.atan2(control.x,control.z):aim(u,target);
      u.facing=turn(u.facing,hero&&target===u?.18:dir,dt);
      let speed=hero?2.75:heavy?1.01:bird?2.16:1.57;
      if(!hero&&this.has(7))speed*=2;
      if(u===this.giant)speed*=2.3;
      if(!hero&&groupUp){
        u.vx+=(cx-u.x)*dt*11;
        u.vz+=(cz-u.z)*dt*11;
      }
      if(!hero&&this.has(11)&&!u.evaded&&dist<1.63){
        u.evaded=true;const k=u.z>0?-1:1;
        u.vx+=Math.cos(dir)*k*16;u.vz-=Math.sin(dir)*k*16;this.emit('poof',u);
      }
      if(dist<.652||target===u)speed=0;
      if(control)speed=steer?5:0;
      if(target!==u&&(!distracted||u.power)){
        if(u.wind>0){
          speed*=hero?.28:.15;u.wind-=dt;
          if(u.wind<=0){
            u.wind=0;u.punch=1;u.delay=hero?.733:heavy?1.49:bird?.855:1.06;
            if(hero){
              // The Chromebook sweeps across a short arc in front of Cole.
              this.emit('swing',u);
              for(const e of live){
                const dx=e.x-u.x,dz=e.z-u.z,d=length(dx,dz);
                const dot=(Math.sin(dir)*dx+Math.cos(dir)*dz)/(d||1);
                if(d<e.rad+(u.power?2.06:1.59)&&dot>(u.power?-.65:-.14))this.hit(e,u,u.power?1.44:1);
              }
              u.power=false;
              u.vx+=Math.sin(dir)*1.95;u.vz+=Math.cos(dir)*1.95;
            }else if(dist<1.52&&target.hero){
              const force=heavy?5.1:bird?1.7:2.2;
              target.stagger=1;target.vx+=Math.sin(dir)*force;target.vz+=Math.cos(dir)*force;
              target.sway+=Math.sign(Math.sin(dir-target.facing)||1)*2;
              this.emit('block',u);
            }
          }
        }else if(dist<(hero?1.28:heavy?1.44:bird?1.24:1.22)&&!u.delay){
          u.wind=hero?.237:heavy?.393:bird?.18:.164;u.side=hero?-1:-u.side;
          if(!hero&&!heavy){u.vx+=Math.sin(dir)*3;u.vz+=Math.cos(dir)*3}
        }
      }
      if(!hero&&dist>1.44)speed*=1+.15*Math.cos(u.phase*1.3);
      const angle=dir+(hero?0:this.has(8)?Math.cos(this.time*5+u.i*Math.PI)*1.27:Math.sin(u.phase*.57)*.144);
      const ax=((control?control.x:Math.sin(angle))*speed-u.vx)*8.41;
      const az=((control?control.z:Math.cos(angle))*speed-u.vz)*8.41;
      u.vx+=ax*dt;u.vz+=az*dt;
      u.sway+=(.61*(ax*Math.cos(u.facing)-az*Math.sin(u.facing))-u.bank*65-u.sway*7)*dt;
      u.bank=clamp(u.bank+u.sway*dt,-.48,.48);
      u.x+=u.vx*dt;u.z+=u.vz*dt;
      u.walk=Math.min(1,length(u.vx,u.vz)*.57);
      u.phase+=dt*(heavy?5.71:bird?14.4:hero?10.96:12.18)*(.36+.64*u.walk);
      u.lean+=(u.walk*.15-u.lean)*dt*9;
      u.hop=Math.abs(Math.sin(u.phase))*u.walk*(heavy?.082:bird?.221:.134);
      if(u.type==='goblin'&&this.has(7))u.hop+=.473;
      if(this.has(5))u.hop+=Math.max(0,Math.sin((this.time%.85)*Math.PI/.61))*.91;
    }
    for(let i=0;i<this.units.length;i++){
      const a=this.units[i];if(a.dead)continue;
      for(let j=i+1;j<this.units.length;j++){
        const b=this.units[j];if(b.dead)continue;
        const x=b.x-a.x,z=b.z-a.z,r=a.rad+b.rad,d2=x*x+z*z;
        if(d2>=r*r)continue;
        const factor=d2?(r/Math.sqrt(d2)-1)*.53:0;
        const dx=x*factor,dz=d2?z*factor:r*.53;
        const k=a.hero===b.hero?.5:a.hero?.11:.89;
        a.x-=dx*k;a.z-=dz*k;b.x+=dx*(1-k);b.z+=dz*(1-k);
      }
      a.x=clamp(a.x,-X,X);a.z=clamp(a.z,-Z,Z);
    }
  }
}
