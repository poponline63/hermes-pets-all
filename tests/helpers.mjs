// Shared test helpers: mount the All Pets pane against a stubbed host and read what it shows.

import { act, create } from 'react-test-renderer'
import { host } from './stubs/plugin-sdk.mjs'
import plugin from '../desktop/plugin.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

/** A promise you settle by hand, to hold a request open mid-test. */
export function deferred() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

/** Build `count` installed pets named pet-000, pet-001, ... */
export function manyPets(count) {
  return Array.from({ length: count }, (_, i) => {
    const n = String(i).padStart(3, '0')
    return { slug: `pet-${n}`, displayName: `Pet ${n}`, installed: true }
  })
}

/**
 * Point host.request at per-method handlers and record every call.
 * Unlisted methods reject, so a test notices a request it did not expect.
 */
export function stubHost(handlers) {
  const calls = []
  host.openWorkspace = undefined
  host.request = async (method, params) => {
    calls.push({ method, params })
    const handler = handlers[method]
    if (!handler) throw new Error(`unexpected request ${method}`)
    return handler(params)
  }
  return calls
}

/** The pane element, taken from the plugin's own registration (page fallback path). */
function paneElement() {
  const entries = []
  plugin.register({
    register: entry => entries.push(entry),
    registerMany: list => entries.push(...list)
  })
  const route = entries.find(entry => entry.area === 'routes')
  return route.render()
}

/** Let pending promises and effects settle. */
export async function settle() {
  for (let i = 0; i < 5; i += 1) {
    await act(async () => {})
  }
}

export async function mountPane() {
  let renderer
  await act(async () => {
    renderer = create(paneElement())
  })
  await settle()
  return renderer
}

/** All text in the rendered tree, joined with single spaces. */
export function textOf(node) {
  const parts = []
  const walk = n => {
    if (n == null) return
    if (typeof n === 'string') parts.push(n)
    else if (Array.isArray(n)) n.forEach(walk)
    else walk(n.children)
  }
  walk(node && node.toJSON ? node.toJSON() : node)
  return parts.join(' ')
}

/** Pet tiles in display order (each tile is a button titled with its slug). */
export function tiles(renderer) {
  return renderer.root.findAll(n => n.type === 'button' && typeof n.props.title === 'string')
}

export const tileSlugs = renderer => tiles(renderer).map(tile => tile.props.title)

export function tile(renderer, slug) {
  return renderer.root.find(n => n.type === 'button' && n.props.title === slug)
}

/** Text on one tile, e.g. to check for the "active" badge. */
export const tileText = (renderer, slug) => collect(tile(renderer, slug))

function collect(instance) {
  const parts = []
  const walk = n => {
    if (typeof n === 'string') parts.push(n)
    else if (n && n.children) n.children.forEach(walk)
  }
  walk(instance)
  return parts.join(' ')
}

export function button(renderer, label) {
  return renderer.root.find(n => n.type === 'button' && collect(n).startsWith(label))
}

export function hasButton(renderer, label) {
  return renderer.root.findAll(n => n.type === 'button' && collect(n).startsWith(label)).length > 0
}

export async function click(node) {
  await act(async () => {
    node.props.onClick()
  })
  await settle()
}

export async function search(renderer, value) {
  const input = renderer.root.findByType('input')
  await act(async () => {
    input.props.onChange({ target: { value } })
  })
  await settle()
}
