import { bank } from '../src/forest/bed.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readProject } from '../editor/projects.js'
import { planForest } from '../src/forest/plan.js'

for (const [bed, soil] of [['prairie', 'loam'], ['wet', 'mud'], ['wood', 'litter']]) {
  test(`Michigan ${bed} opens with a living ground layer and seeded species`, () => {
    const url = new URL(`../docs/beds/${bed}.json`, import.meta.url)
    const { species, config, ground } = readProject(JSON.parse(readFileSync(url, 'utf8')))
    assert.equal(config.bed, bed)
    assert.equal(ground.soil, soil)
    const plain = planForest({}, { ...config, bed: undefined, species })
    assert.ok(!('bed' in plain.config))
    const planted = planForest({}, { ...config, species })
    const options = { ...config, species, nearDetail: { cap: 24 } }
    const near = planForest({}, options)
    assert.deepEqual(near, planForest({}, options))
    const close = near.models.filter(m => m.detail === 'closeup')
    assert.equal(new Set(close.map(m => m.seed)).size, 24)
    assert.ok(near.instances.some(p => Math.abs(p.lean) > .05))
    assert.deepEqual(near.instances.map(p => [p.x, p.z]), planted.instances.map(p => [p.x, p.z]))
    if (bed === 'wet') {
      const pads = []
      for (const p of planted.instances) {
        const name = planted.models[p.model].species
        const aquatic = ['Fragrant White Water Lily', 'Broad-leaved Arrowhead'].includes(name)
        assert.equal(bank(planted.site, p.x, p.z) < 0, aquatic)
        if (name === 'Fragrant White Water Lily') {
          for (const q of pads) assert.ok(Math.hypot(q.x - p.x, q.z - p.z) > .4 * (q.width + p.width))
          pads.push(p)
        }
      }
      assert.ok(pads.length > 1)
      const iris = planted.instances.findIndex(p => planted.models[p.model].species === 'Blue Flag Iris')
      assert.ok(planted.instances[iris].height < plain.instances[iris].height * .7)
    }
    if (bed === 'wood') {
      // Only the colonies should tighten; the low matrix must span the plot.
      const matrix = name => ['Pennsylvania Sedge', 'Wild Ginger'].includes(name)
      const cover = planted.instances.filter(p => matrix(planted.models[p.model].species))
      assert.ok(cover.length > config.count / 2)
      for (const x of [-1, 1]) for (const z of [-1, 1])
        assert.ok(cover.filter(p => p.x * x > 0 && p.z * z > 0).length > 40)
      function spread(plan) {
        const herbs = plan.instances.filter(p => !matrix(plan.models[p.model].species))
        return herbs.reduce((sum, p) => {
          const mother = plan.instances[p.group]
          return sum + Math.hypot(p.x - mother.x, p.z - mother.z)
        }, 0) / herbs.length
      }
      assert.ok(spread(planted) < spread(plain) * .5)
    }
    assert.ok(ground.density > 0)
    const { models, instances } = planForest({}, { ...config, species })
    const names = instances.map(p => models[p.model].species)
    assert.equal(new Set(names).size, bed === 'wet' ? 6 : 10)
    assert.deepEqual(new Set(names), new Set(species))
    if (bed === 'prairie') {
      const grasses = new Set(['Little Bluestem (Michigan)', 'Prairie Dropseed', 'Indian Grass', 'Sideoats Grama', 'June Grass'])
      const fraction = names.filter(name => grasses.has(name)).length / names.length
      assert.ok(fraction >= .5 && fraction <= .7)
    }
  })
}
