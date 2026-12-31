// Pet list loading: which pets show, in what order, and what the header counts.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mountPane, stubHost, textOf, tileSlugs, tileText } from './helpers.mjs'

const noThumb = () => ({ ok: false })

test('asks the gallery for local pets only and shows just the installed ones', async () => {
  const calls = stubHost({
    'pet.gallery': () => ({
      active: '',
      pets: [
        { slug: 'amy', displayName: 'Amy', installed: true },
        { slug: 'ghost', displayName: 'Ghost', installed: false },
        { slug: 'bo', displayName: 'Bo', installed: true }
      ]
    }),
    'pet.thumb': noThumb
  })
  const pane = await mountPane()

  const galleryCalls = calls.filter(call => call.method === 'pet.gallery')
  assert.equal(galleryCalls.length, 1)
  assert.deepEqual(galleryCalls[0].params, { localOnly: true })
  assert.deepEqual(tileSlugs(pane), ['amy', 'bo'])
  assert.match(textOf(pane), /2 shown of 2 matching \(2 installed\)/)
})

test('sorts the active pet first, then generated pets, then by display name', async () => {
  stubHost({
    'pet.gallery': () => ({
      active: 'zed',
      pets: [
        { slug: 'bo', displayName: 'Bo', installed: true },
        { slug: 'gen-b', displayName: 'Zap', installed: true, generated: true },
        { slug: 'amy', displayName: 'Amy', installed: true },
        { slug: 'zed', displayName: 'Zed', installed: true },
        { slug: 'gen-a', displayName: 'Ace', installed: true, generated: true },
        // No display name: sorts and shows by slug.
        { slug: 'cat', installed: true }
      ]
    }),
    'pet.thumb': noThumb
  })
  const pane = await mountPane()

  assert.deepEqual(tileSlugs(pane), ['zed', 'gen-a', 'gen-b', 'amy', 'bo', 'cat'])
  assert.match(tileText(pane, 'zed'), /active/)
  assert.doesNotMatch(tileText(pane, 'amy'), /active/)
  assert.match(tileText(pane, 'gen-a'), /generated/)
  assert.equal(tileText(pane, 'cat'), 'cat cat')
})

test('treats a gallery reply with no pet list as an empty store', async () => {
  for (const reply of [null, {}, { pets: 'not a list' }]) {
    stubHost({ 'pet.gallery': () => reply, 'pet.thumb': noThumb })
    const pane = await mountPane()
    assert.deepEqual(tileSlugs(pane), [], `reply ${JSON.stringify(reply)}`)
    assert.match(textOf(pane), /0 shown of 0 matching \(0 installed\)/)
  }
})
