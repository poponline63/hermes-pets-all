// Large stores: 240 tiles at a time, Load more, and a new search starts over.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { button, click, hasButton, manyPets, mountPane, search, stubHost, textOf, tiles } from './helpers.mjs'

test('renders 240 pets at a time and loads the rest on demand', async () => {
  stubHost({ 'pet.gallery': () => ({ active: '', pets: manyPets(500) }), 'pet.thumb': () => ({ ok: false }) })
  const pane = await mountPane()

  assert.equal(tiles(pane).length, 240)
  assert.match(textOf(pane), /240 shown of 500 matching \(500 installed\)/)
  assert.ok(hasButton(pane, 'Load 240 more (260 left)'))

  await click(button(pane, 'Load '))
  assert.equal(tiles(pane).length, 480)
  assert.ok(hasButton(pane, 'Load 20 more (20 left)'))

  await click(button(pane, 'Load '))
  assert.equal(tiles(pane).length, 500)
  assert.match(textOf(pane), /500 shown of 500 matching/)
  assert.equal(hasButton(pane, 'Load '), false)
})

test('a new search goes back to the first page', async () => {
  stubHost({ 'pet.gallery': () => ({ active: '', pets: manyPets(500) }), 'pet.thumb': () => ({ ok: false }) })
  const pane = await mountPane()

  await click(button(pane, 'Load '))
  assert.equal(tiles(pane).length, 480)

  await search(pane, 'pet')
  assert.equal(tiles(pane).length, 240)
  assert.ok(hasButton(pane, 'Load 240 more (260 left)'))
})

test('shows no Load more button when everything fits', async () => {
  stubHost({ 'pet.gallery': () => ({ active: '', pets: manyPets(240) }), 'pet.thumb': () => ({ ok: false }) })
  const pane = await mountPane()
  assert.equal(tiles(pane).length, 240)
  assert.equal(hasButton(pane, 'Load '), false)
})
