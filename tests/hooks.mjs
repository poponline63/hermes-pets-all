// Module resolution hooks for the test run.
//
// desktop/plugin.js is loaded by the Hermes desktop app, which supplies `react` and
// `@hermes/plugin-sdk`. Under Node those come from here instead: the SDK from a small
// stub, and React from this folder's node_modules, so the plugin needs no package.json.

const STUB_SDK = new URL('./stubs/plugin-sdk.mjs', import.meta.url).href
const HERE = new URL('./', import.meta.url).href
const PLUGIN = new URL('../desktop/plugin.js', import.meta.url).href

export async function resolve(specifier, context, nextResolve) {
  if (specifier === '@hermes/plugin-sdk') {
    return { url: STUB_SDK, format: 'module', shortCircuit: true }
  }
  if (context.parentURL === PLUGIN && !specifier.startsWith('.') && !specifier.startsWith('node:')) {
    return nextResolve(specifier, { ...context, parentURL: HERE + 'index.js' })
  }
  const resolved = await nextResolve(specifier, context)
  if (resolved.url === PLUGIN) {
    return { ...resolved, format: 'module' }
  }
  return resolved
}
