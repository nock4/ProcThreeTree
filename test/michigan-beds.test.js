import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readProject } from '../editor/projects.js'
import { planForest } from '../src/forest/plan.js'

for (const [bed, soil] of [['prairie', 'loam'], ['wet', 'mud'], ['wood', 'litter']]) {
  test(`Michigan ${bed} opens with a living ground layer and six seeded species`, () => {
    const url = new URL(`../docs/beds/${bed}.json`, import.meta.url)
    const { species, config, ground } = readProject(JSON.parse(readFileSync(url, 'utf8')))
    assert.equal(config.bed, bed)
    assert.equal(ground.soil, soil)
    const plain = planForest({}, { ...config, bed: undefined, species })
    assert.ok(!('bed' in plain.config))
    const planted = planForest({}, { ...config, species })
    if (bed === 'wet') {
      const iris = planted.instances.findIndex(p => planted.models[p.model].species === 'Blue Flag Iris')
      assert.ok(planted.instances[iris].height < plain.instances[iris].height * .7)
    }
    if (bed === 'wood') {
      const spread = plan => plan.instances.reduce((sum, p) => {
        const mother = plan.instances[p.group]
        return sum + Math.hypot(p.x - mother.x, p.z - mother.z)
      }, 0)
      assert.ok(spread(planted) < spread(plain) * .87)
    }
    assert.ok(ground.density > 0)
    const { models, instances } = planForest({}, { ...config, species })
    const names = instances.map(p => models[p.model].species)
    assert.equal(new Set(names).size, 6)
    assert.deepEqual(new Set(names), new Set(species))
    if (bed === 'prairie') {
      const grasses = new Set(['Little Bluestem (Michigan)', 'Prairie Dropseed', 'Indian Grass'])
      const fraction = names.filter(name => grasses.has(name)).length / names.length
      assert.ok(fraction >= .5 && fraction <= .7)
    }
  })
}
