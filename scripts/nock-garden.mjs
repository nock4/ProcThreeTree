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

const calendar=data('../phenology/michigan-phenology')
export function checkBloom(points) {
  const peaks=points.map(({id})=>calendar[id].bloom_peak)
  const early=peaks.filter(d=>d>=121&&d<=181).length
  if(early>points.length/2||!peaks.some(d=>d>=213)) throw Error('Revise palette for late bloom')
  return early
}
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
  // Sample free positions, then grow single-species sweeps along a local axis.
  // Never carry a sweep over a moisture, access or height boundary.
  const step=1/Math.sqrt(rule.plantsPerM2)
  for (const poly of beds) {
    const [left,right]=extent(poly,0), [top,end]=extent(poly,1)
    const sites=[]
    for(let i=0;i<40*(end-top)*(right-left)/step**2;i++) {
      const x=round(left+rng()*(right-left)), z=round(top+rng()*(end-top)), p=[x,z]
      if(sites.some(q=>dist(q.p,p)<step*.85)) continue
      if(!inside(p,poly)||edge(p,poly)<.12||!clear(p,.13)) continue
      const curb=inside(p,s.curb), walk=Math.min(...walks.map(w=>gap(p,w)),extent(lot,1)[1]-z)
      const sight=driveway.some(d=>gap(p,d)<rule.driveSightM)
      const limit=Math.min(rule.backMaxM, gap(p,house)<1.6?s.windowMaxM:Infinity,
        walk<=rule.walkBufferM||curb?Math.min(rule.walkMaxM,s.streetMaxM):Infinity,
        sight||walk<rule.lowBandM||curb||end-z<rule.lowBandM?rule.lowMaxM:Infinity)
      let zone=null
      if(basin) {
        if(Math.abs(x-basin.x)<.31 && (z<basin.z+.12 || z>basin.z+.7*basin.radius)) continue
        const f=dist(p,s.basinCenter)/basin.radius
        zone=f<basin.bottom?'bottom':f<basin.rim?'slope':'rim'
      }
      const light=zoneAt(p,s.sun), moisture=zone?rule.zoneMoisture[zone]:zoneAt(p,s.water)
      const candidates=rule.palette.filter(id=>{
        const t=traits[id]
        return t.heightM<=limit && t.light.includes(light) && t.moisture.includes(moisture) &&
          (!zone||t.zones.includes(zone) && rule.bands[zone].includes(id)) && (!curb||!rule.saltCurb||t.salt)
      })
      if(candidates.length) sites.push({p,candidates,band:zone??(curb?'salt':edge(p,poly)<.71?'edge':'field'),moisture})
    }
    sites.sort((a,b)=>Number(b.band==='field')-Number(a.band==='field'))
    let n=0
    while(sites.length) {
      const {p,band,moisture,candidates}=sites.shift()
      const order=rule.bands?.[band]??rule.palette
      const angle=basin?Math.atan2(p[1]-basin.z,p[0]-basin.x)+Math.PI/2:rng()*Math.PI
      const cost=([x,z])=>dist([x,z],p)+Math.abs((x-p[0])*Math.sin(angle)-(z-p[1])*Math.cos(angle))
      const near=sites.filter(q=>q.band===band&&q.moisture===moisture&&dist(q.p,p)<step*5).sort((a,b)=>cost(a.p)-cost(b.p))
      const fits=(a,id)=>points.every(q=>dist(a,[q.x,q.z])>=.36*(traits[q.id].spacingM+traits[id].spacingM))
      const sequence=order.slice(n%order.length).concat(order.slice(0,n%order.length))
      for(const id of new Set([...sequence,...candidates])) {
        if(!candidates.includes(id)||!fits(p,id)) continue
        const sweep=[p], target=5+Math.floor(rng()*7)
        for(const q of near) {
          if(sweep.length>=target) break
          if(q.candidates.includes(id)&&fits(q.p,id)&&sweep.every(a=>dist(a,q.p)>=.72*traits[id].spacingM)&&
            sweep.some(a=>dist(a,q.p)<Math.max(step*2,traits[id].spacingM*1.6))) sweep.push(q.p)
        }
        if(sweep.length<5) continue
        for(const [x,z] of sweep) points.push({id,x,z})
        n++;break
      }
    }
  }
  checkBloom(points)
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
