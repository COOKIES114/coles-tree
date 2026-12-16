// The flock cocks one wing beside a cupped ear before lunging.
import {group,box,ico,rock,tube,branch} from './shapes.js';
const red=0xe6332c, dark=0xa1202c, ink=0x35182a, gold=0xffab25;
function face(h){
  ico(h,red,0,0,0,.472,.404,.415,2);
  for(const s of [-1,1]){
    const ear=group(h,s*.446,.02,-.01);ear.rotation.z=-s*.23;
    ico(ear,0xfd8b63,0,0,0,.122,.19,.091,1);
    ico(ear,0xb33831,0,.01,.064,.074,.124,.047,1);
    ico(ear,0xf3724b,-.013*s,-.022,.093,.043,.075,.028);
    const eye=group(h,s*.167,.037,.354);eye.rotation.y=s*.29;
    ico(eye,0xffebc3,0,0,0,.14,.09,.06,1);
    ico(eye,ink,-s*.033,0,.056,.042,.069,.021,1);
    ico(eye,0xfffaed,-s*.041,.022,.074,.013,.015,.009);
    box(eye,ink,0,.095,.047,.316,.096,.084,.16).rotation.z=s*.33;
    for(let i=0;i<3;i++)ico(h,dark,s*(.287+.044*i),-.077-.032*(i%2),.279-.045*i,.022,.022,.027);
  }
  // Broad two-piece bill and a swept, scalloped comb.
  ico(h,0xd9671e,0,-.147,.426,.146,.063,.142,1);
  ico(h,ink,0,-.112,.456,.164,.026,.155,1);
  ico(h,gold,0,-.071,.439,.178,.065,.18,1);
  for(let k=0;k<3;k++){
    const c=rock(h,k===1?0xff5139:0xc11e29,(k-1)*.091,.394-.037*k,.077-.096*k,.098,.173-.016*k,.104,1);
    c.rotation.x=-.51;c.rotation.z=-.45;
  }
}
function wing(a,s){
  ico(a,dark,0,-.157,-.032,.123,.218,.196,1);
  for(let i=-1;i<=1;i++){
    const tip=rock(a,i?0xce222d:0xfa4931,s*.065,-.328+.034*i*i,.117*i,.071,.166,.089);
    tip.rotation.x=-i*.18;
  }
}
function foot(l,s){
  tube(l,0xe58a21,0,-.129,0,.055,.044,.26,7);
  for(let i=-1;i<2;i++)branch(l,gold,[0,-.259,-.03],[i*.106,-.268,.158-.051*i*i],.055,.041,7);
}
export function bird(body,head,arm,leg){
  rock(body,0xcd2530,0,.599,-.018,.412,.392,.413,1);
  ico(body,0xff754f,0,.529,.18,.322,.281,.237,1);
  for(const s of [-1,1]){
    wing(arm(s,.377,.781),s);
    foot(leg(s,.159,.318),s);
    rock(body,dark,.117*s,.723,-.394,.089,.233,.1).rotation.x=-.92;
  }
  face(head(1.026));
}
