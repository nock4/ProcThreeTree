import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { design, traits, inside, gap, checkBloom } from '../scripts/nock-garden.mjs'
import { planForest } from '../src/index.js'
import { readProject } from '../editor/projects.js'
import { screenScore } from '../scripts/privacy-woodland.mjs'
test('privacy woodland counts evergreen crown hits only, by stage',()=>{
  const tree={x:4,z:0,evergreen:true,stages:[[2,1,.5],[8,2,.5]]}
  const score=(t,i)=>screenScore([[0,0,1]],[[8,0,1],[8,0,5],[8,0,18]],[t],i)
  assert.deepEqual(score(tree,0),[1])
  assert.deepEqual(score(tree,1),[2])
  assert.deepEqual(score({...tree,evergreen:false},1),[0])
  assert.deepEqual(score({...tree,x:10},1),[0])
})
const load = p => JSON.parse(fs.readFileSync('docs/'+p+'.json'))
const lot=load('nock-garden/examples/detroit-bungalow')
test('garden survey provenance, units and roof clearance',()=>{
  assert.throws(()=>design({...lot,units:{value:'m'}}))
  assert.throws(()=>design({...lot,units:{value:'ft',status:'assumed'}}))
  assert.throws(()=>design({...lot,basinCenter:{value:[2,22],status:'assumed'}},'rain-garden'),/Unsafe/)
  for(const p of load('beds/oudolf-backyard').config.placements) assert.ok(traits[p.id])
})
for(const style of ['front-yard','rain-garden','oudolf-backyard']) test('seeded garden: '+style,()=>{
  const bed=design(lot,style), {garden:g,placements}=bed.config, b=g.basin
  assert.deepEqual(bed,design(lot,style))
  assert.notDeepEqual(placements,design(lot,style,7).config.placements)
  if(style!=='oudolf-backyard') assert.deepEqual(bed,load('beds/'+style))
  const p=readProject(bed), plan=planForest({}, {...p.config,species:p.species})
  assert.equal(plan.instances.length,placements.length)
  assert.ok(checkBloom(placements)<=placements.length/2)
  assert.throws(()=>checkBloom([{id:1510},{id:1510},{id:1508}]),/late bloom/)
  for(const group of Object.values(Object.groupBy(placements,p=>p.id))) assert.ok(group.length>=5)
  if(b) assert.ok(Math.abs(Math.PI*b.radius**2-lot.downspouts.value[0].roofM2*.25)<1e-6)
  for(const [i,{id,x,z}] of placements.entries()) {
    const q=[x,z], t=traits[id]
    assert.ok(g.beds.some(poly=>inside(q,poly)) && inside(q,g.lot))
    for(const a of [...g.driveway,...g.walks,...g.patio,...lot.noDig.value,...lot.keepLawn.value]) assert.ok(gap(q,a)>0)
    assert.ok(gap(q,g.house)>=(b?3.05:.6))
    if(g.walks.some(a=>gap(q,a)<=1.5)||z>=35.1) assert.ok(t.heightM<=.9)
    if(style==='front-yard'&&inside(q,lot.curb.value)) assert.ok(t.salt)
    if(b){const r=Math.hypot(x-b.x,z-b.z)/b.radius;assert.ok(t.zones.includes(r<b.bottom?'bottom':r<b.rim?'slope':'rim'))}
    assert.equal(plan.instances[i].x,x-g.center[0]);assert.equal(plan.instances[i].z,z-g.center[1])
  }
})
