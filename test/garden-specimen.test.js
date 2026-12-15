import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createSmoketree, smoketree} from '../src/garden-specimen.js'
import {assetCatalog} from '../src/index.js'

test('cultivated specimen stays separate, loses smoke before leaves and overwinters bare', () => {
  assert.match(smoketree.name, /US native, not Michigan native/)
  assert.ok(!Object.values(assetCatalog).some(row => row.name === smoketree.name))
  for (const [day, layers] of [[20,1],[124,1],[125,2],[166,3],[212,3],[222,2],[288,2],[310,1]]) {
    const tree = createSmoketree(T, day)
    assert.equal(tree.children.length, layers)
    const size = new T.Box3().setFromObject(tree).getSize(new T.Vector3())
    assert.ok(size.y > 6 && size.y < 9.2)
    if (layers > 1) {
      const color = new T.Color()
      tree.children[1].getColorAt(0, color)
      assert.equal(color.r > color.g, day === 288)
    }
  }
})
