import { createSlice } from '@reduxjs/toolkit'
import { readJSON } from '../utils/storage'

const saved = readJSON('rr.ui', {})
const prefersDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: saved.theme ?? (prefersDark ? 'dark' : 'light'),
    degradedMode: saved.degradedMode ?? 'off', // off | timeout | rateLimit | random
    speed: saved.speed ?? 'normal', // fast | normal | slow
    step: 1, // 1 input · 2 analysis · 3 rewrite
    paletteOpen: false,
  },
  reducers: {
    toggleTheme: (s) => void (s.theme = s.theme === 'dark' ? 'light' : 'dark'),
    setDegradedMode: (s, a) => void (s.degradedMode = a.payload),
    setSpeed: (s, a) => void (s.speed = a.payload),
    setStep: (s, a) => void (s.step = a.payload),
    setPaletteOpen: (s, a) => void (s.paletteOpen = a.payload),
  },
})

export const { toggleTheme, setDegradedMode, setSpeed, setStep, setPaletteOpen } = uiSlice.actions
export default uiSlice.reducer
