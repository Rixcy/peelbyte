import assert from 'node:assert/strict'
import test from 'node:test'
import { changeQuantity, restoreBasket, totals } from '../src/basket.ts'
import { packs, stickerIds, type Product } from '../src/catalogue.ts'

const mixed: Product = { kind: 'pack', id: 'yes-bot' }
const repeats: Product = { kind: 'repeat', id: 'right' }
const custom: Product = { kind: 'custom', text: 'More tabs', ink: 'Mint', shape: 'Speech' }

test('only mixed packs of five or ten, with each design in exactly one five-pack', () => {
  const sheets = Object.values(packs).map(pack => pack.designs)
  for (const sheet of sheets) {
    assert.ok(sheet.length === 5 || sheet.length === 10)
    assert.equal(new Set(sheet).size, sheet.length)
  }
  assert.deepEqual(sheets.filter(ids => ids.length === 5).flat().sort(), [...stickerIds].sort())
})

test('the entire basket gets the best rate, plus one UK delivery charge', () => {
  const five = changeQuantity([], mixed, 1)
  assert.deepEqual(totals(five), { count: 5, subtotal: 900, saving: 0, shipping: 350, total: 1250 })
  const ten = changeQuantity(five, repeats, 1)
  assert.deepEqual(totals(ten), { count: 10, subtotal: 1600, saving: 200, shipping: 350, total: 1950 })
  assert.deepEqual(totals([{ product: { kind: 'pack', id: 'ai-double' }, quantity: 1 }]), totals(ten))
  const twenty = changeQuantity(ten, custom, 1)
  assert.equal(totals(twenty).total, 3550)
  const bulk = changeQuantity(twenty, repeats, 1)
  assert.deepEqual(totals(bulk), { count: 25, subtotal: 3500, saving: 1000, shipping: 350, total: 3850 })
  assert.deepEqual(changeQuantity(bulk, repeats, -1), twenty)
  assert.equal(totals(changeQuantity(five, mixed, -1)).total, 0)
})

test('custom colours remain distinct after reload and broken saved lines cannot affect totals', () => {
  const lemon: Product = { ...custom, ink: 'Lemon' }
  const valid = changeQuantity(changeQuantity([], custom, 1), lemon, 2)
  const restored = restoreBasket([
    ...JSON.parse(JSON.stringify(valid)), null,
    { product: { kind: 'pack', id: 'retired' }, quantity: 3 },
    { product: { ...custom, ink: 'unknown' }, quantity: 2 },
    { product: mixed, quantity: 0.2 },
  ])
  assert.equal(totals(restored).total, 4550)
  assert.deepEqual(changeQuantity(restored, lemon, -2), [{ product: custom, quantity: 1 }])
})
