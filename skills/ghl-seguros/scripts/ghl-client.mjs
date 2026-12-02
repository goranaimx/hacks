#!/usr/bin/env node
// Cliente mínimo de la API v2 de HighLevel (GoHighLevel).
// Node 20+, fetch nativo, sin dependencias.
//
// Variables de entorno:
//   GHL_API_KEY       PIT de la subcuenta (obligatorio). Nunca lo pegues en el chat.
//   GHL_LOCATION_ID   Location ID de la subcuenta (obligatorio). Única subcuenta donde se permite escribir.
//   GHL_LOG_FILE      Ruta del log JSONL (opcional, por defecto ./logs/ghl.jsonl).
//   GHL_DRY_RUN=1     Igual que --dry-run.
//
// Uso como librería:
//   import { get, post, put, del } from './ghl-client.mjs'
//   const loc = await get(`/locations/${process.env.GHL_LOCATION_ID}`)
//
// Uso por línea de comandos (lecturas rápidas; las escrituras respetan --dry-run):
//   node ghl-client.mjs GET "/contacts/?locationId=$GHL_LOCATION_ID&limit=5"
//   node ghl-client.mjs POST /contacts/search '{"locationId":"...","pageLimit":10}' --dry-run
//
// Garantías:
//   - Header Version según el módulo de la ruta (se puede forzar con { version }).
//   - Escrituras bloqueadas si el locationId de la ruta, la query o el cuerpo no es GHL_LOCATION_ID.
//   - Reintenta 429 y 5xx hasta 3 intentos con espera creciente; timeout de 10 s por intento.
//   - User-Agent explícito (sin él Cloudflare responde 403, error 1010).
//   - Log JSONL por intento: método, ruta (con token= enmascarado), status, ms, intento. Sin token ni cuerpos.
//   - --dry-run: las escrituras no se envían; se registran y devuelven { dryRun: true }.

import { appendFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const API_BASE = 'https://services.leadconnectorhq.com'
const USER_AGENT = 'ghl-seguros-client/1.0 (+claude-code)'
const MAX_INTENTOS = 3
const ESPERA_BASE_MS = 1500
const TIMEOUT_MS = 10_000
const EXTRACTO_ERROR = 300
const METODOS_ESCRITURA = Object.freeze(new Set(['POST', 'PUT', 'PATCH', 'DELETE']))

// Header Version por prefijo de ruta (OpenAPI oficiales, apps/*.json).
const VERSION_POR_MODULO = Object.freeze([
  ['/calendars', '2021-04-15'],
  ['/conversations', '2021-04-15'],
  ['/conversation-ai', '2021-04-15'],
  ['/knowledge-bases', '2021-04-15'],
  ['/saas-api', '2021-04-15'],
])
const VERSION_POR_DEFECTO = '2021-07-28'

export class GhlError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'GhlError'
    this.status = status
  }
}

export function versionPara(path) {
  const encontrado = VERSION_POR_MODULO.find(([prefijo]) => path.startsWith(prefijo))
  return encontrado ? encontrado[1] : VERSION_POR_DEFECTO
}

export function rutaSegura(path) {
  return String(path).replace(/([?&](?:token|access_token|apiKey|api_key)=)[^&]*/gi, '$1***')
}

function leerConfig() {
  const token = process.env.GHL_API_KEY
  const locationId = process.env.GHL_LOCATION_ID
  if (!token) throw new Error('Falta GHL_API_KEY en el entorno (PIT de la subcuenta).')
  if (!locationId) throw new Error('Falta GHL_LOCATION_ID en el entorno.')
  return Object.freeze({
    token,
    locationId,
    logFile: resolve(process.env.GHL_LOG_FILE || 'logs/ghl.jsonl'),
    dryRun: process.argv.includes('--dry-run') || process.env.GHL_DRY_RUN === '1',
  })
}

function registrar(logFile, evento) {
  try {
    mkdirSync(dirname(logFile), { recursive: true })
    appendFileSync(logFile, `${JSON.stringify({ ts: new Date().toISOString(), ...evento })}\n`)
  } catch (error) {
    console.error(`No se pudo escribir el log (${error.message}).`)
  }
}

