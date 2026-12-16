import * as T from 'three';
import {X,Z} from './field.js';
import {group,box,tube,ico,bake} from './shapes.js';
// Boundary overlays disappear at the start of a round.
export function boundary(scene){
  const area=group(scene);
  const strip=(x,z,w,d,color,opacity=1)=>{
    const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.set(x,.016,z);area.add(m);
  };
  for(const s of [-1,1]){
    const color=s===1?0xe34c32:0x1288d3;
    strip(s*.084,0,.099,2*Z,color,.94);
    strip(s*X,0,.076,2*Z,color,.86);
    for(const z of [-Z,Z])strip(s*.5*X,z,X,.069,color,.86);
    for(let i=0;i<12;i++)strip(s*(.14+(i+.5)*.16),0,.16,Z*2,color,.15*(1-i/12));
    for(let i=-4;i<=4;i++)strip(s*X*.5,i*2,X,.019,0xffffff,.18);
    for(let i=1;i<=6;i++)strip(s*i*2,0,.018,2*Z,0xffffff,.18);
    const flag=group(area,s*10,-.02,-9);
    tube(flag,0x79502c,0,1.67,0,.047,.065,3.34);
    ico(flag,0xffebad,0,3.38,0,.101,.107,.101);
    box(flag,color,-s*.704,2.78,0,1.39,.87,.048);
    box(flag,0xfffcda,-s*.71,2.78,.002,.372,.372,.053).rotation.z=.785;
    for(let i=0;i<4;i++)ico(flag,0x8b928b,Math.sin(i*1.57)*.213,.049,Math.cos(i*1.57)*.213,.212,.183,.206);
    bake(flag);
  }
  strip(0,0,.071,2*Z,0xfff9ec,.95);
  return area;
}
