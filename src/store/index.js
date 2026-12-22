import { configureStore } from '@reduxjs/toolkit'
import resume from './resumeSlice'
import ui from './uiSlice'
import { saveDraft } from '../services/resumeService'
import { writeJSON } from '../utils/storage'

export const store = configureStore({ reducer: { resume, ui } })

// Persist only what should survive a refresh.
let last = {}
store.subscribe(() => {
  const { resume: r, ui: u } = store.getState()
  if (r.resume !== last.resume || r.jd !== last.jd) saveDraft({ resume: r.resume, jd: r.jd })
  if (u.theme !== last.theme || u.degradedMode !== last.degradedMode || u.speed !== last.speed) {
    writeJSON('rr.ui', { theme: u.theme, degradedMode: u.degradedMode, speed: u.speed })
  }
  last = { resume: r.resume, jd: r.jd, theme: u.theme, degradedMode: u.degradedMode, speed: u.speed }
})
