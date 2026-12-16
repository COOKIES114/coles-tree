import test from 'node:test';
import assert from 'node:assert/strict';
import {Fight,initial,place,limit,arrange} from '../src/sim.js';
import {presets} from '../src/presets.js';
import {actor} from '../src/cast.js';
import {villains,dress} from '../src/roster.js';
function simulate(setup,rule,swing){
  const fight=new Fight(setup,()=>{},rule);
  if(swing){assert.ok(fight.swing());assert.ok(!fight.swing())}
  fight.hit(fight.cole,fight.foes[0]);
  while(fight.remaining&&fight.time<145)fight.step(1/90);
  assert.equal(fight.remaining,0,'battle must finish');
  assert.equal(fight.kos,setup.filter(u=>u.type!=="cole").length);
  assert.equal(fight.cole.dead,false);
  for(const unit of fight.units)for(const key of ['x','z','y','vx','vz','tilt'])assert.ok(Number.isFinite(unit[key]),key);
}
test('rig joints and all costume attachments',()=>{
  for(const type of ['cole','bird','heavy','goblin']){
    const model=actor(type);
    assert.equal(model.head.name,'head');assert.equal(model.legs[1].name,'leg1');assert.equal(model.arms[0].name,'arm-1');
    villains.forEach(([,t],i)=>{if(t===type)dress(model,i)});
    assert.equal(actor(type).head.children.length,1);
  }
});
test('the sample battle completes and leaves the original formation intact',()=>{
  const a=sample();simulate(a,-1,false);assert.deepEqual(a,sample());
});
for(let i=-1;i<presets.length;i++){
  test('infinite health, lone enemy and full crowd in '+(presets[i]?.[1]||'Classic'),()=>{
    for(const type of ['bird','goblin']){
      const a=sample().slice(0,1);
      place(a,type);simulate(a,i,false);
      while(a.length<=limit)place(a,type);
      assert.equal(place(a,type),null);arrange(a);simulate(a,i,false);simulate(a,i,true);
    }
  });
}
test('Cole has articulated arms and legs with independent joints',()=>{
  const cole=actor('cole');
  for(let i=0;i<2;i++){
    assert.equal(cole.elbows[i].parent,cole.arms[i]);
    assert.equal(cole.knees[i].parent,cole.legs[i]);
  }
});
test('position rewind, linked guards, giant and three decoys',()=>{
  const battle=new Fight(sample(),undefined,3);
  for(let i=0;i<53;i++)battle.step(1/90);
  assert.ok(battle.cole.x>battle.origin.x+.65);
  battle.step(1/90);
  assert.ok(Math.abs(battle.cole.x-battle.origin.x)<.05);
  const links=new Fight(sample(),undefined,6);
  links.hit(links.foes[0],links.cole);
  assert.ok(!links.foes[0].guard&&!links.foes[0].dead);
  const single=new Fight(sample().slice(0,2),undefined,12);
  single.step(1/90);
  assert.ok(single.giant.size>1);
  const clones=new Fight(sample(),undefined,10);
  assert.equal(clones.decoys.length,3);assert.equal(clones.remaining,sample().length-1);
});

import {profiles,isGuest} from '../src/profiles.js';
import {check,formation,X,Z,sample} from '../src/field.js';
test('every guest has an articulated body, an ability, and finite airborne joints',()=>{
  for(const id of Object.keys(profiles).map(Number)){
    assert.ok(isGuest(id));
    const a=actor('guest',id),battle=new Fight([sample()[0],{x:2,z:1,type:'guest',id}]);
    const u=battle.foes[0];
    assert.ok(battle.has(id));assert.equal(a.arms.length,2);
    for(let i=0;i<1600&&!u.dead;i++)battle.step(1/90);
    assert.ok(u.dead);
    for(let i=0;i<190;i++)battle.step(1/90);
    u.doll.pose(a,u);
    for(const p of u.doll.parts){
      assert.ok(p.pos.toArray().every(Number.isFinite));assert.ok(p.pos.y>=p.r-.001);
    }
  }
});
test('Crowds and every formation fit their deployment zones',()=>{
  const a=[];
  for(let i=0;i<8;i++)place(a,'cole');
  for(let i=0;i<48;i++)place(a,'heavy');
  assert.equal(a.length,56);
  for(const kind of ['wedge','line','column','scatter']){
    formation(a,kind);
    a.forEach(({type,x,z},i)=>assert.equal(check(a,type,x,z,i),'',kind+' at '+x+', '+z));
  }
  assert.ok(check([], 'bird',-2,0));
  assert.ok(check([], 'cole',-X-1,Z));
  simulate(a,-1,false);
});
test('even multiple Coles stay invincible and follow input',()=>{
  const fight=new Fight([{type:'goblin',x:12,z:4},{type:'cole',x:-6,z:-1},{type:'cole',x:-3,z:4}]);
  for(const c of fight.heroes){fight.hit(c,fight.foes[0]);assert.ok(!c.dead)}
  fight.control={x:-1,z:0};
  for(let i=0;i<50;i++)fight.step(1/90);
  assert.ok(fight.cole.x< -7);
  assert.equal(actor('cole').laptop.children[0].name,'School Chromebook');
});

test('empty opening and a multi-hit fight with a complete elimination record',()=>{
  assert.deepEqual(initial(),[]);
  const match=new Fight([{type:'cole',x:-7,z:0},{type:'guest',id:4,x:5,z:0}]);
  match.hit(match.foes[0],match.cole);
  assert.equal(match.remaining,1);
  while(match.remaining&&match.time<30)match.step(1/90);
  assert.ok(match.time>4);
  assert.deepEqual(match.eliminations.map(u=>u.id),[4]);
});
test('all 13 roster choices can fight together and appear once in the report',()=>{
  const layout=[{type:'cole',x:-7,z:0}];
  presets.forEach((preset,id)=>place(layout,isGuest(id)?'guest':villains[id][1],id));
  formation(layout,'wedge');
  const battle=new Fight(layout);
  while(battle.remaining&&battle.time<145)battle.step(1/90);
  assert.equal(battle.remaining,0);
  assert.equal(battle.heroes[0].dead,false);
  assert.deepEqual(new Set(battle.eliminations.map(u=>u.id)),new Set(presets.keys()));
});
