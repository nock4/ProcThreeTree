import { test } from 'node:test'
import assert from 'node:assert/strict'
import { collections } from '../editor/catalog.js'
import { assetCatalog, nativeCountries, rules } from '../src/index.js'
import { findSpecies } from '../src/catalog.js'
import { grow } from '../src/grow.js'
import { foliageProfile } from '../src/foliage.js'

test('Michigan woody attachments, seasonal organs and size survive close-up generation', () => {
  const seeds = [93107, 89384, 89563, 89742, 89921, 90100, 93113, 93127, 93131, 93133]
  seeds.forEach((seed, i) => {
    const species = assetCatalog[1456 + i].name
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
  assert.equal(names.length, 138)
  for (const [selected, alternate] of [[1463, 653], [1465, 654], [1459, 954], [1457, 958]]) {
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
  assert.equal(assetCatalog[1455].name, 'Pennsylvania Sedge')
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
    const entry = assetCatalog[1456 + i]
    assert.equal(entry.name, name)
    assert.equal(entry.regions.includes('michigan'), true)
    assert.equal(entry.kind, i === 0 || i >= 6 ? 'tree' : 'shrub')
  })
})

test('prairie specimens append in order with native ranges and mature heights', () => {
  const bounds = [
    ['Cup Plant', 1.5, 2.5],
    ['Prairie Dock', 1.5, 3],
    ['Oxeye Sunflower', 1, 1.5],
    ['Purple Prairie Clover', .3, .9],
    ['Nodding Wild Onion', .25, .6],
    ['Tall Coreopsis', 1.5, 2.5],
    ['Cylindrical Blazing Star', .25, .65],
    ['Whorled Milkweed', .3, .9],
    ['Hairy Beardtongue', .3, .75],
    ['Sky-blue Aster', .55, 1.2],
    ['Tussock Sedge', .5, 1.2],
    ['June Grass', .25, .7],
    ['Ohio Goldenrod', .5, 1.2],
    ['Prairie Phlox', .25, .6],
    ['Maryland Senna', 1, 2],
  ]
  bounds.forEach(([species, min, max], i) => {
    const entry = assetCatalog[1496 + i]
    assert.equal(entry.name, species)
    assert.ok(entry.regions.includes('michigan'))
    assert.ok(nativeCountries(entry.botanicalName).includes('usa'))
    const { foliage } = grow({ species })
    foliage.computeBoundingBox()
    const height = foliage.boundingBox.max.y
    assert.ok(height >= min && height <= max, `${species}: ${height}`)
  })
})
