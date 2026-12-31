// Clicking a tile adopts the pet through pet.select.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { act } from 'react-test-renderer'
import { click, deferred, mountPane, settle, stubHost, textOf, tile, tileText } from './helpers.mjs'

const gallery = () => ({
  active: 'amy',
  pets: [
    { slug: 'amy', displayName: 'Amy', installed: true },
    { slug: 'bo', displayName: 'Bo', installed: true }
  ]
})

test('selects the clicked pet and marks it active', async () => {
  const calls = stubHost({ 'pet.gallery': gallery, 'pet.thumb': () => ({ ok: false }), 'pet.select': () => ({ ok: true }) })
  const pane = await mountPane()
  assert.match(tileText(pane, 'amy'), /active/)

  await click(tile(pane, 'bo'))

  assert.deepEqual(calls.filter(call => call.method === 'pet.select').map(call => call.params), [{ slug: 'bo' }])
  assert.match(tileText(pane, 'bo'), /active/)
  assert.doesNotMatch(tileText(pane, 'amy'), /active/)
  assert.match(textOf(pane), /bo is now active/)
})

test('disables the tile while its request runs', async () => {
  const pending = deferred()
  stubHost({ 'pet.gallery': gallery, 'pet.thumb': () => ({ ok: false }), 'pet.select': () => pending.promise })
  const pane = await mountPane()

  await act(async () => {
    tile(pane, 'bo').props.onClick()
  })
  assert.equal(tile(pane, 'bo').props.disabled, true)

  pending.resolve({ ok: true })
  await settle()
  assert.equal(tile(pane, 'bo').props.disabled, false)
})

test('keeps the old pet active and shows the reason when adopting fails', async () => {
  stubHost({
    'pet.gallery': gallery,
    'pet.thumb': () => ({ ok: false }),
    'pet.select': () => {
      throw new Error('sprite missing')
    }
  })
  const pane = await mountPane()

  await click(tile(pane, 'bo'))

  assert.match(textOf(pane), /sprite missing/)
  assert.match(tileText(pane, 'amy'), /active/)
  assert.doesNotMatch(tileText(pane, 'bo'), /active/)
  assert.equal(tile(pane, 'bo').props.disabled, false)
})
