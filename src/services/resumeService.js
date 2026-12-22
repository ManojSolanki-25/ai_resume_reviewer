// ─────────────────────────────────────────────────────────────────────────────
// THE SWAP LAYER
// Everything the UI knows about "the backend" lives in this file. Today it runs
// the pure matcherEngine + localStorage. Later, replace each function body with
// fetch/axios calls to Node/Express + MongoDB – signatures stay identical, so no
// component, hook or slice needs to change.
// ─────────────────────────────────────────────────────────────────────────────
import { analyzeMatch } from '../utils/matcherEngine'
import { readJSON, writeJSON, removeKey } from '../utils/storage'
import { analysisResponseSchema } from '../utils/validators'

const KEYS = { draft: 'rr.draft', snapshots: 'rr.snapshots' }
const SPEED = { fast: 600, normal: 2200, slow: 4500 }

export class ServiceError extends Error {
  constructor(code, message, extra = {}) {
    super(message)
    this.name = 'ServiceError'
    this.code = code
    Object.assign(this, extra)
  }
}

const abortError = () => new DOMException('Analysis cancelled', 'AbortError')

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError())
    const id = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    function onAbort() {
      clearTimeout(id)
      reject(abortError())
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

/** @returns {Promise<{analysis, rewrites}>} */
export async function analyze({ resume, jd }, { signal, degradedMode = 'off', speed = 'normal' } = {}) {
  const mode = degradedMode === 'random' ? (Math.random() < 0.5 ? 'rateLimit' : 'timeout') : degradedMode
  const fail = degradedMode === 'random' ? Math.random() < 0.6 : degradedMode !== 'off'

  if (fail && mode === 'timeout') {
    await wait(2500, signal)
    throw new ServiceError('timeout', 'The analysis service took too long to respond.')
  }
  if (fail && mode === 'rateLimit') {
    await wait(700, signal)
    throw new ServiceError('rate_limit', 'Too many requests – the AI quota is exhausted for now.', { retryAfter: 8 })
  }

  await wait(SPEED[speed] ?? SPEED.normal, signal)
  const result = analyzeMatch(resume, jd)
  const parsed = analysisResponseSchema.safeParse(result)
  if (!parsed.success) throw new ServiceError('invalid_response', 'The service returned an unexpected response.')
  return parsed.data
}

// ---- drafts -----------------------------------------------------------------
export const loadDraft = () => readJSON(KEYS.draft, { resume: '', jd: '' })
export const saveDraft = (draft) => writeJSON(KEYS.draft, draft)

// ---- snapshots (async on purpose: mirrors a network API) --------------------
const tick = () => new Promise((r) => setTimeout(r, 120))

export async function listSnapshots() {
  await tick()
  return readJSON(KEYS.snapshots, [])
}

export async function createSnapshot(snapshot) {
  await tick()
  const all = readJSON(KEYS.snapshots, [])
  const saved = { ...snapshot, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
  writeJSON(KEYS.snapshots, [saved, ...all])
  return saved
}

export async function deleteSnapshot(id) {
  await tick()
  writeJSON(KEYS.snapshots, readJSON(KEYS.snapshots, []).filter((s) => s.id !== id))
  return id
}

export function clearAll() {
  Object.values(KEYS).forEach(removeKey)
  removeKey('rr.ui')
}
