import { Color, Vector3 } from 'three'
import { frame, surfaces } from './surfaces.js'

const up = new Vector3(0,1,0)
const turn = Math.PI*(3-Math.sqrt(5))
const ray = a => new Vector3(Math.cos(a),0,Math.sin(a))
const off = (p,d,l) => p.clone().addScaledVector(d,l)
const shade = (c,v) => c.clone().multiplyScalar(v)

// Measurements in metres at mature size. Scale the entire plant, not just its internodes.
export function herb(p,s,batch,rng){
 const {tube,blade,bead}=surfaces(batch,{...p,height:p.height/s.height})
 const H=s.height, phase=rng()*6.28
 const leaf=new Color(p.leaf), tips=new Color(p.tips), core=new Color(s.core ?? p.tips)
 if(['dry','faded'].includes(p.variant)){
 leaf.lerp(new Color('#b99452'),.75);tips.lerp(new Color('#dec194'),.6)
 }
 const number=Math.round((s.stems??s.count)*p.density*(p.variant==='sparse'?.55:p.variant==='peak'?1.3:1))
 const twig=(a,b,r,c=leaf)=>tube(a,b,r,r*.74,c,4)
 let focus, best=-Infinity
 function head(q,r){
 const score=q.y+q.z*.65
 if(score>best){best=score;focus=[...q.clone().multiplyScalar(p.height/H),r*2*p.height/H,.35,.5,.79]}
 const color=shade(tips,.82+.36*rng())
 if(p.variant==='buds'){bead(q,up,r*.25,r*.36,leaf);return}
 if(s.head==='ray'){
 const axis=ray(rng()*6.28).addScaledVector(up,.55+rng()).normalize(), radial=frame(axis)
 bead(q,axis,r*.32,r*.17,core)
 for(let i=0;i<54;i++)blade(q,axis,radial(i*turn),r*(.83+.21*rng()),r*.038,r*(rng()-.5)*.45,r*.13,color,{panel:1,rows:3,cols:1,flare:.8})
 return
 }
 const pendant=s.head==='axillary', down=pendant?new Vector3(.25,-1,.2).normalize():up
 const radial=frame(down)
 if(s.head==='frost')bead(q,up,r*.95,r*.57,new Color('#abbba1'),9,4)
 for(let j=0;j<s.florets;j++){
 const t=(j+.5)/s.florets, d=radial(j*turn+.18*rng()),z=pendant?1-1.64*t:s.head==='frost'?.55-.3*t:(s.spots?.44:.16)*(1-t)
 const end=off(q,d,r*(pendant?Math.sqrt(1-z*z):Math.sqrt(t))).addScaledVector(down,r*(z+.1*rng()))
 const w=r*(s.head==='frost'?.84:pendant?1.23:.87)/Math.sqrt(s.florets), c=shade(color,.75+.52*rng())
 const joint=q.clone().lerp(end,.55).addScaledVector(up,s.head==='corymb'||s.head==='fuzz'?-.25*r:0)
 twig(q,joint,w*.11,pendant?c:leaf);twig(joint,end,w*.09,pendant?c:leaf)
 const axis=pendant?end.clone().sub(q).normalize():up
 bead(end,axis,w,w*.77,c,5,2)
 if(s.head==='corymb')for(let k=0;k<7;k++)blade(end,up,ray(k*turn),w*1.18,w*.32,w*.88,w*.22,c,{panel:1,rows:2,cols:1})
 if(pendant)for(let k=0;k<5;k++){
 const side=frame(axis)(k*1.257)
 blade(end,axis,side,w*1.21,w*.42,-w*.85,w*.46,c,{panel:1,rows:3,cols:1})
 bead(off(off(end,axis,w*.74),side,w*.42),axis,w*.25,w*.4,core,4,2)
 }
 if(pendant)bead(off(end,axis,w*.7),axis,w*.58,w*.53,core,5,2)
 if(s.head==='fuzz'||s.head==='frost')for(let k=0;k<5;k++){
 const a=ray(k*turn+j), base=off(end,a,w*.4)
 blade(base,up,a,w*.7,w*(s.head==='fuzz'?.063:.19),w*(.52+rng()),0,k===0&&s.head==='frost'?core:c,{panel:1,rows:2,cols:1})
 }
 }
 }
 function foliage(point,nodes,angle,scale,basal=false){
 const n=basal?1:s.arrangement==='opposite'?2:s.whorl??1
 for(let i=0;i<nodes;i++){
 const t=i/nodes, q=point(basal?.02:.09+.86*t)
 for(let j=0;j<n;j++){
 const a=angle+i*(n===2?Math.PI/2:turn)+j*2*Math.PI/n,d=ray(a)
 const factor=scale*(.9+.17*rng())*(basal?1:1-(s.head==='axillary'?0:.18)*t*t)
 const l=s.length*factor,w=s.width*factor*.5, c=shade(leaf,.76+.53*rng())
 const rise=l*((s.clasp?.46:s.head==='axillary'?-.22:.08)+.28*t+.26*(rng()-.5))
 if(s.clasp)bead(q,up,w*.38,w*.5,c,5,2)
 blade(q,up,d,l,w,rise,l*.11,c,{rows:s.spots?20:s.shape==='linear'?4:9,cols:2,shape:s.shape==='oval'?.31:s.shape==='linear'?.29:.87,flare:s.clasp?-.65:0,ripple:.12,torsion:(rng()-.5)*1.45,teeth:s.spots?.22:0})
 if(s.shape==='oval'||s.spots) blade(q,up,d,.96*l,.00095,rise*.96+.004,l*.107,shade(c,1.75),{cols:1})
 if(s.head==='axillary'&&j===0&&i>=nodes-3){
 const end=off(q,d,.086).addScaledVector(up,.04);twig(q,end,.0025);head(end,s.radius)
 }
 }
 }
 }
 function shoot(start,end,a,side){
 const point=t=>start.clone().lerp(end,t), r=(s.girth??.003)*(side?.52:1)
 twig(start,end,r,s.spots?new Color('#806051'):leaf)
 if(s.spots)for(let k=0;k<90;k++)bead(off(point(k/90),ray(k*turn),r*(1-.26*k/90)),up,r*.46,r*.85,new Color('#622447'),4,2)
 foliage(point,side?8:s.nodes,a,side?.82:1)
 if(!side&&s.basal)foliage(point,s.basal,a,s.basalScale??1.7,true)
 if(s.head==='axillary')return
 const branches=side?0:s.branches??0
 for(let j=0;j<branches;j++){
 const t=j/branches,b=a+j*turn,base=point((s.branching==='bushy'?.31:.49)+t*(s.branching==='bushy'?.58:.4))
 const tip=off(end,ray(b),s.reach*(1-.52*t)).addScaledVector(up,-H*(1-t)*(.04+.19*rng()))
 shoot(base,tip,b,true)
 }
 head(end,s.radius)
 if(s.head==='ray')for(let i=0;i<3;i++){
 const q=off(end,ray(a+i*turn),.044).addScaledVector(up,.044*(rng()-.6));twig(point(.82),q,.0009);head(q,s.radius)
 }
 }
 for(let i=0;i<number;i++){
 const a=i*turn+phase+.24*rng(),d=ray(a), f=Math.sqrt(i/number)
 const spread=H*p.spread*f, base=d.clone().multiplyScalar(spread*(s.tuft?.22:.13))
 const end=off(base,d,spread*(s.spots?.34:.22)).addScaledVector(up,H*(.96-f*.16*rng()))
 end.x+=H*(p.lean+(p.variant==='windswept'?.18:0))
 if(!s.tuft){shoot(base,end,a,false);continue}
 const l=H*(.78+.21*rng())
 blade(base,up,d,spread*.47,s.width/2,l*(.5-.45*f*f+.09*rng()),l*(.22+.21*f),shade(i%12?leaf:tips,.65+.72*rng()),{rows:11,cols:1,shape:.36,flare:-1.2,torsion:rng()*2})
 if(i%41===0){
 twig(base,end,.00085)
 for(let j=0;j<19;j++){
 const t=j/19,q=base.clone().lerp(end,.79+.21*t), tip=off(q,ray(j*turn),.077*(1-t)).addScaledVector(up,.04*rng())
 twig(q,tip,.00036,tips);bead(tip,up,.0014,.003,tips,4,2)
 }
 }
 }
 const foliageMesh=batch.geometry();foliageMesh.computeVertexNormals();foliageMesh.userData.bloomFocus=focus
 return {foliage:foliageMesh,leaves:number}
}
