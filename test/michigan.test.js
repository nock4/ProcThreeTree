import { test } from 'node:test'
import assert from 'node:assert/strict'
import { collections } from '../editor/catalog.js'
import { assetCatalog, rules } from '../src/index.js'
import { findSpecies } from '../src/catalog.js'

test('Michigan library matches the native region across catalog generations', () => {
  const names = findSpecies({ tags: ['michigan'] }).map((s) => s.name)
  assert.deepEqual(Object.keys(collections.michigan), names)
  assert.equal(names.length, 93)
  for (const name of ['Sugar Maple', 'Wild Bergamot', 'Northern Maidenhair', 'Broadleaf Cattail'])
    assert.ok(names.includes(name))
  assert.ok(!names.includes('English Oak'))
})

test('Michigan woody presets follow sedge without shifting its ID or seed', () => {
  assert.equal(assetCatalog[654].name, 'Pennsylvania Sedge')
  assert.equal(rules({ species: 'Pennsylvania Sedge' }).seed, 89026)
  const names = [
    'Serviceberry',
    'Ninebark',
    'American Elderberry',
    'Spicebush',
    'Black Chokeberry',
    'Winterberry',
    'Staghorn Sumac',
    'American Beech',
    'Black Cherry',
    'Sassafras',
  ]
  names.forEach((name, i) => {
    const entry = assetCatalog[655 + i]
    assert.equal(entry.name, name)
    assert.ok(entry.regions.includes('michigan'))
    assert.equal(entry.kind, i === 0 || i >= 6 ? 'tree' : 'shrub')
  })
})
