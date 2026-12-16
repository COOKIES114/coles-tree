import {guest} from './guests.js';
import {isGuest} from './profiles.js';
import {chromebook} from './chromebook.js';
import * as T from 'three';
import {shape,group,box,ico,rock,tube,branch,bake,patch,TAU} from './shapes.js';
const ink=0x2b1b29, white=0xfff7dc,skin=0xffb680, gold=0xffc72a,grass=0x79aa54;
const sides=[-1,1];
function eyes(g,y,z,x,w,h,tilt,pupil=ink,eye=white,brow=ink) {
  for(const s of sides){
    const a=group(g,s*x,y,z);a.rotation.z=s*tilt;
    box(a,eye,0,0,0,w,h,.065,.21);
    box(a,pupil,-s*.018,0,.034,w*.45,h*.92,.048,.28);
    box(a,white,-s*.03,h*.23,.062,.022,.025,.009,.3);
    box(a,brow,0,h*.5,.041,w*1.32,h*.29,.09,.11).rotation.z=s*.085;
  }
}
// Faceted cross-sections let the silhouette taper through the shoulders, waist and jaw.
function profile(g,tint,rows,n=10){
  const pos=[],geo=new T.BufferGeometry();
  const point=([y,w,d,z=0,x=0],k)=>{
    const angle=(k+.5)*TAU/n;
    return [x+w*Math.sin(angle),y,z+d*Math.cos(angle)];
  };
  for(let k=0;k<n;k++){
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      pos.push(...point(a,k),...point(a,k+1),...point(b,k),...point(b,k),...point(a,k+1),...point(b,k+1));
    }
    for(const i of [0,rows.length-1]){
      const r=rows[i];pos.push(r[4]||0,r[0],r[3]||0,...point(r,k),...point(r,k+1));
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
  shape(g,geo,tint,0,0,0);
}
function cole(body,head,arm,leg){
  const tan=0xeda474,shade=0xd38858,denim=0x375783,hood=0x75412a;
  profile(body,denim,[[1.397,.31,.18],[1.61,.343,.2],[1.75,.28,.176]]);
  profile(body,hood,[[1.58,.328,.222],[1.82,.296,.193],[2.08,.381,.236],[2.36,.561,.294],[2.54,.566,.223],[2.668,.212,.17]],12);
  tube(body,0x553427,0,1.642,0,.342,.352,.094,12).scale.z=.676;
  patch(body,0x895237,[[-.214,1.703],[.214,1.703],[.129,1.86],[-.129,1.86]],.197,.021,.003);
  rock(body,0x613825,0,2.466,-.224,.441,.344,.238,1);
  profile(body,tan,[[2.52,.206,.174],[2.786,.155,.142],[2.894,.139,.146]]);
  for(const s of sides){
    rock(body,0x79442d,.237*s,2.36,.136,.293,.178,.167,1).rotation.z=s*.124;
    branch(body,0x875034,[0,2.529,.247],[.337*s,2.687,-.087],.087,.154,8);
    branch(body,0xffdfaa,[.119*s,2.561,.271],[.131*s,2.193,.312],.011);
    tube(body,0xe1a744,.131*s,2.191,.312,.016,.016,.058);
    const a=arm(s,.547,2.448),l=leg(s,.168,1.531);
    // Separate elbows and knees allow the guard and the punch to share one rig.
    ico(a,tan,0,0,0,.219,.211,.241,1);
    profile(a,tan,[[-.49,.131,.137],[-.301,.17,.183],[-.098,.159,.166],[.02,.156,.145]]);
    ico(a,0xf0a875,.038*s,-.255,.062,.157,.221,.154,1).rotation.z=-s*.051;
    ico(a,0xe49a6a,.031*s,-.24,-.097,.154,.221,.137,1);
    const f=group(a,0,-.463,0);f.name='elbow'+s;
    profile(f,tan,[[-.424,.112,.112],[-.226,.151,.147],[-.125,.152,.174],[0,.131,.133],[.082,.071,.071]]);
    tube(f,0x503224,0,-.398,0,.147,.139,.068,9);
    box(f,tan,0,-.549,.012,.236,.254,.272,.29);
    box(f,shade,-.103*s,-.498,.074,.082,.163,.124,.25);
    for(let j=0;j<4;j++)box(f,0xf2ae76,(j-1.5)*.051,-.585,.12,.05,.126,.071,.18);
    profile(l,denim,[[-.662,.127,.138],[-.562,.137,.147],[-.229,.171,.186],[0,.155,.176]],9);
    const k=group(l,0,-.615,0);k.name='knee'+s;
    profile(k,0x354f78,[[-.698,.1,.102],[-.339,.128,.149,-.024],[-.168,.132,.153,-.023],[.022,.128,.141]],9);
    tube(k,0x5277a0,0,-.632,0,.129,.126,.101,9);
    tube(k,0xfff9ec,0,-.745,0,.102,.093,.155,10);
    tube(k,0xe3dfd4,0,-.712,0,.106,.106,.022,10);
    box(k,0x53311e,0,-.874,.06,.265,.081,.482,.188);
    box(k,0x89502d,0,-.805,.154,.268,.145,.317,.292);
    box(k,0x794428,0,-.815,-.091,.243,.085,.136,.21);
    for(let j=0;j<2;j++)for(let i=-1;i<=1;i++)rock(k,0x3b231a,.061*i,-.734,.118+j*.069,.016,.008,.022);
    for(const side of sides){
      branch(k,0x68391f,[side*.106,-.779,-.131],[side*.126,-.807,.093],.019);
      rock(k,0xbc8347,side*.128,-.795,.071,.014,.025,.025);
    }
  }
  const h=head(2.956);
  profile(h,tan,[[-.239,.119,.139,.038],[-.196,.171,.181,.019],[-.052,.197,.211,.011],[.149,.202,.214],[.241,.145,.152]],10);
  for(const s of sides){
    ico(h,tan,s*.197,-.016,-.016,.047,.079,.046,1);
    box(h,white,s*.087,-.002,.218,.102,.041,.016,.046);
    box(h,0x263540,s*.074,-.002,.229,.033,.044,.014,.058);
    box(h,0x67411f,s*.091,.039,.225,.135,.031,.025,.093).rotation.z=s*.191;
    box(h,0xba781d,s*.186,.104,0,.042,.172,.207,.19);
  }
  ico(h,0xe69762,0,-.052,.219,.036,.057,.047);
  box(h,0x663e2b,.004,-.139,.206,.107,.014,.014,.16).rotation.z=.071;
  // Rounded golden curls in staggered layers, clear of the eyebrows.
  ico(h,0xd3901e,0,.165,-.033,.243,.189,.24,1);
  for(let row=0;row<3;row++){
    const n=[13,10,6][row];
    for(let k=0;k<n;k++){
      const a=TAU*(k+.39*row)/n,front=Math.cos(a),r=[.209,.17,.091][row];
      const size=.081+.016*Math.cos(k*2.6+row);
      const x=r*Math.sin(a),y=.122+.091*row+.054*front+.013*Math.sin(k*5),z=r*front-.012;
      rock(h,[0xffc237,0xf5ac1b,0xffd55c,0xe89718,0xffbf23][(k*3+row)%5],x,y,z,
        size*1.12,size*1.13,size*1.17,0).rotation.z=a;
      if(front>.1)ico(h,0xffda65,x-.016,y+size*.52,z+.06,size*.61,size*.48,size*.54);
    }
  }
  rock(h,0xffcc42,0,.369,.01,.111,.089,.117);

}
function goblin(body,head,arm,leg){
  box(body,0x5d4561,0,.752,0,.62,.583,.457,.219);
  box(body,0x472332,0,.563,0,.681,.138,.476,.1);
  box(body,0xffb922,0,.559,.25,.16,.109,.069,.094);
  box(body,0x4f3e57,0,.448,0,.672,.149,.515,.1);
  box(body,0xbe7438,0,.81,.225,.115,.637,.055,.15).rotation.z=.873;
  for(const s of sides){
    const a=arm(s,.343,.927),l=leg(s,.16,.467);
    box(a,grass,0,-.209,0,.234,.546,.264,.19);
    box(a,0x442634,0,-.368,0,.27,.154,.289,.144);
    box(a,0xca773a,0,-.339,0,.28,.036,.299,.11);
    box(a,0x83b760,0,-.552,.019,.308,.298,.31,.204);
    box(l,0x598e27,0,-.179,0,.228,.368,.256,.15);
    box(l,0x442530,0,-.359,.044,.251,.207,.358,.17);
    box(l,0x874632,0,-.276,.013,.264,.081,.298,.069);
  }
  const h=head(1.285);
  box(h,grass,0,0,0,.917,.721,.786,.254);
  for(const s of sides){
    const ear=group(h,.369*s,.002,0);ear.scale.x=s;
    patch(ear,grass,[[0,.076],[.462,.264],[.367,-.069],[.124,-.168],[-.014,-.12]],-.116,.198,.016);
    patch(ear,0x487930,[[.09,.05],[.388,.18],[.307,-.035],[.149,-.109]],.089,.014,.005);
    if(s===-1) {
      const hoop=new T.TorusGeometry(.081,.02,5,10);
      const ring=new T.Mesh(hoop);ring.position.set(.237,-.141,.091);ring.userData.tint=new T.Color(0xffb520);ear.add(ring);
    }
  }
  box(h,0x92bd63,0,-.224,.273,.661,.304,.379,.245);
  eyes(h,.025,.389,.202,.22,.159,.246,ink,0xffef97,0x263b23);
  box(h,0x588e3f,0,-.054,.437,.173,.124,.146,.295);
  box(h,ink,0,-.213,.466,.456,.073,.024,.26);
  for(const s of sides)tube(h,white,s*.164,-.19,.484,.009,.051,.167,5).rotation.z=s*.137;
  for(let k=0;k<4;k++){
    const spike=tube(h,k===0?0x984968:0x833d58,0,.394,.201-k*.169,.01,.169,.382-k*.021,5);
    spike.rotation.x=-.36-k*.158;
  }
}
function tree(body,head,arm,leg){
  const bark=0x814c32,light=0xaa7045,dark=0x562921;
  tube(body,bark,0,.739,0,.476,.554,.751,9);
  for(const s of sides){
    const a=arm(s,.508,1.457),l=leg(s,.273,.604);
    branch(a,light,[0,0,0],[s*.256,-.42,.077],.17,.142);
    branch(a,bark,[s*.251,-.393,.07],[s*.203,-.84,.184],.151,.189);
    branch(a,bark,[s*.194,-.513,.091],[s*.561,-.252,.01],.092,.045);
    rock(a,0x749b42,.552*s,-.242,.017,.2,.102,.164).rotation.z=s*.512;
    box(a,0x71391e,s*.205,-.87,.197,.368,.334,.395,.159);
    for(let k=0;k<3;k++)box(a,light,s*(.094+.111*k),-.94,.361,.097,.259,.164,.137);
    tube(l,0x713921,0,-.256,0,.166,.229,.49);
    box(l,bark,0,-.462,.036,.439,.281,.532,.16);
    for(let k=0;k<3;k++)branch(l,light,[s*(k-1)*.147,-.427,.151],[s*(k-1)*.21,-.554,.479-Math.abs(k-1)*.092],.123,.056);
  }
  const h=head(1.533);
  box(h,light,0,-.051,0,1.065,1.284,.958,.174);
  for(const s of sides) {
    box(h,bark,s*.487,-.064,.051,.148,1.28,.711,.12).rotation.z=-s*.055;
    branch(h,bark,[s*.32,.14,0],[s*.866,.613,-.066],.168,.105);
    branch(h,light,[s*.841,.59,-.07],[s*1.052,1.14,-.083],.122,.061);
    branch(h,bark,[s*.955,.884,-.045],[s*1.221,.916,-.035],.078,.045);
    const knot=rock(h,dark,s*.536,-.303,.058,.077,.178,.135);knot.rotation.x=-.265;
    rock(h,0xe4934d,s*.583,-.303,.058,.045,.119,.085).rotation.x=-.265;
    for(let k=0;k<3;k++){
      const x=s*(.12+k*.118);
      patch(h,bark,[[x,.19],[x+.047,.584],[x-.01,.542]],.477,.008,0);
      patch(h,bark,[[x,-.351-k*.063],[x+.037,-.697],[x-.029,-.679]],.474,.007,0);
    }
    box(h,0x6f381d,.374*s,-.017,.483,.082,.39,.068,.09).rotation.z=s*.09;
  }
  eyes(h,.039,.491,.225,.25,.179,.32,0x341b18,0xffcf24,0x48251c);
  box(h,bark,0,-.081,.529,.188,.144,.15,.21);
  patch(h,0x412024,[[-.354,-.259],[-.215,-.201],[-.076,-.257],[.074,-.19],[.196,-.23],[.336,-.194],[.243,-.329],[.082,-.304],[-.086,-.362],[-.217,-.29],[-.308,-.332]],.489,.023,.006);
  // Faceted overlapping foliage. Keep the eyes visible from the high camera.
  for(const [x,y,z,r,c] of [
    [0,.667,-.077,.799,0x347347],[-.547,.653,.021,.526,0x4b884d],[.582,.744,.034,.579,0x639549],
    [-.299,1.131,-.058,.653,0x77a341],[.299,1.153,-.212,.535,0x91b84a],
    [-.085,.756,.315,.48,0x68983b],[-.704,1.029,-.056,.326,0x7fa640],[.289,1.038,.287,.358,0x91b24c]
  ])rock(h,c,x,y,z,r,r*.822,r*.813).rotation.y=y*4;
  for(const s of sides)rock(h,0xaccc64,.24*s,1.6,0,.251,.096,.137).rotation.z=s*.613;
}
const models={cole,goblin,tree},templates=new Map();
export function actor(type,id){
  if(isGuest(id))type=id;
  if(!templates.has(type)){
    const g=group(),bones=[];
    const bone=(n,x,y,z)=>{let b=group(g,x,y,z);b.name=n;bones.push(b);return b};
    const body=bone('body',0,0,0);
    const make=isGuest(type)?guest.bind(null,type):models[type];
    make(body,y=>bone('head',0,y,0),(s,x,y)=>bone('arm'+s,s*x,y,0),(s,x,y)=>bone('leg'+s,s*x,y,0));
    for(const b of bones){
      const joints=b.children.filter(child=>child.name);
      for(const j of joints){b.remove(j);bake(j)}
      bake(b);
      for(const j of joints)b.add(j);
    }
    templates.set(type,g);
  }
  const puppet=templates.get(type).clone(),root=group(),pivot=group(root);
  const mid=isGuest(type)?1.32:{cole:1.615,goblin:.81,tree:1.41}[type];
  pivot.position.y=mid;puppet.position.y=-mid;pivot.add(puppet);
  const [body,head,leftArm,leftLeg,rightArm,rightLeg]=['body','head','arm-1','leg-1','arm1','leg1'].map(name=>puppet.getObjectByName(name));
  const elbows=[-1,1].map(s=>puppet.getObjectByName('elbow'+s));
  const knees=[-1,1].map(s=>puppet.getObjectByName('knee'+s));
  const laptop=type==='cole'?chromebook(elbows[0]):null;
  return {root,pivot,body,head,mid,elbows,knees,laptop,arms:[leftArm,rightArm],legs:[leftLeg,rightLeg]};
}
