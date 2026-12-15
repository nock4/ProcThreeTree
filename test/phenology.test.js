import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assetCatalog } from '../src/index.js'
import { michiganRows } from '../src/plants/michigan.js'

const calendar = JSON.parse(readFileSync(new URL('../docs/phenology/michigan-phenology.json', import.meta.url)))
const ids = [188, 299, 307, ...michiganRows.map((_, i) => i + 1441)]
const habits = ['standing-tan', 'standing-dark-seedheads', 'collapses', 'evergreen', 'semi-evergreen',
  'woody-bare', 'woody-persistent-fruit', 'woody-evergreen']
const hex = /^#[0-9a-f]{6}$/i

test('Michigan calendar covers every local recipe and the three garden additions', () => {
  assert.equal(ids.length, 103)
  assert.deepEqual(Object.keys(calendar), ids.map(String))
  for (const id of ids) {
    const r = calendar[id]
    const fern = [1493, 1494, 1495].includes(id)
    const ordered = (...keys) => {
      let prev = 0
      for (const key of keys) {
        const day = r[key]
        assert.ok(Number.isInteger(day) && day > prev && day <= 365, `${id}: ${key}`)
        prev = day
      }
    }
    assert.equal(r.name, assetCatalog[id].name)
    assert.equal(r.taxon, assetCatalog[id].botanicalName)
    for (const key of ['guild', 'month_notes', 'fall_colour_note']) assert.ok(r[key]?.trim(), `${id}: ${key}`)
    assert.equal(r.guild === 'ferns', fern)
    assert.ok(['low', 'med', 'high'].includes(r.confidence))
    assert.ok(Array.isArray(r.sources) && r.sources.length > 0)
    for (const url of r.sources) assert.equal(new URL(url).protocol, 'https:')
    assert.ok(habits.includes(r.winter_habit))
    assert.match(r.fall_colour_hex, hex)
    assert.match(r.winter_colour_hex, hex)
    ordered('emerge', 'leafout_full', 'fall_colour_start', 'fall_colour_peak')
    if (r.winter_habit.endsWith('evergreen')) assert.equal(r.senesce, null)
    else ordered('fall_colour_peak', 'senesce')
    ordered('emerge', 'seed_start')
    if (r.seed_persist_until <= 59) ordered('seed_persist_until', 'emerge')
    else ordered('seed_start', 'seed_persist_until')
    const bloom = ['bud_start', 'bloom_start', 'bloom_peak', 'bloom_end']
    if (fern) {
      for (const key of [...bloom, 'flower_colour_hex']) assert.equal(r[key], null)
      assert.equal(r.height_progression.bloom_start, null)
    } else {
      ordered('emerge', ...bloom)
      if (id !== 1527) ordered('bloom_start', 'seed_start') // witch hazel ripens last year's crop
      assert.match(r.flower_colour_hex, hex)
    }
    for (const key of ['emerge_plus_14', 'emerge_plus_30', ...(fern ? [] : ['bloom_start'])]) {
      const h = r.height_progression[key]
      assert.ok(Number.isFinite(h) && h > 0 && h <= 1, `${id}: ${key}`)
    }
  }
})
