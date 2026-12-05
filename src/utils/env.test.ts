import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function setPage(url: string) {
  vi.stubGlobal('window', { location: new URL(url) })
}

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('DEV', false)
  vi.stubEnv('VITE_PRINTER_PROXY', '')
  vi.stubEnv('VITE_PRINTER_HOST', '192.0.2.32')
  vi.stubEnv('VITE_PRINTER_HOST_OVERRIDE', '')
  vi.stubEnv('VITE_API_PORT', '7125')
  vi.stubEnv('VITE_UPLOAD_PORT', '80')
  vi.stubEnv('VITE_WEBCAM_PORT', '8000')
  setPage('http://192.0.2.33:4408/')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

async function urls() {
  const env = await import('./env')
  return {
    moonraker: env.getMoonrakerBaseUrl(),
    console: env.getMoonrakerOutputUrl(),
    upload: env.getUploadBaseUrl(),
    webcam: env.getWebcamBaseUrl(),
    printer: env.getWsUrl(),
  }
}

function directUrls(hostname: string) {
  return {
    moonraker: `http://${hostname}:7125`,
    console: `ws://${hostname}:7125/websocket`,
    upload: `http://${hostname}:80`,
    webcam: `http://${hostname}:8000`,
    printer: `ws://${hostname}:9999`,
  }
}

describe('printer connection URLs', () => {
  it('follows the browser hostname, ignoring the deploy address and dashboard port', async () => {
    expect(await urls()).toEqual(directUrls('192.0.2.33'))
    setPage('http://printer.local:4408/')
    expect(await urls()).toEqual(directUrls('printer.local'))
  })

  it('uses an explicit printer override when directly connecting from a different host', async () => {
    vi.stubEnv('VITE_PRINTER_HOST_OVERRIDE', '  printer.local  ')
    expect(await urls()).toEqual(directUrls('printer.local'))
  })

  it.each([
    { dev: true, proxy: '', page: 'http://localhost:5173/', wsOrigin: 'ws://localhost:5173' },
    { dev: false, proxy: 'true', page: 'https://dash.example:8443/', wsOrigin: 'wss://dash.example:8443' },
  ])('uses same-origin routes on $page in proxy mode', async ({ dev, proxy, page, wsOrigin }) => {
    vi.stubEnv('DEV', dev)
    vi.stubEnv('VITE_PRINTER_PROXY', proxy)
    vi.stubEnv('VITE_PRINTER_HOST_OVERRIDE', 'printer.local')
    setPage(page)
    expect(await urls()).toEqual({
      moonraker: '/api/moonraker',
      console: `${wsOrigin}/api/moonraker/websocket`,
      upload: '/api/printer-upload',
      webcam: '/api/printer-camera',
      printer: `${wsOrigin}/api/printer-ws`,
    })
  })
})
