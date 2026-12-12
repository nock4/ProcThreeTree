import { test } from 'node:test'
import assert from 'node:assert/strict'
import { grow, assetCatalog } from '../src/index.js'
import { specimenDetail } from '../editor/detail.js'

// Mature bounds in metres, not recipe.height: heads and panicles extend above stems.
test('Michigan specimens fit their mature height ranges and reproduce from seed', () => {
  const ranges = [
    [1, 0.3, 0.61],
    [2, 0.91, 1.53],
    [5, 0.91, 1.83],
    [7, 0.3, 0.61],
    [8, 0.3, 0.77],
    [9, 0.35, 0.46],
    [11, 0.45, 1.22],
    [12, 0.61, 1.22],
    [14, 0.15, 0.205],
    [0, 0.91, 1.53],
    [3, 0.91, 1.83],
    [4, 0.91, 1.53],
    [6, 1.21, 2.14],
    [10, 0.6, 0.92],
    [13, 0.6, 0.92],
  ]
  for (const [offset, min, max] of ranges) {
    const species = assetCatalog[640 + offset].name
    const recipe = { species, detail: specimenDetail(species) }
    assert.equal(recipe.detail, 'closeup')
    const { foliage } = grow(recipe)
    foliage.computeBoundingBox()
    const height = foliage.boundingBox.max.y
    assert.ok(height >= min && height <= max, `${species}: ${height}`)
    assert.deepEqual(foliage.attributes.position.array, grow(recipe).foliage.attributes.position.array)
    assert.equal(grow({ ...recipe, density: 0 }).leaves, 0)
  }
})
