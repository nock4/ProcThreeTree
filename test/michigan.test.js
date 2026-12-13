import { test } from 'node:test'
import assert from 'node:assert/strict'
import { collections } from '../editor/catalog.js'
import { assetCatalog, rules } from '../src/index.js'
import { findSpecies } from '../src/catalog.js'
import { grow } from '../src/grow.js'
import { foliageProfile } from '../src/foliage.js'

test('Michigan woody attachments, seasonal organs and size survive close-up generation', () => {
  const seeds = [93107, 89384, 89563, 89742, 89921, 90100, 93113, 93127, 93131, 93133]
  seeds.forEach((seed, i) => {
    const species = assetCatalog[1008 + i].name
    const p = rules({ species, detail: 'closeup' })
    assert.equal(p.seed, seed, species)
    const { wood, foliage, leaves } = grow(p)
    foliage.computeBoundingBox()
    assert.ok(Math.abs(foliage.boundingBox.max.y / p.height - 1) < 0.2, species)
    assert.equal(foliage.rigLinks.length, leaves * 2, species)
    for (let k = 0; k < foliage.rigLinks.length; k += 2) {
      const parent = foliage.rigLinks[k]
      assert.ok(parent >= 0 && parent < wood.lodGrids.length / 3, species)
    }
    const { organCount = 0, organTriangles = 0 } = foliage.userData
    assert.equal(organTriangles > 0, i < 7, species)
    assert.equal(organCount === leaves, i === 3 || i === 5, species)
    if (i === 2 || i === 6) assert.equal(foliageProfile(p).pairs, i === 2 ? 3 : 7)
    wood.dispose()
    foliage.dispose()
  })
})

test('Michigan library matches the native region across catalog generations', () => {
  const names = findSpecies({ tags: ['michigan'] }).map((s) => s.name)
  assert.deepEqual(Object.keys(collections.michigan), names)
  assert.equal(names.length, 123)
  for (const [selected, alternate] of [[653, 1015], [1017, 654], [1011, 954], [1009, 958]]) {
    const chosen = assetCatalog[selected]
    assert.equal(chosen.botanicalName, assetCatalog[alternate].botanicalName)
    assert.ok(names.includes(chosen.name))
    assert.ok(!names.includes(assetCatalog[alternate].name))
  }
  for (const name of ['Sugar Maple', 'Wild Bergamot', 'Northern Maidenhair', 'Broadleaf Cattail'])
    assert.ok(names.includes(name))
  assert.ok(!names.includes('English Oak'))
})

test('Michigan woody presets follow sedge without shifting its ID or seed', () => {
  assert.equal(assetCatalog[1007].name, 'Pennsylvania Sedge')
  assert.equal(rules({ species: 'Pennsylvania Sedge' }).seed, 89026)
  const names = [
    'Serviceberry',
    'Ninebark',
    'American Elderberry',
    'Spicebush',
    'Black Chokeberry',
    'Winterberry',
    'Staghorn Sumac',
    'American Beech (Michigan)',
    'Black Cherry',
    'Sassafras (Michigan)',
  ]
  names.forEach((name, i) => {
    const entry = assetCatalog[1008 + i]
    assert.equal(entry.name, name)
    assert.equal(entry.regions.includes('michigan'), entry.id !== 1015)
    assert.equal(entry.kind, i === 0 || i >= 6 ? 'tree' : 'shrub')
  })
})
