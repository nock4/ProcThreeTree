import * as T from 'three'

// Schematic context, in survey space. Keep the basin hollow through the turf.
export function gardenFloor({garden:g,phenology},surface,rng) {
  const [cx,cz]=g.center, b=g.basin, day=phenology?.day??180
  const winter=day<80||day>330, fall=day>270
  const path=poly=>new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)))
  const grass=path([[-150,-150],[350,-150],[350,350],[-150,350]])
  if(b) grass.holes.push(path(g.beds[0]))
  const floor=surface(new T.ShapeGeometry(grass).rotateX(-Math.PI/2),winter?'#e5e4df':fall?'#a09b60':'#8fa35e',[.42,.42])
  floor.position.set(-cx,-.024,-cz)
  function add(name,geometry,color,x,y,z) {
    const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
    m.name=name;m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;floor.add(m);return m
  }
  const box=(name,c,x,y,z,w,h,d)=>add(name,new T.BoxGeometry(w,h,d),c,x,y,z)
  const slab=(name,p,c,h)=>add(name,new T.ExtrudeGeometry(path(p),{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),c,0,0,0)
  for(const p of [...g.walks,...g.patio,...g.driveway]) slab('Paving',p,'#c6bfb0',.045)
  const street=Math.max(...g.lot.map(p=>p[1]))
  box('Road','#57595a',cx,.01,street+4,120,.02,8)
  box('Curb','#c1bdae',cx,.04,street,120,.08,.18)
  if(!b) for(const p of g.beds) {
    const mulch=surface(new T.ShapeGeometry(path(p)).rotateX(-Math.PI/2),winter?'#d9d8d1':'#745139',[.6,.6],true)
    mulch.position.y=.017;mulch.name='Mulch';floor.add(mulch)
    for(const [i,[x,z]] of p.entries()) {
      const [a,c]=p.at(i-1)
      box('Stone edge','#cdbb99',(x+a)/2,.033,(z+c)/2,.09,.065,Math.hypot(x-a,z-c)+.08).rotation.y=Math.atan2(x-a,z-c)
    }
  } else {
    const ring=[[0,-b.depth],[b.bottom,-b.depth],[b.rim,0],[1,0]]
    const bowl=new T.LatheGeometry(ring.map(([r,y])=>new T.Vector2(r*b.radius,y)),96)
    add('Basin',bowl,winter?'#d9d8d1':'#604635',b.x,.012,b.z)
    // Broken downslope lip leaves the spill saddle open to lawn.
    for(const sign of [-1,1]) {
      const lip=new T.LatheGeometry([.78,.88,.94,1].map((f,i)=>new T.Vector2(f*b.radius,[0,.095,.085,0][i])),36,sign>0?.24:-1.66,1.42)
      add('Berm',lip,winter?'#d9d8d1':'#786142',b.x,.014,b.z)
    }
    for(let i=0;i<64;i++) {
      const t=i/64, f=1-t*.94
      add('Splash apron',new T.DodecahedronGeometry(.07+rng()*.05),'#ada393',b.x+(rng()-.5)*.42,.048-b.depth*Math.min(1,Math.max(0,(b.rim-f)/(b.rim-b.bottom))),b.z-f*b.radius).scale.y=.55
    }
    for(const [x,z] of [b.inlet,b.overflow]) for(let i=0;i<32;i++) {
      const stone=add('Fieldstone',new T.DodecahedronGeometry(.07+rng()*.07),i%2?'#97897b':'#b0a48c',x+rng()*.6-.3,.05,z+rng()*.47-.235)
      stone.scale.y=.57;stone.rotation.y=rng()*6
    }
    const [x,z]=b.feed
    box('Leader','#e2d8bd',x,1.5,z+.09,.11,3,.13)
    // Buried connection: only the open outlet is visible.
    add('Daylight',new T.CylinderGeometry(.095,.095,.29,16,1,true),'#3d4141',b.x,.065,b.inlet[1]).rotation.x=Math.PI/2
  }
  slab('Brick bungalow',g.house,'#99533d',3.2)
  const xs=g.house.map(p=>p[0]), zs=g.house.map(p=>p[1]), a=Math.min(...xs), w=Math.max(...xs)-a, back=Math.min(...zs), front=Math.max(...zs)
  const gable=path([[0,0],[w,0],[w/2,-w*.165]])
  add('Gable',new T.ExtrudeGeometry(gable,{depth:front-back,bevelEnabled:false}),'#99533d',a,3.2,back)
  for(const side of [-1,1]) box('Roof',winter?'#deded9':'#494549',a+w*(.5+side*.25),3.2+w*.0825,(front+back)/2,w*.58,.18,front-back+.6).rotation.z=-side*.32
  for(const [x,z] of g.doors) box('Door','#254744',x,1.1,z,1,2.2,.16)
  for(const x of [a+w*.23,a+w*.81]) {
    box('Trim','#ece3cb',x,1.64,front+.03,1.75,1.49,.1)
    for(const dx of [-.39,.39]) box('Glass','#425557',x+dx,1.64,front+.1,.72,1.28,.05)
  }
  for(const {at:[x,z],canopyM:r} of g.trees) {
    add('Trunk',new T.CylinderGeometry(.09,.16,4), '#604935',x,2,z)
    for(let i=0;i<12;i++) {
      const angle=i*2.4
      const twig=add('Limb',new T.CylinderGeometry(.018,.052,1.6),'#604935',x+.35*Math.cos(angle),2.65+i*.1,z+.35*Math.sin(angle))
      twig.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(angle),1.6,Math.sin(angle)).normalize())
      if(!winter) add('Crown',new T.IcosahedronGeometry(r*.65,1),fall?'#ba802b':'#60793e',x+r*.4*Math.cos(angle),3+i*.12,z+r*.4*Math.sin(angle))
    }
  }
  return floor
}
