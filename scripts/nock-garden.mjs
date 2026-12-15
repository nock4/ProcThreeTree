import fs from 'node:fs'
import Ajv from 'ajv'
import { assetCatalog } from '../src/catalog.js'
import { random } from '../src/rules.js'
import { publish } from './nock-plan.mjs'

const read = path => JSON.parse(fs.readFileSync(path))
const data = file => read(new URL('../docs/nock-garden/'+file+'.json',import.meta.url))
export const traits = data('plant-traits')
const valid = new Ajv().compile(data('intake.schema'))
const dist = ([x,z],[a,b]) => Math.hypot(x-a,z-b)
const edges = poly => poly.map((p,i) => [poly.at(i-1),p])
export function inside([x,z],poly) {
  return edges(poly).filter(([[a,b],[c,d]]) => (b>z)!==(d>z) && x<a+(z-b)*(c-a)/(d-b)).length%2===1
}
function segment([x,z],[a,b],[c,d]) {
  const u=c-a, v=d-b
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
  return dist([x,z],[a+t*u,b+t*v])
}
const edge = (p,poly) => Math.min(...edges(poly).map(([a,b])=>segment(p,a,b)))
export const gap = (p,poly) => inside(p,poly)?0:edge(p,poly)
const extent = (poly,i) => [Math.min(...poly.map(p=>p[i])),Math.max(...poly.map(p=>p[i]))]
const zoneAt = (p,zones) => zones.findLast(z=>inside(p,z.area))?.value
const round = n => Math.round(n*1000)/1000

export function design(input,style=input.style?.value,seed=42) {
  if (!valid(input)) throw Error(JSON.stringify(valid.errors))
  if (!['front-yard','rain-garden','oudolf-backyard'].includes(style) || !Number.isInteger(seed) || seed<0 || seed>999999) throw Error('Invalid style or seed')
  const s=Object.fromEntries(Object.entries(input).map(([k,v])=>[k,v.value]))
  const rule=data('styles/'+style), rng=random(seed), points=[]
  const {house,doors,walks,driveway,patio,trees,lot,fences}=s
  const hard=[...walks,...driveway,...patio,...s.noDig,...s.keepLawn]
  function clear(p,r) {
    return inside(p,lot) && edge(p,lot)>r && gap(p,house)>=rule.foundationM+r &&
      hard.every(poly=>gap(p,poly)>r) && trees.every(t=>dist(p,t.at)>t.canopyM+r) &&
      fences.every(line=>line.slice(1).every((q,i)=>segment(p,line[i],q)>r))
  }
  let beds=s.beds, basin=null
  if (rule.roofFraction) {
    const feed=s.downspouts[0], [x,z]=s.basinCenter
    if (!feed || s.slopePct<1) throw Error('Need downspout and verified fall')
    const area=feed.roofM2*rule.roofFraction, radius=Math.sqrt(area/Math.PI)
    if (!clear([x,z],radius) || z-radius<=feed.at[1]) throw Error('Unsafe basin location')
    basin={x,z,radius,area,feed:feed.at,inlet:[x,z-radius],overflow:[x,z+radius],depth:rule.depthM,bottom:rule.bottomFraction,rim:rule.rimFraction}
    beds=[Array.from({length:96},(_,i)=>[x+radius*Math.cos(i*Math.PI/48),z+radius*Math.sin(i*Math.PI/48)])]
  }
  const step=1/Math.sqrt(rule.plantsPerM2), phase=Math.floor(rng()*100)
  for (const poly of beds) {
    const [left,right]=extent(poly,0), [top,end]=extent(poly,1)
    for(let j=0;j<(end-top)/step;j++) for(let i=0;i<(right-left)/step;i++) {
      const x=round(left+(i+.42+.16*(j%2)+.12*(rng()-.5))*step)
      const z=round(top+(j+.5+.12*(rng()-.5))*step), p=[x,z]
      if(!inside(p,poly)||edge(p,poly)<.12||!clear(p,.13)) continue
      const curb=inside(p,s.curb), walk=Math.min(...walks.map(w=>gap(p,w)),extent(lot,1)[1]-z)
      const sight=driveway.some(d=>gap(p,d)<rule.driveSightM)
      const limit=Math.min(rule.backMaxM, gap(p,house)<1.6?s.windowMaxM:Infinity,
        walk<=rule.walkBufferM||curb?Math.min(rule.walkMaxM,s.streetMaxM):Infinity,
        sight||walk<rule.lowBandM||curb||end-z<rule.lowBandM?rule.lowMaxM:Infinity)
      let zone=null
      if(basin) {
        if(dist(p,basin.inlet)<.48 || dist(p,basin.overflow)<.35) continue
        const f=dist(p,s.basinCenter)/basin.radius
        zone=f<basin.bottom?'bottom':f<basin.rim?'slope':'rim'
      }
      const light=zoneAt(p,s.sun), moisture=zone?rule.zoneMoisture[zone]:zoneAt(p,s.water)
      const candidates=rule.palette.filter(id=>{
        const t=traits[id]
        return t.heightM<=limit && t.light.includes(light) && t.moisture.includes(moisture) &&
          (!zone||t.zones.includes(zone)) && (!curb||!rule.saltCurb||t.salt) &&
          points.every(q=>Math.hypot(x-q.x,z-q.z)>=.36*(traits[q.id].spacingM+t.spacingM))
      })
      if (!candidates.length) continue
      const block=Math.floor(i/rule.blockPlants)%rule.repeatBlocks+Math.floor(j/2)*5+phase
      const {matrix,drift}=rule.layersPct, roll=(block*37)%100
      const role=roll<matrix?'matrix':roll<matrix+drift?'drift':'emergent'
      const group=candidates.filter(id=>traits[id].role===role)
      const pool=group.length?group:candidates
      points.push({id:pool[block%pool.length],x,z})
    }
  }
  if(!points.length) throw Error('No compatible planting positions')
  const ids=[...new Set(points.map(p=>p.id))].sort((a,b)=>a-b)
  const center=[0,1].map(k=>extent(beds.flat(),k).reduce((a,b)=>(a+b)/2))
  const garden={style,lot,house,doors,walks,driveway,patio,trees,fences,beds,basin,center,north:s.northDeg}
  const config={count:points.length,seed,spacing:.61,grouping:.39,variation:.65,variants:1,speciesLimit:ids.length,trail:false,relief:0,bed:'nock',garden,look:'afternoon',nearDetail:{cap:24,x:0,z:0},placements:points}
  return {kind:'treegen-forest',version:1,preset:'game',tags:[],species:ids.map(i=>assetCatalog[i].name),config,ground:data('../beds/oudolf-backyard').ground}
}
if(import.meta.main) {
  const [file,style,out,seed='42']=process.argv.slice(2), input=read(file)
  const bed=design(input,style,Number(seed))
  publish(out,input,bed,traits,data('../phenology/michigan-phenology'))
  console.log(bed.config.count,'plants')
}
