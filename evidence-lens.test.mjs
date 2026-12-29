import assert from 'node:assert/strict';
import {test} from 'node:test';
import {features,baseline,featureShift,occupancy} from './evidence-lens.mjs';
test('all 3+ feature conventions match reported values to sub-millidalton',()=>{
 for(const f of features){const z=featureShift(f);if(z.valid){assert.ok(Math.abs(z.residual)<.0003,f.id);assert.equal(f.charge,baseline.charge);}}
});
test('charge and sodium-associated ion do not receive covalent assignment',()=>{
 for(const id of ['A8','A35','A4'])assert.equal(featureShift(features.find(f=>f.id===id)).valid,false);
 assert.equal(featureShift(features.find(f=>f.id==='A8')).ionDifference,undefined);
 const a4=features.find(f=>f.id==='A4');assert.ok(Math.abs(featureShift(a4).ionDifference-a4.reported)<.0001);
});
test('relative signal does not establish occupancy without response',()=>{
 assert.ok(Math.abs(occupancy(.1,1)-1/11)<1e-15);
 assert.ok(occupancy(.1,.1)>occupancy(.1,1));assert.ok(occupancy(.1,3)<occupancy(.1,1));
 assert.equal(occupancy(.2,0),null);assert.equal(occupancy(NaN,1),null);assert.equal(occupancy(0,1),0);
});
test('near-isobaric rows retained as separate features',()=>{
 const [a,b]=['A32','A33'].map(id=>features.find(f=>f.id===id));
 assert.ok(Math.abs(a.mz-b.mz)<.001);assert.notEqual(a.rt,b.rt);assert.equal(a.name,b.name);
});