// Todos los locationId que aparezcan en ruta, query o cuerpo.
function locationIdsDe(path, body) {
  const ids = []
  const enRuta = path.match(/^\/locations\/([^/?]+)/)
  if (enRuta) ids.push(decodeURIComponent(enRuta[1]))
  const query = path.includes('?') ? new URLSearchParams(path.slice(path.indexOf('?') + 1)) : null
  if (query) {
    ;['locationId', 'location_id'].forEach((k) => query.has(k) && ids.push(query.get(k)))
  }
  if (body && typeof body === 'object') {
    ;['locationId', 'location_id'].forEach((k) => typeof body[k] === 'string' && ids.push(body[k]))
  }
  return ids
}

function validarEscritura(method, path, body, permitido) {
  if (!METODOS_ESCRITURA.has(method)) return
  const ajenos = locationIdsDe(path, body).filter((id) => id !== permitido)
  if (ajenos.length > 0) {
    throw new GhlError(
      `Escritura bloqueada: ${method} ${rutaSegura(path)} apunta a otra subcuenta. Solo se permite GHL_LOCATION_ID.`,
      0,
    )
  }
}

const dormir = (ms) => new Promise((r) => setTimeout(r, ms))

async function intentar(config, method, path, version, body) {
  const inicio = Date.now()
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${config.token}`,
        Version: version,
        Accept: 'application/json',
        'User-Agent': USER_AGENT,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return { res, ms: Date.now() - inicio, errorRed: null }
  } catch (error) {
    return { res: null, ms: Date.now() - inicio, errorRed: error.name || 'Error' }
  }
}

async function leerCuerpo(res) {
  if (res.status === 204) return null
  const texto = await res.text()
  if (!texto) return null
  try {
    return JSON.parse(texto)
  } catch {
    return texto
  }
}

export async function request(method, path, { body, version } = {}) {
  const config = leerConfig()
  const metodo = method.toUpperCase()
  if (!path.startsWith('/')) throw new Error(`La ruta debe empezar con "/": ${path}`)
  const ver = version || versionPara(path)
  validarEscritura(metodo, path, body, config.locationId)

  if (config.dryRun && METODOS_ESCRITURA.has(metodo)) {
    registrar(config.logFile, { method: metodo, path: rutaSegura(path), dryRun: true })
    return Object.freeze({ dryRun: true, method: metodo, path: rutaSegura(path) })
  }

  let ultimo = { status: 0, texto: '' }
  for (let intento = 1; intento <= MAX_INTENTOS; intento++) {
    const { res, ms, errorRed } = await intentar(config, metodo, path, ver, body)
    registrar(config.logFile, {
      method: metodo,
      path: rutaSegura(path),
      status: res ? res.status : 0,
      ms,
      intento,
      ...(errorRed ? { error: errorRed } : {}),
    })

    if (res && res.ok) return leerCuerpo(res)

    ultimo = res
      ? { status: res.status, texto: (await res.text().catch(() => '')).slice(0, EXTRACTO_ERROR) }
      : { status: 0, texto: `error de red o timeout (${errorRed})` }
    const reintentable = !res || res.status === 429 || res.status >= 500
    if (!reintentable || intento === MAX_INTENTOS) break
    await dormir(ESPERA_BASE_MS * intento)
  }
  throw new GhlError(`${metodo} ${rutaSegura(path)} → ${ultimo.status}: ${ultimo.texto}`, ultimo.status)
}

export const get = (path, opciones = {}) => request('GET', path, opciones)
export const post = (path, body, opciones = {}) => request('POST', path, { ...opciones, body })
export const put = (path, body, opciones = {}) => request('PUT', path, { ...opciones, body })
export const del = (path, body, opciones = {}) => request('DELETE', path, { ...opciones, body })

async function cli() {
  const args = process.argv.slice(2).filter((a) => a !== '--dry-run')
  const [method, path, cuerpo] = args
  if (!method || !path) {
    console.error('Uso: node ghl-client.mjs <GET|POST|PUT|DELETE> <ruta> [json] [--dry-run]')
    process.exitCode = 2
    return
  }
  let body
  try {
    body = cuerpo ? JSON.parse(cuerpo) : undefined
  } catch {
    console.error('El cuerpo no es JSON válido.')
    process.exitCode = 2
    return
  }
  try {
    const data = await request(method, path, { body })
    console.log(JSON.stringify(data, null, 2))
  } catch (error) {
    console.error(error instanceof GhlError ? `HTTP ${error.status}: ${error.message}` : error.message)
    process.exitCode = 1
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  cli()
}
