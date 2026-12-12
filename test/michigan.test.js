import { test } from 'node:test'
import assert from 'node:assert/strict'
import { collections } from '../editor/catalog.js'
import { findSpecies } from '../src/catalog.js'

test('Michigan library matches the native region across catalog generations', () => {
  const names = findSpecies({ tags: ['michigan'] }).map((s) => s.name)
  assert.deepEqual(Object.keys(collections.michigan), names)
  assert.equal(names.length, 83)
  for (const name of ['Sugar Maple', 'Wild Bergamot', 'Northern Maidenhair', 'Broadleaf Cattail'])
    assert.ok(names.includes(name))
  assert.ok(!names.includes('English Oak'))
})
