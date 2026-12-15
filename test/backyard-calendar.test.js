import { seasonalRecipe, seasonWeather } from '../src/phenology.js'
import { rules } from '../src/rules.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readProject } from '../editor/projects.js'
import { grow, planForest } from '../src/index.js'

const project = JSON.parse(readFileSync(new URL('../docs/beds/oudolf-backyard.json', import.meta.url)))
test('backyard calendar keeps the survey and dates every active model', () => {
  const { config, species } = readProject(project)
  for (const day of [15, 79, 95, 121, 152, 191, 227, 263, 293, 319]) {
    const { models, instances } = planForest({}, { ...config, species, phenology: { day, cutback: 79 } })
    const active = new Set(instances.map(i => i.model))
    assert.equal(new Set([...active].map(i => models[i].species)).size, 22)
    assert.equal(instances.length, 911)
    for (const [i, item] of instances.entries()) {
      const m = models[item.model]
      assert.equal(m.phenology.siteDay, day)
      assert.equal(m.phenology.cutback, 79)
      assert.equal(item.x, config.placements[i].x - 10)
      assert.equal(item.z, config.placements[i].z - 7)
    }
  }
})
test('bergamot keeps its upstream default; dated heads have a separate winter form', () => {
  const species = 'Wild Bergamot'
  const positions = phenology => grow({species, phenology}).foliage.attributes.position.array
  assert.deepEqual(positions(undefined), positions(false))
  assert.ok(positions({day: 206}).length > positions({day: 15}).length)
})

test('summer drupes are geometry and winter clumps narrow without moving roots', () => {
  const fruit = day => grow({ species: 'Pagoda Dogwood', phenology: { day } }).foliage
  const july = fruit(191), june = fruit(153)
  assert.ok(july.userData.fruitClusters > 0)
  assert.ok(july.attributes.position.count > june.attributes.position.count)
  assert.equal(fruit(293).userData.fruitClusters, undefined)
  const spread = day => seasonalRecipe(rules({ species: 'Prairie Dropseed', phenology: { day } })).spread
  assert.ok(spread(15) < spread(227))
})

test('snow builds gradually and standing heads survive seed loss until maintenance', () => {
  for (let day = 335; day <= 344; day++) {
    const change = seasonWeather(day).snow - seasonWeather(day - 1).snow
    assert.ok(change > 0 && change < .16)
  }
  for (const species of ['Wild Bergamot', 'Gray-headed Coneflower', "Culver's Root", 'Rattlesnake Master']) {
    const recipe = phenology => seasonalRecipe(rules({ species, phenology }))
    assert.equal(recipe({ day: 84 }).season.seedFrac, 1)
    assert.equal(recipe({ day: 84, cutback: 79 }).season.seedFrac, 0)
    assert.ok(recipe({ day: 84, cutback: 79 }).height <= .1)
  }
})
