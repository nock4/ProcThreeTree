import test from 'node:test'
import assert from 'node:assert/strict'
import { generateMaps } from '../src/maps.js'
import { rules } from '../src/rules.js'
import { blades } from '../src/assets/michigan/blades.js'

test('image blades are opt-in and confined to Michigan hero atlases', () => {
  assert.equal(rules({ species: 'English Oak', detail: 'closeup', leafImages: true }).leafImages, undefined)
  for (const [species, images] of Object.entries(blades)) {
    assert.ok(JSON.stringify(images).length < 512000)
    assert.equal(rules({ species, leafImages: true }).leafImages, undefined)
    const input = { species, detail: 'closeup', resolution: 256 }
    const maps = generateMaps({ ...input, leafImages: true }, 'leaf')
    const old = generateMaps(input, 'leaf')
    assert.notDeepEqual(maps.albedo.image.data, old.albedo.image.data)
    assert.notDeepEqual(maps.normal.image.data, old.normal.image.data)
    assert.ok(maps.orm.image.data.some((v, i) => i % 4 === 3 && v < 200 && v > 0))
  }
})
