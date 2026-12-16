import {group,box,ico,rock,tube,patch,branch} from './shapes.js';
import {profiles} from './profiles.js';
const dark=0x221c23,white=0xfffaf0;
export function guest(id,body,head,arm,leg){
  const p=profiles[id],{skin,hair,top,pants,style,width:w=1}=p;
  const coat=group(body);coat.scale.set(w,1,w);
  tube(coat,pants,0,1.27,0,.31,.299,.22,10).scale.z=.71;
  tube(coat,top,0,1.665,0,.402,.337,.738,10).scale.z=.68;
  ico(coat,top,0,2,0,.451,.166,.275,1);
  tube(body,skin,0,2.156,0,.136,.142,.267,10);
  const h=head(2.462);
  ico(h,skin,0,.014,0,.253,.312,.248,1);
  rock(h,skin,0,-.102,.04,.219,.218,.212,1);
  for(const s of [-1,1]){
    const a=arm(s,.39*w,1.987),l=leg(s,.169*w,1.304);
    const short=style==='quarterzip';
    ico(a,top,0,0,0,.142,.143,.149,1);
    tube(a,top,0,short?-.252:-.389,0,.141,.105,short?.538:.799,9);
    if(short)tube(a,skin,0,-.642,0,.107,.082,.292,9);
    box(a,skin,0,-.856,.036,.187,.24,.212,.31);
    tube(l,pants,0,-.57,0,.164,.118,1.18,10);
    box(l,0x282634,0,-1.19,.058,.247,.192,.421,.241);
    ico(h,skin,.239*s,-.022,0,.053,.086,.047,1);
    box(h,white,.094*s,.02,.228,.112,.039,.019,.13);
    box(h,p.eyes??0x443737,s*.089,.022,.242,.044,.047,.016,.17);
    box(h,hair,.099*s,.076,.224,.146,.036,.033,.13).rotation.z=s*(p.brow??.074);
  }
  ico(h,skin,0,-.042,.245,.054,.087,.068);
  box(h,0x803e38,0,-.144,.24,.137,.017,.013,.12);
  ico(h,hair,0,.207,-.041,.264,.137,.251,1);
  for(const s of [-1,1])rock(h,hair,.201*s,.132,-.048,.067,.132,.167);
  if(style==='quarterzip'){
    tube(coat,top,0,2.137,0,.201,.225,.128,10);
    box(coat,0xe1c595,0,2,.27,.016,.263,.013);
    tube(coat,0xffcb67,0,1.878,.273,.024,.024,.043);
    box(coat,0xda362d,.18,1.91,.233,.1,.105,.018,.16).rotation.z=.785;
    for(let i=0;i<6;i++)rock(h,i%2?0xa69d98:0xb9b2ac,(i-2.5)*.071,.27-.01*i,.1,.098,.085,.119).rotation.z=.28;
    h.rotation.z=.09;
  }
  if(style==='part'){
    // Plain grey jacket, swept fringe and narrow moustache.
    patch(coat,0xcdcec4,[[-.223,2.081],[0,1.736],[.223,2.081]],.263,.013);
    patch(coat,dark,[[-.065,2.08],[0,2.021],[.065,2.08],[.043,1.873],[0,1.775],[-.041,1.873]],.281,.01);
    for(const s of [-1,1]){
      patch(coat,0x686f68,[[0,1.686],[s*.131,2.103],[s*.243,1.985],[s*.152,1.933],[s*.206,1.875]],.269,.014);
      for(let j=0;j<3;j++)ico(coat,0xc3c1b1,s*.070,1.655-.107*j,.247,.02,.02,.014);
    }
    tube(coat,0x38312a,0,1.425,0,.363,.363,.077,11).scale.z=.722;
    box(coat,0xc1b8a3,0,1.422,.264,.117,.08,.018,.12);
    rock(h,0x1f1c20,.064,.212,.15,.212,.099,.112,1).rotation.z=-.39;
    rock(h,0x342b28,-.16,.206,.122,.093,.084,.106).rotation.z=.357;
    box(h,dark,0,-.111,.257,.095,.062,.021,.07);
  }
  if(style==='wrap'){
    tube(coat,top,0,1.119,.014,.351,.428,.632,10).scale.z=.769;
    for(const s of [-1,1]){
      box(coat,0xfffaf1,s*.163,1.74,.245,.142,1.02,.073,.09).rotation.z=s*.088;
      branch(h,hair,[s*.188,.014,.107],[s*.108,-.251,.181],.052,.118,7);
      rock(h,0x241e1f,.065*s,-.124,.245,.082,.039,.047).rotation.z=-s*.33;
    }
    rock(h,0x352e32,0,-.31,.186,.193,.252,.131,1);
    for(let j=-3;j<=3;j++)ico(h,j%2?0x4c4440:0x312829,j*.04,-.38+.01*j*j,.267,.04,.136,.047);
    ico(h,0xf0e7db,0,.249,-.032,.302,.208,.29,1);
    for(let i=0;i<4;i++){
      const band=tube(h,i%2?0xfffcf2:0xe6ddce,0,.162+.058*i,0,.29-.009*i,.295-.009*i,.082,13);
      band.rotation.z=.17+.08*i;
    }
    box(h,0xe4d9c9,-.257,-.11,-.113,.115,.664,.166,.07).rotation.z=-.194;
  }
  if(style==='writer'){
    // Fictional diary keeper.
    rock(h,hair,0,.051,-.149,.293,.372,.237,1);
    for(const s of [-1,1]){
      rock(h,hair,.233*s,-.089,-.077,.095,.277,.167,1);
      rock(h,hair,.13*s,.179,.131,.157,.106,.114,1).rotation.z=-s*.456;
      branch(coat,white,[s*.157,2.116,.175],[0,1.958,.272],.044,.04);
    }
    rock(h,0xe6aa2d,.225,.196,.13,.066,.048,.044);
    const book=group(coat,0,1.612,.286);book.rotation.z=-.14;
    box(book,0xdb6249,0,0,0,.402,.509,.122,.052);
    box(book,0xffe2a0,0,.076,.068,.25,.092,.01);
    box(book,0xfbba44,-.157,0,.068,.035,.501,.017);
  }
  if(style==='tux'){
    patch(coat,white,[[-.191,2.118],[0,1.611],[.191,2.118]],.266,.009);
    for(const s of [-1,1]){
      patch(coat,0x383846,[[s*.024,1.629],[s*.198,2.112],[s*.279,1.991],[s*.162,1.939],[s*.22,1.881]],.28,.016);
      patch(coat,0x13111a,[[0,2.034],[s*.134,2.111],[s*.125,1.961]],.298,.04);
      ico(h,0xcefbff,s*.248,-.08,.025,.027,.027,.028);
      box(h,hair,.064*s,-.112,.24,.1,.018,.017,.08).rotation.z=-s*.17;
    }
    box(coat,0x292835,0,2.036,.334,.066,.071,.039,.22);
    for(const y of [1.794,1.865,1.936])ico(coat,dark,0,y,.286,.014,.015,.015);
    rock(h,hair,0,-.226,.16,.132,.079,.076,1);
    for(let j=0;j<10;j++)rock(h,hair,(j-4.5)*.044,.239+Math.cos(j*.71)*.022,.146,.048,.051,.037);
  }
  if(style==='tie'){
    patch(coat,white,[[-.172,2.096],[0,1.643],[.172,2.096]],.266,.009);
    patch(coat,0xb41f2c,[[-.051,2.056],[.051,2.056],[.032,1.973],[.059,1.71],[0,1.614],[-.059,1.71],[-.032,1.973]],.278,.013);
    for(const s of [-1,1]){
      patch(coat,0x333949,[[s*.011,1.585],[s*.181,2.108],[s*.269,1.998],[s*.168,1.944],[s*.228,1.867]],.275,.013);
      box(h,0x685753,s*.094,.077,.238,.137,.026,.017,.103).rotation.z=.141*s;
      box(h,0xb47259,s*.104,-.038,.228,.097,.011,.01).rotation.z=s*.111;
    }
    for(let i=0;i<5;i++)rock(h,i%2?0xd8d5d6:0xe6e2df,(i-2)*.074,.261+.029*Math.cos(i),.099,.111,.064,.131,1).rotation.z=-.24;
    box(coat,0xe6ddbf,.222,1.983,.291,.053,.041,.017).rotation.z=.63;
  }
  if(style==='listener'){
    h.scale.set(1.43,1.26,1.24);
    for(const s of [-1,1]){
      box(h,0x3b1d16,s*.111,.112,.223,.166,.059,.05,.23).rotation.z=s*.293;
      ico(h,0xe88457,s*.291,.025,-.018,.109,.18,.073,1);
      ico(h,0xad4834,s*.306,.03,.034,.063,.133,.041,1);
    }
    for(let i=-1;i<=1;i++)rock(h,0xe34026,i*.092,.293,.035,.083,.156-Math.abs(i)*.047,.122).rotation.z=-i*.38;
    const hand=group(h,-.46,-.033,-.057);hand.rotation.z=.31;
    ico(hand,0xe39a67,0,0,0,.111,.119,.065,1);
    for(let i=0;i<4;i++)ico(hand,0xe79e73,(i-1.5)*.054,.116,0,.035,.131,.051,1);
    ico(hand,0xd68152,.114,.016,.06,.046,.112,.057).rotation.z=-.53;
  }
  if(style==='broad'){
    h.scale.set(1.23,1.04,1.14);
    ico(coat,top,0,1.618,.034,.456,.505,.368,1);
    rock(h,hair,0,-.215,.16,.148,.084,.087,1);
    for(const s of [-1,1]){
      box(h,hair,.064*s,-.112,.24,.102,.023,.017,.08).rotation.z=-s*.15;
      ico(h,0xe2f8ff,s*.25,-.077,.027,.023,.026,.021);
      branch(coat,0xf9c969,[s*.121,2.119,.259],[0,1.804,.378],.015,.017);
    }
    tube(coat,0xffc84c,0,1.785,.403,.055,.055,.019,11).rotation.x=1.57;
    tube(coat,0xc79057,.212,1.647,.373,.049,.039,.123,10);
    rock(coat,0xff96ae,.212,1.748,.38,.062,.071,.044);
    ico(coat,0xf04152,.212,1.814,.38,.023,.03,.024);
  }
}
