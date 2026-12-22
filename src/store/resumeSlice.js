import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as service from '../services/resumeService'

// RTK thunks receive an AbortSignal – that is what powers the "Cancel analysis" button.
export const runAnalysis = createAsyncThunk('resume/runAnalysis', async (_, { getState, signal, rejectWithValue }) => {
  const { resume, ui } = getState()
  try {
    return await service.analyze(
      { resume: resume.resume, jd: resume.jd },
      { signal, degradedMode: ui.degradedMode, speed: ui.speed },
    )
  } catch (e) {
    if (e.name === 'AbortError') throw e
    return rejectWithValue({ code: e.code ?? 'unknown', message: e.message, retryAfter: e.retryAfter ?? null })
  }
})

export const fetchSnapshots = createAsyncThunk('resume/fetchSnapshots', () => service.listSnapshots())

export const saveSnapshot = createAsyncThunk('resume/saveSnapshot', async (name, { getState }) => {
  const { resume, jd, analysis, rewrites } = getState().resume
  return service.createSnapshot({ name, resume, jd, analysis, rewrites })
})

export const removeSnapshot = createAsyncThunk('resume/removeSnapshot', (id) => service.deleteSnapshot(id))

const draft = service.loadDraft()
const stripMarker = (l) => l.replace(/^\s*[-•*–▪●◦]\s+/, '').trim()
export const finalText = (r) => r.edited ?? r.suggested

const slice = createSlice({
  name: 'resume',
  initialState: {
    resume: draft.resume,
    jd: draft.jd,
    analysis: null,
    rewrites: [],
    status: 'idle', // idle | loading | success | error
    error: null,
    requestId: null,
    stale: false, // inputs changed since the last analysis
    snapshots: [],
    snapshotsStatus: 'idle',
  },
  reducers: {
    setDrafts(state, { payload }) {
      if (payload.resume === state.resume && payload.jd === state.jd) return
      state.resume = payload.resume
      state.jd = payload.jd
      if (state.analysis) state.stale = true
    },
    setRewriteStatus(state, { payload: { id, status } }) {
      const r = state.rewrites.find((x) => x.id === id)
      if (r) r.status = status
    },
    editRewrite(state, { payload: { id, text } }) {
      const r = state.rewrites.find((x) => x.id === id)
      if (r) r.edited = text === r.suggested ? null : text
    },
    acceptAll(state) {
      state.rewrites.forEach((r) => {
        if (r.status === 'pending') r.status = 'accepted'
      })
    },
    // Writes every accepted rewrite back into the resume text.
    applyAccepted(state) {
      const lines = state.resume.split('\n')
      state.rewrites.forEach((r) => {
        if (r.status !== 'accepted' || r.applied) return
        const i = lines.findIndex((l) => stripMarker(l) === r.original)
        if (i === -1) return
        const marker = lines[i].match(/^\s*[-•*–▪●◦]\s+/)?.[0] ?? '- '
        lines[i] = marker + finalText(r)
        r.applied = true
      })
      state.resume = lines.join('\n')
      state.stale = true
    },
    restoreSnapshot(state, { payload: s }) {
      Object.assign(state, {
        resume: s.resume, jd: s.jd, analysis: s.analysis, rewrites: s.rewrites,
        status: 'success', error: null, stale: false,
      })
    },
    resetWorkspace(state) {
      Object.assign(state, { resume: '', jd: '', analysis: null, rewrites: [], status: 'idle', error: null, stale: false })
    },
    dismissError(state) {
      state.status = state.analysis ? 'success' : 'idle'
      state.error = null
    },
  },
  extraReducers: (b) => {
    b.addCase(runAnalysis.pending, (s, a) => {
      s.status = 'loading'
      s.error = null
      s.requestId = a.meta.requestId
    })
    b.addCase(runAnalysis.fulfilled, (s, a) => {
      if (s.requestId !== a.meta.requestId) return
      s.status = 'success'
      s.analysis = a.payload.analysis
      s.rewrites = a.payload.rewrites
      s.stale = false
    })
    b.addCase(runAnalysis.rejected, (s, a) => {
      if (s.requestId !== a.meta.requestId) return // superseded by a newer run
      if (a.meta.aborted) {
        s.status = s.analysis ? 'success' : 'idle'
        return
      }
      s.status = 'error'
      s.error = a.payload ?? { code: 'unknown', message: a.error.message, retryAfter: null }
    })
    b.addCase(fetchSnapshots.pending, (s) => void (s.snapshotsStatus = 'loading'))
    b.addCase(fetchSnapshots.fulfilled, (s, a) => {
      s.snapshots = a.payload
      s.snapshotsStatus = 'ready'
    })
    b.addCase(fetchSnapshots.rejected, (s) => void (s.snapshotsStatus = 'ready'))
    b.addCase(saveSnapshot.fulfilled, (s, a) => void s.snapshots.unshift(a.payload))
    b.addCase(removeSnapshot.fulfilled, (s, a) => {
      s.snapshots = s.snapshots.filter((x) => x.id !== a.payload)
    })
  },
})

export const {
  setDrafts, setRewriteStatus, editRewrite, acceptAll, applyAccepted, restoreSnapshot, resetWorkspace, dismissError,
} = slice.actions
export default slice.reducer
