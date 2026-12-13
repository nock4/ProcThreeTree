import test from 'node:test'
import assert from 'node:assert/strict'
import { community, communityGround, drift } from '../src/forest/michigan.js'
import { rules } from '../src/rules.js'

test('Michigan beds mix every layer with deterministic, distinct sibling seeds', () => {
  for (const [site, count] of [['prairie', 10], ['wet', 9], ['wood', 12]]) {
    const bed = community(site)
    assert.deepEqual(bed, community(site))
    assert.equal(new Set(bed.map(p => p.recipe.species)).size, count)
    assert.equal(new Set(bed.map(p => p.recipe.seed)).size, bed.length)
    for (const { x, z, recipe } of bed) {
      assert.ok(Number.isFinite(x + z))
      assert.equal(rules(recipe).seed, recipe.seed)
    }
  }
  const [{ recipe }] = drift([1005], 5, 219, .5)
  assert.equal(rules(recipe).arching, true)
  assert.equal(rules({ species: recipe.species }).arching, undefined)
})


test('colony centres are occupied and wet seed clouds vary', () => {
  const bed = drift([1040], 32, 614, .29)
  assert.equal(Math.hypot(bed[0].x, bed[0].z), 0)
  assert.ok(bed.some(p => p.recipe.sterile) && bed.some(p => !p.recipe.sterile))
  assert.ok(communityGround('prairie').dryness > .6)
  const clouds = community('wet').filter(p => p.recipe.species === 'Tufted Hairgrass')
  assert.ok(new Set(clouds.map(p => p.recipe.tips)).size > 1)
  assert.ok(new Set(clouds.map(p => p.recipe.density)).size > 3)
})
