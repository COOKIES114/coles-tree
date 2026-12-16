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
  while(fight.remaining&&fight.time<35)fight.step(1/90);
  assert.equal(fight.remaining,0,'battle must finish');
  assert.equal(fight.kos,setup.filter(u=>u.type!=="cole").length);
  assert.equal(fight.cole.dead,false);
  for(const unit of fight.units)for(const key of ['x','z','y','vx','vz','tilt'])assert.ok(Number.isFinite(unit[key]),key);
}
test('rig joints and all costume attachments',()=>{
  for(const type of ['cole','tree','goblin']){
    const model=actor(type);
    assert.equal(model.head.name,'head');assert.equal(model.legs[1].name,'leg1');assert.equal(model.arms[0].name,'arm-1');
    villains.forEach(([,t],i)=>{if(t===type)dress(model,i)});
    assert.equal(actor(type).head.children.length,1);
  }
});
test('the default battle completes and leaves the original formation intact',()=>{
  const a=initial();simulate(a,-1,false);assert.deepEqual(a,initial());
});
for(let i=-1;i<presets.length;i++){
  test('infinite health, lone enemy and full crowd in '+(presets[i]?.[1]||'Classic'),()=>{
    for(const type of ['tree','goblin']){
      const a=initial().slice(0,1);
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
  const battle=new Fight(initial(),undefined,3);
  for(let i=0;i<53;i++)battle.step(1/90);
  assert.ok(battle.cole.x>battle.origin.x+.65);
  battle.step(1/90);
  assert.ok(Math.abs(battle.cole.x-battle.origin.x)<.05);
  const links=new Fight(initial(),undefined,6);
  links.hit(links.foes[0],links.cole);
  assert.ok(!links.foes[0].guard&&!links.foes[0].dead);
  const single=new Fight(initial().slice(0,2),undefined,12);
  single.step(1/90);
  assert.ok(single.giant.size>1);
  const clones=new Fight(initial(),undefined,10);
  assert.equal(clones.decoys.length,3);assert.equal(clones.remaining,initial().length-1);
});
