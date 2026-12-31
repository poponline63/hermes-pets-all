// A failed pet.gallery call: the pane says so, and Refresh can recover.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { button, click, mountPane, stubHost, textOf, tileSlugs } from './helpers.mjs'

test('shows the error when the pet store cannot be read', async () => {
  stubHost({
    'pet.gallery': () => {
      throw new Error('gateway is down')
    }
  })
  const pane = await mountPane()

  const text = textOf(pane)
  assert.match(text, /could not read the pet store/)
  assert.match(text, /Error: gateway is down/)
  assert.deepEqual(tileSlugs(pane), [])
})

test('Refresh loads the list again after an error', async () => {
  let fail = true
  const calls = stubHost({
    'pet.gallery': () => {
      if (fail) throw new Error('gateway is down')
      return { active: 'amy', pets: [{ slug: 'amy', displayName: 'Amy', installed: true }] }
    },
    'pet.thumb': () => ({ ok: false })
  })
  const pane = await mountPane()
  assert.match(textOf(pane), /could not read the pet store/)

  fail = false
  await click(button(pane, 'Refresh'))

  assert.equal(calls.filter(call => call.method === 'pet.gallery').length, 2)
  assert.deepEqual(tileSlugs(pane), ['amy'])
  assert.doesNotMatch(textOf(pane), /Error:/)
  assert.match(textOf(pane), /1 shown of 1 matching \(1 installed\)/)
})
