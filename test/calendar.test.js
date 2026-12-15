import test from 'node:test'
import assert from 'node:assert/strict'
import { phenology, seasonWeather, grow, planForest } from '../src/index.js'
import { rules } from '../src/rules.js'
import data from '../docs/phenology/michigan-phenology.json' with { type: 'json' }

test('inclusive flowering and independent leaf and seed clocks', () => {
  for (const [day, stage] of [[98,'dormant'],[99,'emerging'],[102,'bud'],[109,'bloom'],[118,'bloom'],[119,'fading'],[127,'fading'],[128,'emerging'],[137,'seed'],[191,'vegetative'],[262,'fall'],[303,'winter']])
    assert.equal(phenology(1456, day).stage, stage)
  assert.ok(phenology(1456, 118).leafFrac < .6)
  assert.equal(phenology(1527, 299).seedFrac, 1)
  assert.equal(phenology(1527, 299).flowerOpen, 1)
  assert.equal(phenology(1454, 28).seedFrac, 1)
  assert.equal(phenology(1454, 29).seedFrac, 0)
  assert.equal(phenology(1454, 1, 0).day, 360)
  assert.equal(phenology(1454, 365, 12).day, 6)
  assert.equal(seasonWeather(290).snow, 0)
  assert.ok(seasonWeather(290).frost > 0 && seasonWeather(15).snow > 0)
})
test('calendar nulls and deterministic jitter', () => {
  for (const [id, row] of Object.entries(data)) {
    for (let day=1; day<=365; day++) {
      const s = phenology(id, day, 492)
      assert.equal(s.day, phenology(id, day, 492).day)
      assert.ok(Math.abs(s.day-day)<=6 || Math.abs(s.day-day)>=359)
      if (!row.bloom_start) assert.equal(s.flowerOpen, 0)
      if (!row.senesce) assert.equal(s.leafFrac, 1)
      for (const x of [s.heightFrac,s.leafFrac,s.flowerOpen,s.seedFrac,s.foliageColour.mix])
        assert.ok(x>=0 && x<=1, `${id} day ${day}: ${x}`)
    }
  }
  assert.throws(() => phenology(1454, 0), RangeError)
})
test('no date preserves recipes, geometry and plans; dated models share cohorts', () => {
  const species = 'Prairie Dropseed'
  const p = rules({species})
  assert.ok(!('phenology' in p))
  assert.deepEqual(grow(p).foliage.attributes.position.array, grow({...p,phenology:false}).foliage.attributes.position.array)
  assert.deepEqual(planForest(), planForest({}, {phenology:false}))
  const plan = planForest({}, {species:[species], count:12, speciesLimit:1, variants:1, phenology:{day:191.2}})
  assert.deepEqual(new Set(plan.instances.map(i=>plan.models[i.model].phenology.day)), new Set([185,191,197]))
  assert.equal(grow({species:'Serviceberry',phenology:{day:15}}).leaves, 0)
})
