// Stand-in for the desktop app's `@hermes/plugin-sdk`. Tests swap `host.request` and
// `host.openWorkspace` per case; nothing here reaches a real gateway.

export const PALETTE_AREA = 'palette'
export const KEYBINDS_AREA = 'keybinds'
export const STATUSBAR_AREAS = { left: 'statusbar.left', right: 'statusbar.right' }

export const host = {
  request: async method => {
    throw new Error(`no stub for ${method}`)
  },
  openWorkspace: undefined
}
