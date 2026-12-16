// Fixed-step simulation. Only enemies have a defeated state.
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),length=Math.hypot;
export const limit=16;
export function initial(){
  return [
    {type:'cole',x:-3.86,z:.61},
    {type:'tree',x:1.74,z:-1.89},{type:'tree',x:4.76,z:-1.11},
    {type:'goblin',x:.95,z:.96},{type:'goblin',x:2.95,z:.37},{type:'goblin',x:4.53,z:1.67}
  ];
}
export const radius=t=>t==='tree'?.82:t==='cole'?.59:.53;
export function place(layout,type,id){
  if(layout.length>limit)return null;
  let best,score=-Infinity;
  for(let i=0;i<180;i++){
    const x=Math.random()*9.82-4.91,z=Math.random()*5.7-3.3;
    const distance=Math.min(...layout.map(u=>length(u.x-x,u.z-z)-radius(type)-radius(u.type)));
    const value=Math.min(1.23,distance)+Math.min(0,x)*.18;
    if(value>score){best={type,x,z,id};score=value}
  }
  layout.push(best);return best;
}
export function arrange(layout){
  const copy=layout.slice(1).sort(()=>Math.random()-.5);
  layout.splice(0,layout.length,{type:'cole',x:-3.85,z:(Math.random()-.5)*3.6});
  copy.forEach(e=>place(layout,e.type,e.id));
}
function aim(a,b){return Math.atan2(b.x-a.x,b.z-a.z)}
function turn(a,b,dt){
  const d=b-a;return a+Math.atan2(Math.sin(d),Math.cos(d))*Math.min(dt*14,1);
}
export class Fight{
  constructor(layout,emit=()=>{},rule=-1){
    this.rule=rule;this.nextEvent=.59;this.slamTime=0;
    this.emit=emit;this.time=0;this.kos=0;this.combo=0;this.last=-5;this.best=0;this.cool=0;
    this.units=layout.map((p,i)=>({...p,i,vx:0,vz:0,y:0,vy:0,lean:0,tilt:0,spin:0,
      phase:i*1.651,walk:0,wind:0,punch:0,delay:.5+(i*37%10)*.068,stagger:0,dead:false,
      facing:i?-.743:.816,rad:radius(p.type)*(rule===10&&i?1.24:1),side:1,hop:0,swivel:0,
      size:rule===10&&i?1.36:1,guard:!!i&&rule===6,immune:0,evaded:false}));
    this.cole=this.units[0];
    this.foes=this.units.slice(1);
  }
  get remaining(){return this.foes.length-this.kos}
  hit(u,from,boost=1){
    if(u===this.cole||u.dead||u.immune>0)return;
    if(u.guard){
      u.guard=false;u.immune=.25;u.stagger=1;
      const a=aim(from,u);u.vx=Math.sin(a)*6;u.vz=Math.cos(a)*6;
      this.emit('guard',u);return;
    }
    u.dead=true;u.down=0;u.bounces=0;this.kos++;
    const a=aim(from,u)+(Math.random()-.5)*.321;
    const power=(u.type==='tree'?5.35:7.42)*boost;
    u.vx=Math.sin(a)*power;u.vz=Math.cos(a)*power;u.vy=(5.76+Math.random()*2.06)*boost;
    u.spin=(Math.random()>.5?1:-1)*(6+Math.random()*5);u.swivel=4+Math.random()*7;
    this.combo=this.time-this.last<1.42?this.combo+1:1;
    this.best=Math.max(this.combo,this.best);this.last=this.time;
    this.emit('hit',u);
    if(!this.remaining)this.finish=this.time;
  }
  slam(){
    if(this.cool>0||!this.remaining||this.slamTime>0)return false;
    this.cool=4.8;this.slamTime=.61;this.cole.wind=0;this.cole.punch=0;
    this.emit('rise',this.cole);return true;
  }
  step(dt){
    this.time+=dt;this.cool=Math.max(0,this.cool-dt);
    const c=this.cole,live=this.foes.filter(e=>!e.dead);
    if(live.length&&this.time>=this.nextEvent){
      this.nextEvent+=2.15;
      if(this.rule===2||this.rule===3){
        const before=live.map(e=>[e.x,e.z]);
        live.forEach((u,i)=>{
          this.emit('poof',u);
          if(this.rule===2){
            [u.x,u.z]=before[(i+1)%live.length];
            u.z=u.z<0?u.z+1.86:u.z-1.86;
          }else u.x=-u.x;
          this.emit('poof',u);
        });
      }
      if(this.rule===5)this.emit('beat',live[0]);
    }
    for(const u of this.units){
      if(u.dead){
        u.down+=dt;u.vy-=15.8*dt;u.y+=u.vy*dt;
        u.x+=u.vx*dt;u.z+=u.vz*dt;
        u.facing+=u.swivel*dt;u.tilt+=u.spin*dt;
        if(this.rule===9){
          if(Math.abs(u.x)>5.8&&u.x*u.vx>0)u.vx*=-1;
          if(Math.abs(u.z)>3.6&&u.z*u.vz>0)u.vz*=-1;
        }
        if(u.y<-.22){
          u.y=-.22;
          if(u.vy< -1.68){u.bounces++;this.emit('bounce',u)}
          u.vy=Math.abs(u.vy)*(this.rule===4?.96:.366);u.vx*=.682;u.vz*=.682;u.spin*=.51;u.swivel*=.49;
        }
        if(u.down<(this.rule===9?1.45:.5)&&u.y<1.38)for(const e of live){
          if(!e.dead&&length(e.x-u.x,e.z-u.z)<e.rad+u.rad-.16)this.hit(e,u,.88);
        }
        continue;
      }
      const hero=u===c,tree=u.type==='tree';
      u.immune=Math.max(0,u.immune-dt);
      if(hero&&this.rule===0&&live.length&&this.time<1.62){
        u.vx+=live.reduce((sum,e)=>sum+e.x-c.x,0)*dt*6/live.length;
        u.vz+=live.reduce((sum,e)=>sum+e.z-c.z,0)*dt*6/live.length;
      }
      let target=c,dist=Infinity;
      if(hero){
        for(const e of live){
          if(e.dead)continue;
          const r=length(u.x-e.x,u.z-e.z)-e.rad;
          if(r<dist){target=e;dist=r}
        }
      }else dist=length(u.x-c.x,u.z-c.z)-u.rad;
      u.delay=Math.max(0,u.delay-dt);
      u.punch=Math.max(0,u.punch-dt*3.55);
      u.stagger=Math.max(0,u.stagger-dt*4.25);
      const dir=aim(u,target);
      u.facing=turn(u.facing,hero&&target===c?.18:dir,dt);
      let speed=hero?2.86:tree?.87:1.53;
      if(!hero&&this.rule===7)speed*=2;
      if(!hero&&this.rule===12&&live.length===1){speed*=3;u.size=1.38}
      if(!hero&&this.rule===1&&this.time<.93){
        const center=live.reduce((v,e)=>[v[0]+e.x/live.length,v[1]+e.z/live.length],[0,0]);
        u.vx+=(center[0]-u.x)*dt*11;
        u.vz+=(center[1]-u.z)*dt*11;
      }
      if(!hero&&this.rule===11&&!u.evaded&&dist<1.63){
        u.evaded=true;const k=u.z>0?-1:1;
        u.vx+=Math.cos(dir)*k*16;u.vz-=Math.sin(dir)*k*16;this.emit('poof',u);
      }
      if(dist<.652||target===u)speed=0;
      if(hero&&this.slamTime>0){
        this.slamTime-=dt;speed=.36;
        u.y=Math.max(0,Math.sin(Math.PI*this.slamTime/.61)*2.11);
        if(this.slamTime<=0){
          u.y=0;u.delay=.35;u.punch=1;this.emit('slam',u);
          for(const e of live)if(length(e.x-u.x,e.z-u.z)<5.62)this.hit(e,c,1.27);
        }
      }else if(target!==u){
        if(u.wind>0){
          speed*=.1;u.wind-=dt;
          if(u.wind<=0){
            u.wind=0;u.punch=1;u.delay=hero?.536:tree?1.45:1.06;
            if(hero){
              this.emit('swing',u);
              for(const e of live)if(length(e.x-c.x,e.z-c.z)<e.rad+1.12)this.hit(e,c);
              u.vx+=Math.sin(dir)*1.95;u.vz+=Math.cos(dir)*1.95;
            }else if(dist<1.25){
              c.stagger=1;c.vx+=Math.sin(dir)*.722;c.vz+=Math.cos(dir)*.722;
              this.emit('block',u);
            }
          }
        }else if(dist<.975&&!u.delay){
          u.wind=hero?.232:tree?.287:.172;u.side*=-1;
        }
      }
      if(!hero&&dist>1.44)speed*=1+.15*Math.cos(u.phase*1.3);
      const angle=dir+(hero?0:this.rule===8?Math.cos(this.time*5+u.i*Math.PI)*1.27:Math.sin(u.phase*.57)*.144);
      u.vx+=(speed*Math.sin(angle)-u.vx)*dt*8.41;
      u.vz+=(speed*Math.cos(angle)-u.vz)*dt*8.41;
      u.x+=u.vx*dt;u.z+=u.vz*dt;
      u.walk=Math.min(1,length(u.vx,u.vz)*.57);
      u.phase+=dt*(tree?5.62:hero?10.96:12.18)*(.36+.64*u.walk);
      u.lean+=(u.walk*.15-u.lean)*dt*9;
      u.hop=Math.abs(Math.sin(u.phase))*u.walk*.134;
      if(!hero&&this.rule===4)u.hop+=Math.abs(Math.sin(this.time*4.7+u.i))*.62;
      if(!hero&&this.rule===5)u.hop+=Math.max(0,Math.sin((this.time-.59)*TAU/.71667))*.91;
    }
    for(let i=0;i<this.units.length;i++){
      const a=this.units[i];if(a.dead)continue;
      for(let j=i+1;j<this.units.length;j++){
        const b=this.units[j];if(b.dead)continue;
        const len=length(b.x-a.x,b.z-a.z),gap=a.rad+b.rad-len;
        if(gap<=0)continue;
        const angle=aim(a,b),dx=Math.sin(angle)*gap*.53,dz=Math.cos(angle)*gap*.53;
        const k=i===0?.06:.5;
        a.x-=dx*k;a.z-=dz*k;b.x+=dx*(1-k);b.z+=dz*(1-k);
      }
      a.x=clamp(a.x,-5.21,5.21);a.z=clamp(a.z,-3.64,2.87);
    }
  }
}
