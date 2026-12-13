import test from 'node:test'
import assert from 'node:assert/strict'
import { community, drift } from '../src/forest/michigan.js'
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
