import { readFileSync } from 'node:fs'
import { michiganNative } from '../src/plants/michigan.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  countryCatalog,
  usaCollections,
  nativeCountries,
  countrySource,
  speciesCatalog,
  findSpecies,
} from '../src/index.js'
import { collections } from '../editor/catalog.js'

test('country filters count plant presets once and keep native-range evidence separate from scene tags', () => {
  assert.equal(Object.keys(countryCatalog).length, 13)
  const names = (items) => items.map((x) => x.name)
  for (const [key, { plants, native, target }] of Object.entries(countryCatalog)) {
    assert.ok(Number.isInteger(target) && target > 0)
    assert.ok(plants.length >= target, key + ' below country target')
    for (const kind of ['tree', 'shrub', 'flower', 'grass'])
      assert.ok(
        native.some((plant) => plant.kind === kind),
        key + ' lacks native ' + kind,
      )
    assert.deepEqual(plants, findSpecies({ tags: [key] }), key)
    assert.deepEqual(names(plants), Object.keys(collections[key]))
    assert.deepEqual(names(native), Object.keys(collections[key + '-native']))
    assert.equal(new Set(names(plants)).size, plants.length)
    assert.ok(native.length > 0 && native.length <= plants.length)
    for (const s of native) {
      assert.ok(plants.includes(s) && nativeCountries(s.botanicalName).includes(key))
      assert.ok(countrySource(s.botanicalName)?.startsWith('https://powo.science.kew.org/taxon/'))
    }
  }
  for (const s of speciesCatalog) assert.equal(new Set(s.regions).size, s.regions.length, s.name)
  for (const name of ['unknown', 'constructor', '__proto__', 'toString']) {
    assert.deepEqual(nativeCountries(name), [])
    assert.equal(countrySource(name), undefined)
  }
  assert.ok(collections.usa['Apple Tree'])
  assert.ok(!collections['usa-native']['Apple Tree'])
  assert.ok(!collections.australia['Eucalypt Bark Ribbons'])
  assert.ok(!collections['uk-native']['Almond Tree'])
  assert.ok(!collections['canada-native']['Florida Maple'])
  assert.ok(collections['usa-native']['Big Bluestem'])
  assert.ok(collections['canada-native']['Red Elderberry'])
  assert.ok(collections['usa-native']['Grey Alder'])
})

test('Michigan lists only US natives with a Michigan Flora N record and a Kew source', () => {
  const { plants } = usaCollections.michigan
  const guide = readFileSync(new URL('../docs/michigan.md', import.meta.url), 'utf8')
  assert.equal(plants.length, 117)
  assert.equal(new Set(Object.values(michiganNative)).size, plants.length)
  assert.deepEqual(plants.map((p) => p.name), Object.keys(collections.michigan))
  assert.deepEqual(plants.map((p) => p.botanicalName).sort(), Object.keys(michiganNative).sort())
  assert.ok(collections.michigan['Red Maple'])
  assert.ok(!collections.michigan['Red Mangrove'])
  for (const plant of plants) {
    const name = plant.botanicalName
    const record = michiganNative[name]
    const source = countrySource(name)
    assert.ok(countryCatalog.usa.native.includes(plant), name)
    assert.ok(Number.isInteger(record) && record > 0, name)
    assert.ok(source?.startsWith('https://powo.science.kew.org/taxon/'), name)
    assert.ok(guide.includes(`| ${name} | [N](https://michiganflora.net/record/${record}) | [POWO](${source}) |`), name)
  }
})
