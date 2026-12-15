// Flat site, consistent units, [x,z,eye height]. Test opaque tapered crowns,
// not real foliage opacity. Use only to compare alternatives, never certify a view.
export function screenScore(eyes, targets, trees, stage) {
  if (!targets.length) throw Error('Missing target band')
  const crowns=trees.filter(t=>t.evergreen).map(t=>{
    const [height,radius,base]=t.stages[stage]
    if(!(height>base && base>=0 && radius>0)) throw Error('Invalid crown')
    return {...t,height,radius,base}
  })
  return eyes.map(([x,z,h])=>targets.filter(([a,b,c])=>crowns.some(t=>{
    const dx=a-x, dz=b-z
    const u=((t.x-x)*dx+(t.z-z)*dz)/(dx*dx+dz*dz)
    if(!(u>0 && u<1)) return false
    const y=h+u*(c-h)
    return y>=t.base && Math.hypot(x+u*dx-t.x,z+u*dz-t.z)<=t.radius*(t.height-y)/(t.height-t.base)
  })).length)
}
