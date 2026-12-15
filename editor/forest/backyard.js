import * as T from 'three'

// Survey metres from the north-west corner. Ground sits 25 mm below plant roots.
export function addBackyard(lawn, soil, surface, rng) {
  soil.scale.set(20 / 25, 1, 14 / 15)
  soil.material.color.set('#b1be98')
  function place(mesh, name, x, y, z) {
    mesh.name = name
    mesh.position.set(x - 10, y + .025, z - 7)
    mesh.receiveShadow = true
    lawn.add(mesh)
    return mesh
  }
  function box(name, x, y, z, w, h, d, color) {
    const mesh = place(new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color })), name, x, y, z)
    mesh.castShadow = true
    return mesh
  }
  function disc(name, x, z, rx, rz, y, color) {
    const geo = new T.CircleGeometry(1, 96).rotateX(-Math.PI / 2).scale(rx, 1, rz)
    place(surface(geo, color, [rx * 2, rz * 2]), name, x, y, z)
    if (name === 'Stepper') {
      const edge = new T.CylinderGeometry(rx, rx, y + .01, 48).scale(1, 1, rz / rx)
      place(surface(edge, '#83796a', [1, 1]), name, x, y / 2 - .006, z).castShadow = true
    }
  }
  disc('Mown lawn', 5.2, 5.6, 3.3, 2.3, .009, '#779443')
  disc('Seat circle', 16.6, 11.2, 1.5, 1.5, .014, '#cbb997')
  // Normal offsets preserve the metre-wide walk through both bends.
  const walk = new T.PlaneGeometry(1, 1, 1, 160).rotateX(-Math.PI / 2)
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, a = Math.PI * t
    const x = 11 + 5.6 * t + 1.6 * Math.sin(a), z = 4 + 7.2 * t - .8 * Math.sin(2 * a)
    const dx = 5.6 + 1.6 * Math.PI * Math.cos(a), dz = 7.2 - 1.6 * Math.PI * Math.cos(2 * a)
    for (let j = 0; j < 2; j++) {
      const k = (j - .5) / Math.hypot(dx, dz)
      walk.attributes.position.setXYZ(2 * i + j, x + k * dz, 0, z - k * dx)
    }
  }
  place(surface(walk, '#cbb997', [1, 10]), 'Gravel walk', 0, .006, 0)
  box('Joints', 11, .012, 2, 6, .035, 4, '#756f62')
  for (let i = 0; i < 24; i++) {
    const slab = surface(new T.BoxGeometry(.988, .05, .988), ['#bcb5a6', '#c2bcae', '#bbb4a7'][i % 5 % 3], [1, 1])
    place(slab, 'Patio', 8.5 + i % 6, .022, .5 + Math.floor(i / 6))
  }
  for (let i = 0; i < 3; i++) disc('Stepper', 7.85 - .12 * i, 3 + .8 * i, .4, .31, .054, '#bdb7ab')
  for (const x of [15.94, 17.26]) {
    box('Bench', x, .24, 11.5, .08, .46, .08, '#423932')
    box('Bench', x, .49, 11.97, .08, .96, .08, '#423932')
    box('Bench', x, .42, 11.74, .08, .08, .57, '#423932')
  }
  for (let i = 0; i < 5; i++) {
    box('Bench', 16.6, .48, 11.5 + i * .1, 1.8, .045, .089, '#a66a39')
    if (i < 3) box('Bench', 16.6, .66 + i * .12, 11.92, 1.8, .103, .04, '#ad7545')
  }
  const boards = new T.InstancedMesh(new T.BoxGeometry(.155, 1.8, .045), new T.MeshStandardMaterial(), 301)
  for (let i = 0; i < boards.count; i++) {
    const side = i >= 125, x = side ? (i < 213 ? 0 : 20) : (i + .5) * .16
    const z = side ? ((i - 125) % 88 + .5) * 14 / 88 : 14
    boards.setMatrixAt(i, new T.Matrix4().makeRotationY(side ? Math.PI / 2 : 0).setPosition(x, .9, z))
    boards.setColorAt(i, new T.Color('#a47955').multiplyScalar(.78 + rng() * .36))
  }
  place(boards, 'Cedar fence', 0, 0, 0).castShadow = true
  for (const x of [0, 20]) box('Cap', x, 1.78, 7, .1, .04, 14, '#815f42')
  box('Cap', 10, 1.78, 14, 20, .04, .1, '#815f42')
  box('House', 10, 1.55, -3, 20, 3.1, 6, '#d8d3c5')
  box('Eave', 10, 3.12, -3, 20.6, .21, 6.8, '#504f49')
  for (const x of [3, 7, 11, 15, 18]) {
    const door = x === 11, y = door ? 1.19 : 1.58, h = door ? 2.29 : 1.51
    box(door ? 'Door' : 'Window', x, y, .04, 2.24, h, .09, '#424740')
    for (const dx of [-.53, .53]) box('Glass', x + dx, y, .09, .99, h - .16, .025, '#64787b')
    box('Sill', x, y - h / 2, .08, 2.38, .06, .18, '#bfb8aa')
  }
  // Broken roof and canopy silhouettes beyond the property line.
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12, r = 25 + rng() * 10, x = 10 + r * Math.sin(a), z = 7 + r * Math.cos(a)
    const h = 3 + rng() * 3
    box('Neighbour', x, h / 2, z, 8, h, 6, '#cac0af').castShadow = false
    for (const sign of [-1, 1]) box('Roof', x, h + .65, z + sign * 1.6, 8.6, .22, 3.7, '#656363').rotation.x = sign * .44
    for (let j = 0; j < 5; j++) {
      const crown = new T.Mesh(new T.IcosahedronGeometry(2 + rng() * 2, 1), new T.MeshLambertMaterial({ color: '#657842' }))
      const cx = 10 + (x - 10) * .82 + rng() * 3, cz = 7 + (z - 7) * .82 + rng() * 3
      const top = h + rng() * 4
      place(crown, 'Neighbour tree', cx, top, cz)
      box('Neighbour tree', cx, top / 2, cz, .32, top, .32, '#635645').castShadow = false
    }
  }
}
