/**
 * Environment / connection helpers. Single source of truth for the printer
 * host and the various port numbers; previously duplicated across
 * api/client.ts, api/creality.ts, composables/usePrinterWs.ts and
 * composables/useWebcam.ts.
 */

const HOST_OVERRIDE = import.meta.env.VITE_PRINTER_HOST_OVERRIDE?.trim()
const API_PORT = import.meta.env.VITE_API_PORT || '7125'
const UPLOAD_PORT = import.meta.env.VITE_UPLOAD_PORT || '80'
const WEBCAM_PORT = import.meta.env.VITE_WEBCAM_PORT || '8000'
const WS_PORT = '9999'

const proxied = import.meta.env.DEV || import.meta.env.VITE_PRINTER_PROXY === 'true'

function getPrinterHost(): string {
  return HOST_OVERRIDE || window.location.hostname
}

function getProxiedWsUrl(path: string): string {
  const scheme = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${scheme}//${window.location.host}${path}`
}

/**
 * Dev or proxy-enabled build: same-origin routes (also support HTTPS).
 * Default production build: direct connections to the hostname serving K2Dash.
 */
export function getMoonrakerBaseUrl(): string {
  if (proxied) return '/api/moonraker'
  return `http://${getPrinterHost()}:${API_PORT}`
}

export function getMoonrakerOutputUrl(): string {
  if (proxied) return getProxiedWsUrl('/api/moonraker/websocket')
  return `ws://${getPrinterHost()}:${API_PORT}/websocket`
}

export function getUploadBaseUrl(): string {
  if (proxied) return '/api/printer-upload'
  return `http://${getPrinterHost()}:${UPLOAD_PORT}`
}

export function getWebcamBaseUrl(): string {
  if (proxied) return '/api/printer-camera'
  return `http://${getPrinterHost()}:${WEBCAM_PORT}`
}

export function getWsUrl(): string {
  if (proxied) return getProxiedWsUrl('/api/printer-ws')
  return `ws://${getPrinterHost()}:${WS_PORT}`
}
