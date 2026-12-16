import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const TAU=2*Math.PI, clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
export function seeded(seed=723) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const cache=new Map();
function geometry(key,build) {
  if(!cache.has(key))cache.set(key,build());
  return cache.get(key);
}
export function group(parent,x=0,y=0,z=0) {
  const g=new T.Group();parent?.add(g);g.position.set(x,y,z);return g;
}
const matte=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
export function shape(p,geo,color,x,y,z,w=1,h=1,d=1) {
  const m=new T.Mesh(geo,matte);m.position.set(x,y,z);m.scale.set(w,h,d);
  m.userData.tint=new T.Color(color);p.add(m);return m;
}
export const box=(p,c,x,y,z,w,h,d,r=0)=>shape(p,geometry('box'+r,()=>r?new RoundedBoxGeometry(1,1,1,1,r):new T.BoxGeometry()),c,x,y,z,w,h,d);
export const rock=(p,c,x,y,z,w,h,d,detail=0)=>shape(p,geometry('rock'+detail,()=>new T.DodecahedronGeometry(1,detail)),c,x,y,z,w,h,d);
export const ico=(p,c,x,y,z,w,h,d,detail=0)=>shape(p,geometry('ico'+detail,()=>new T.IcosahedronGeometry(1,detail)),c,x,y,z,w,h,d);
export const tube=(p,c,x,y,z,a,b,h,n=8)=>shape(p,geometry('cy'+[a,b,h,n],()=>new T.CylinderGeometry(a,b,h,n)),c,x,y,z);
export function branch(p,c,start,end,r1,r2=r1,n=7){
  const a=new T.Vector3(...start),b=new T.Vector3(...end),v=b.clone().sub(a);
  const m=tube(p,c,...a.lerp(b,.5).toArray(),r2,r1,v.length(),n);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;
}
export function patch(p,c,points,z,depth=.04,bevel=.008){
  const outline=new T.Shape(points.map(q=>new T.Vector2(...q)));
  return shape(p,new T.ExtrudeGeometry(outline,{depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1}),c,0,0,z);
}
// Bake the rigid pieces of each bone or scenery layer into a single draw call.
export function bake(p,shadow=true,receive=true) {
  const pos=[],col=[],norm=[],inv=new T.Matrix4(),m=new T.Matrix4(),v=new T.Vector3(),normal=new T.Matrix3();
  p.updateWorldMatrix(true,true);inv.copy(p.matrixWorld).invert();
  p.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry,{position,normal:ns,color}=g.attributes,cc=o.userData.tint;
    m.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(m);
    for(let i=0;i<(g.index?.count??position.count);i++){
      const k=g.index?g.index.getX(i):i;
      v.fromBufferAttribute(position,k).applyMatrix4(m);
      pos.push(v.x,v.y,v.z);
      v.fromBufferAttribute(ns,k).applyNormalMatrix(normal);
      norm.push(v.x,v.y,v.z);
      if(color)col.push(color.getX(k),color.getY(k),color.getZ(k));else col.push(cc.r,cc.g,cc.b);
    }
  });
  const g=new T.BufferGeometry();
  for(const [k,a] of [['position',pos],['normal',norm],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
  const obj=new T.Mesh(g,matte);obj.castShadow=shadow;obj.receiveShadow=receive;
  p.clear();p.add(obj);return obj;
}
export function surface(p,vs,colors,lit=true) {
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const obj=new T.Mesh(geo,lit?matte:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  p.add(obj);obj.receiveShadow=lit;return obj;
}
