// The search box: matches slug or display name, ignoring case and outer spaces.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mountPane, search, stubHost, textOf, tileSlugs } from './helpers.mjs'

async function paneWithPets() {
  stubHost({
    'pet.gallery': () => ({
      active: '',
      pets: [
        { slug: 'amy-fox', displayName: 'Amy', installed: true },
        { slug: 'bo', displayName: 'Bolt the Dog', installed: true },
        { slug: 'cat', displayName: 'Whiskers', installed: true }
      ]
    }),
    'pet.thumb': () => ({ ok: false })
  })
  return mountPane()
}

test('matches on the slug', async () => {
  const pane = await paneWithPets()
  await search(pane, 'fox')
  assert.deepEqual(tileSlugs(pane), ['amy-fox'])
  assert.match(textOf(pane), /1 shown of 1 matching \(3 installed\)/)
})

test('matches on the display name', async () => {
  const pane = await paneWithPets()
  await search(pane, 'whisk')
  assert.deepEqual(tileSlugs(pane), ['cat'])
})

test('ignores case and surrounding spaces', async () => {
  const pane = await paneWithPets()
  await search(pane, '  DOG ')
  assert.deepEqual(tileSlugs(pane), ['bo'])
})

test('shows none for a miss and everything again when cleared', async () => {
  const pane = await paneWithPets()
  await search(pane, 'zebra')
  assert.deepEqual(tileSlugs(pane), [])
  assert.match(textOf(pane), /0 shown of 0 matching \(3 installed\)/)

  await search(pane, '')
  assert.deepEqual(tileSlugs(pane), ['amy-fox', 'bo', 'cat'])
})
