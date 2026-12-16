import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,limit,formation,check} from '../src/field.js';
import {Fight} from '../src/sim.js';
import {deploy,rosterOf,labelOf,loadMatch} from '../src/army.js';
import {actor} from '../src/cast.js';

const setup=()=>[{type:'cole',x:-4,z:0}];
function army(count,repeat=false,key=4){
  const layout=setup(),rows=rosterOf(layout);
  const row=rows.find(r=>(r.id??r.type)===key);
  row.count=count;row.repeat=repeat;
  deploy(layout,rows);return layout;
}
function run(fight,seconds){
  for(let i=0;i<seconds*90&&fight.remaining;i++)fight.step(1/90);
}

test('a direct link loads an editable endless match, other links open empty',()=>{
  const layout=initial();
  assert.equal(loadMatch(layout,null),false);
  assert.equal(loadMatch(layout,'unknown'),false);
  assert.equal(layout.length,0);
  assert.ok(loadMatch(layout,'jeffrey-epstein'));
  const fight=new Fight(layout);
  assert.equal(fight.heroes.length,1);
  assert.equal(fight.foes.length,12);
  assert.ok(fight.foes.every(u=>u.id===4&&u.repeat));
  assert.equal(fight.remaining,Infinity);
});

test('visible roster has dedicated birds, no tree fighters and zeroes at start',()=>{
  const rows=rosterOf(initial());
  assert.ok(rows.every(r=>r.type!=='tree'&&r.count===0&&!r.repeat));
  for(const type of ['bird','heavy']){
    const model=actor(type),f=new Fight(army(1,false,type));
    assert.equal(f.foes[0].hp,type==='bird'?2:7);
    f.hit(f.foes[0],f.cole);
    run(f,30);assert.equal(f.remaining,0);
    for(let k=0;k<185;k++)f.step(1/90);
    f.foes[0].doll.pose(model,f.foes[0]);
    assert.ok(model.root.position.toArray().every(Number.isFinite));
  }
});
test('a finite population larger than the board finishes exactly once per copy',()=>{
  const f=new Fight(army(117));
  assert.equal(f.foes.length,limit);
  assert.equal(f.remaining,117);
  run(f,300);
  assert.equal(f.remaining,0);assert.equal(f.active,0);
  assert.equal(f.kos,117);
  assert.equal(f.eliminations.length,1);
  assert.equal(labelOf(f.eliminations[0]),'Jeffrey Epstein');
  assert.equal(f.eliminations[0].count,117);
  assert.ok(f.finish>0);
});
test('endless fights recycle the same slots and keep constant-size KO results',()=>{
  for(const copies of [1,12]){
    const layout=army(copies,true),f=new Fight(layout),slots=f.foes.slice();
    run(f,114);
    assert.equal(f.finish,undefined);assert.equal(f.remaining,Infinity);assert.ok(f.kos>copies);
    assert.equal(f.units.length,1+copies);
    assert.equal(f.tally.size,1);assert.equal(f.eliminations.length,1);
    assert.equal(f.eliminations[0].count,f.kos);assert.equal(f.cole.dead,false);
    assert.ok(f.foes.every((u,i)=>u===slots[i]&&u.id===4&&Number.isFinite(u.x+u.z)));
    assert.equal(f.active,f.foes.filter(u=>!u.dead).length);
    assert.equal(new Fight(layout).kos,0);
  }
});
test('one million copies stay as numbers and leave room for all other types',()=>{
  const a=army(1000000);
  const rows=rosterOf(a);
  rows.forEach((row,i)=>{if(i!==4)row.count=2});
  rows[5].repeat=true;
  deploy(a,rows);
  assert.equal(a.length,limit+1);
  for(const kind of ['line','column','wedge','scatter']){
    formation(a,kind);
    a.forEach((u,i)=>assert.equal(check(a,u.type,u.x,u.z,i),'',kind));
    assert.deepEqual(rosterOf(a),rows);
  }
  const f=new Fight(a);
  assert.equal(f.units.length,limit+1);
  assert.equal(f.rules.size,13);
  assert.equal(f.foes.filter(u=>u.id===5).length,2);
  assert.ok(f.endless);
});
test('all 96 big birds fit on red in every formation',()=>{
  const a=army(96,false,'heavy');
  for(const kind of ['line','column','wedge','scatter']){
    formation(a,kind);
    a.forEach((u,i)=>assert.equal(check(a,u.type,u.x,u.z,i),'',kind+' at '+u.x+', '+u.z));
  }
});
