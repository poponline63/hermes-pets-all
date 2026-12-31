// Loaded with `node --import` before the tests run (see package.json).
import { register } from 'node:module'

register('./hooks.mjs', import.meta.url)
