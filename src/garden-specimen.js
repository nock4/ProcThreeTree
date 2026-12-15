// Opt-in Three.js specimen, deliberately outside the regional catalog and ID space.
export const smoketree = {
  name: 'American smoketree (US native, not Michigan native)',
  taxon: 'Cotinus obovatus Raf.',
  range: 'https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:69506-1',
  habitAndSeason: 'https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=h660',
  heightFt: [20, 30], spreadFt: [20, 30],
  // MoBot: deciduous, May–June flowers followed by summer stalk hairs and fall colour.
  // Exact days below are cultivation estimates for SE Michigan, not observations.
  phenology: { leafOut: 125, smokeStart: 166, smokeEnd: 212, fall: 277, bare: 310 },
}

// Non-leap day of year; height and width in metres. Instanced geometry for garden views.
export function createSmoketree(T, day, height = 7.62, width = height) {
  const group = new T.Group()
  group.name = smoketree.name
  const p = smoketree.phenology
  const leafy = day >= p.leafOut && day < p.bare
  const smoke = day >= p.smokeStart && day <= p.smokeEnd
  let seed = 514
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const wood = [], leaves = [], hairs = []
  const up = new T.Vector3(0, 1, 0)
  function branch(a, b, radius) {
    const axis = b.clone().sub(a)
    const m = new T.Object3D()
    m.position.lerpVectors(a, b, .5)
    m.scale.set(radius, axis.length(), radius)
    m.quaternion.setFromUnitVectors(up, axis.normalize())
    m.updateMatrix()
    wood.push(m.matrix)
  }
  for (let i = 0; i < 5; i++) {
    const angle = i * 2.4
    const fork = new T.Vector3(.105 * Math.cos(angle), .29 + rand() * .13, .105 * Math.sin(angle))
    branch(new T.Vector3(), fork, .014)
    for (let j = 0; j < 12; j++) {
      const az = angle + rand() * 2.3 - 1.15
      const y = .36 + rand() * .54
      const r = (.23 + rand() * .18) * Math.sqrt(1 - ((y - .59) / .36) ** 2)
      const tip = new T.Vector3(r * Math.cos(az), y, r * Math.sin(az))
      const elbow = fork.clone().lerp(tip, .52)
      elbow.y -= .06
      branch(fork, elbow, .006)
      branch(elbow, tip, .003)
      for (let k = 0; k < 9; k++) {
        const end = tip.clone().add(new T.Vector3(rand()-.5, rand()-.46, rand()-.5).multiplyScalar(.15))
        branch(tip, end, .0015)
        for (let l = 0; l < 32; l++) {
          const m = new T.Object3D()
          m.position.copy(end).add(new T.Vector3(rand()-.5, rand()-.5, rand()-.5).multiplyScalar(.09))
          m.rotation.set(rand()*4, rand()*6, rand()*4)
          m.updateMatrix()
          leaves.push(m.matrix)
          if (l < 8 && k % 3 === 0) hairs.push(m.matrix.clone().premultiply(new T.Matrix4().makeTranslation(0,.046,0)))
        }
      }
    }
  }
  function layer(geo, matrices, colors, opacity = 1) {
    const material = new T.MeshStandardMaterial({side:T.DoubleSide, transparent:opacity < 1, opacity, depthWrite:opacity === 1})
    const mesh = new T.InstancedMesh(geo, material, matrices.length)
    matrices.forEach((matrix,i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, new T.Color(colors[Math.floor(rand()*colors.length)]))
    })
    mesh.castShadow = opacity === 1
    mesh.receiveShadow = true
    group.add(mesh)
  }
  layer(new T.CylinderGeometry(.6,1,1,6), wood, [0x57463d,0x695144])
  if (leafy) {
    const blade = new T.Shape()
    blade.moveTo(0,-.017)
    blade.bezierCurveTo(-.023,.016,-.006,.019,0,.019)
    blade.bezierCurveTo(.006,.019,.023,.016,0,-.017)
    layer(new T.ShapeGeometry(blade,4), leaves, day >= p.fall ? [0xe57020,0xb02b30,0x792549] : [0x487461,0x628777,0x749783])
  }
  if (smoke) layer(new T.IcosahedronGeometry(.022), hairs, [0xe9b899,0xd88d97], .28)
  group.scale.set(width,height,width)
  return group
}
