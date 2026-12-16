// Position-based rigid torso with six joint anchors and four independently
// swinging limbs. All particles use world coordinates at the fixed physics rate.
import {Vector3,Quaternion,Matrix4} from 'three';
import {X,Z} from './field.js';
const v=new Vector3(),xAxis=new Vector3(),yAxis=new Vector3(),zAxis=new Vector3();
const basis=new Matrix4(),inv=new Quaternion(),up=new Vector3(0,1,0);
export class Ragdoll{
  constructor(u){
    const guest=u.guest,bird=u.type==='bird',heavy=u.type==='heavy',s=u.size;
    this.shoulder=guest?1.987:heavy?1.134:bird?.781:.927;this.hip=guest?1.304:heavy?.381:bird?.318:.467;
    const a=guest?.39:heavy?.739:bird?.377:.343,b=guest?.169:heavy?.31:bird?.159:.16;
    this.core=[];this.parts=[];this.links=[];this.rotation=new Quaternion().setFromAxisAngle(up,u.facing);
    this.center=new Vector3();this.limbs=[];
    const spin=new Vector3(Math.cos(u.facing)*u.spin,u.swivel*.54,-Math.sin(u.facing)*u.spin);
    const add=(x,y,z,r,heavy=true)=>{
      const offset=new Vector3(x,y-this.shoulder,z).multiplyScalar(s).applyQuaternion(this.rotation);
      const pos=offset.clone().add(new Vector3(u.x,u.y+u.hop+this.shoulder*s,u.z));
      const vel=new Vector3(u.vx,u.vy,u.vz);
      if(heavy)vel.addScaledVector(v.crossVectors(spin,offset),.65);
      else vel.add(new Vector3(x*1.8,Math.random()*3-2,2*Math.random()-1));
      const p={pos,prev:pos.clone(),vel,r:r*s,weight:heavy?.35:1};
      this.parts.push(p);return p;
    };
    const link=(a,b)=>this.links.push({a,b,len:a.pos.distanceTo(b.pos)});
    for(const side of [-1,1])this.core.push(add(side*a,this.shoulder,0,heavy?.285:bird?.217:.2));
    for(const side of [-1,1])this.core.push(add(side*b,this.hip,0,heavy?.274:bird?.178:.17));
    this.core.push(add(0,guest?2.462:heavy?1.615:bird?1.026:1.34,heavy?.25:.012,guest?.306:heavy?.567:bird?.416:.41));
    this.core.push(add(0,this.shoulder-(heavy?.19:.08),heavy?.315:.31,heavy?.641:bird?.252:.15));
    for(let i=0;i<this.core.length;i++)for(let j=0;j<i;j++)link(this.core[i],this.core[j]);
    for(let i=0;i<4;i++){
      const side=i%2?1:-1,arm=i<2;
      const p=arm?add(side*(a+(guest?.04:heavy?.102:bird?.065:.115)),this.shoulder-(guest?.866:heavy?.604:bird?.43:.55),bird||heavy?.03:.12,heavy?.165:.15,false):
        add(side*(b+.052),guest?.108:heavy?.067:bird?.055:.106,.08,heavy?.073:bird?.056:.115,false);
      link(p,this.core[i]);this.limbs.push(p);
    }
    this.frame();
  }
  frame(){
    const [l,r,hl,hr]=this.core;
    this.center.addVectors(l.pos,r.pos).multiplyScalar(.5);
    xAxis.subVectors(r.pos,l.pos).normalize();
    yAxis.copy(this.center).addScaledVector(hl.pos,-.5).addScaledVector(hr.pos,-.5);
    zAxis.crossVectors(xAxis,yAxis).normalize();yAxis.crossVectors(zAxis,xAxis).normalize();
    this.rotation.setFromRotationMatrix(basis.makeBasis(xAxis,yAxis,zAxis));
  }
  advance(u,dt,silver){
    if(this.asleep)return false;
    let impact=false;
    for(const p of this.parts){
      p.prev.copy(p.pos);
      p.vel.y-=18*dt;p.pos.addScaledVector(p.vel,dt);
    }
    for(let k=0;k<6;k++){
      for(const {a,b,len} of this.links){
        v.subVectors(b.pos,a.pos);
        const d=v.length()||1;
        v.multiplyScalar((1-len/d)/(a.weight+b.weight));
        a.pos.addScaledVector(v,a.weight);b.pos.addScaledVector(v,-b.weight);
      }
      for(const {pos,r} of this.parts){
        pos.y=Math.max(r,pos.y);
        pos.x=Math.max(-X-1,Math.min(X+1,pos.x));
        pos.z=Math.max(-Z-1,Math.min(Z+1,pos.z));
      }
    }
    let max=0;
    for(const p of this.parts){
      const before=p.vel.y;
      p.vel.subVectors(p.pos,p.prev).multiplyScalar(.996/dt);
      if(p.pos.y<=p.r+.001){
        if(before< -3.1)impact=true;
        p.vel.y=before< -1.3?-before*.32:Math.max(0,p.vel.y);
        p.vel.x*=.74;p.vel.z*=.74;
      }
      for(const key of ['x','z']){
        const edge=key==='x'?X:Z;
        if(Math.abs(p.pos[key])>=edge+.996&&p.pos[key]*p.vel[key]>=0)p.vel[key]=-Math.sign(p.pos[key])*(silver?6:1.8);
      }
      max=Math.max(max,p.vel.lengthSq());
    }
    this.frame();
    u.vx=(this.center.x-u.x)/dt;u.vz=(this.center.z-u.z)/dt;
    u.x=this.center.x;u.z=this.center.z;u.y=Math.max(0,this.center.y-this.shoulder*u.size);
    if(u.down>4||max<.026&&u.down>1.18)this.asleep=true;
    if(impact&&(!this.last||u.down-this.last>.22)){this.last=u.down;return true}
    return false;
  }
  pose(model,u){
    model.root.position.copy(this.center);
    model.root.position.addScaledVector(v.set(0,-this.shoulder*u.size,0).applyQuaternion(this.rotation),1);
    model.root.quaternion.copy(this.rotation);
    model.pivot.rotation.set(0,0,0);model.head.rotation.set(0,0,0);model.body.scale.y=1;
    inv.copy(this.rotation).invert();
    for(let i=0;i<4;i++){
      const joint=i<2?model.arms[i]:model.legs[i-2],side=i%2?1:-1;
      const feathered=u.type==='bird'||u.type==='heavy';
      const rest=u.guest?new Vector3(0,-1,0):feathered?
        new Vector3(i<2?side*.15:0,-1,i<2?.065:.28).normalize():
        new Vector3(side*(i<2?.115:.052),i<2?-.55:-.44,.1).normalize();
      v.subVectors(this.limbs[i].pos,this.core[i].pos).normalize().applyQuaternion(inv);
      joint.quaternion.setFromUnitVectors(rest,v);
    }
  }
}
