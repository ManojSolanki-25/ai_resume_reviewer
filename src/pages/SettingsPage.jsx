import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import Modal from '../components/common/Modal'
import { useToast } from '../components/common/Toast'
import { clearAll } from '../services/resumeService'
import { setDegradedMode, setSpeed, toggleTheme } from '../store/uiSlice'
import { cx } from '../utils/cx'

const DEGRADED = [
  ['off', 'Off', 'Everything works normally.'],
  ['timeout', 'API timeout', 'Every analysis hangs, then fails.'],
  ['rateLimit', 'Rate limit (429)', 'Fails fast with a retry countdown.'],
  ['random', 'Random failures', 'About 60% of requests fail.'],
]
const SPEEDS = [['fast', 'Fast'], ['normal', 'Normal'], ['slow', 'Slow']]

function Choice({ name, options, value, onChange }) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-2 sm:grid-cols-2">
      {options.map(([val, label, desc]) => (
        <label key={val} className={cx('cursor-pointer rounded-xl border p-3 transition', value === val ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700')}>
          <input type="radio" name={name} value={val} checked={value === val} onChange={() => onChange(val)} className="sr-only" />
          <span className="block text-sm font-semibold">{label}</span>
          {desc && <span className="text-xs text-slate-500 dark:text-slate-400">{desc}</span>}
        </label>
      ))}
    </div>
  )
}

export default function SettingsPage() {
  const dispatch = useDispatch()
  const { toast } = useToast()
  const { theme, degradedMode, speed } = useSelector((s) => s.ui)
  const [confirm, setConfirm] = useState(false)

  const wipe = () => {
    clearAll()
    location.assign('/')
  }

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-extrabold tracking-tight">Settings</h1>

      <Card className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-bold">Dark mode</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Currently {theme}.</p>
        </div>
        <button role="switch" aria-checked={theme === 'dark'} aria-label="Dark mode" onClick={() => dispatch(toggleTheme())} className={cx('relative h-7 w-12 cursor-pointer rounded-full transition', theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-300')}>
          <span className={cx('absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow transition-transform', theme === 'dark' && 'translate-x-5')} />
        </button>
      </Card>

      <Card className="space-y-3">
        <div>
          <h2 className="font-bold">Degraded state simulator</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Test how the app behaves when the AI service fails – you get a retry card, not a white screen.</p>
        </div>
        <Choice name="Degraded mode" options={DEGRADED} value={degradedMode} onChange={(v) => (dispatch(setDegradedMode(v)), toast({ title: 'Degraded mode', message: v === 'off' ? 'Disabled' : `Simulating: ${v}` }))} />
      </Card>

      <Card className="space-y-3">
        <div>
          <h2 className="font-bold">Analysis speed</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Simulated latency – slow it down to try the “Cancel analysis” button.</p>
        </div>
        <Choice name="Speed" options={SPEEDS.map(([v, l]) => [v, l])} value={speed} onChange={(v) => dispatch(setSpeed(v))} />
      </Card>

      <Card className="flex items-center justify-between gap-4 border-rose-200 dark:border-rose-500/30">
        <div>
          <h2 className="font-bold text-rose-600 dark:text-rose-400">Reset everything</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Clears drafts, snapshots and settings stored in this browser.</p>
        </div>
        <Button variant="danger" onClick={() => setConfirm(true)}>Clear data</Button>
      </Card>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Clear all data?">
        <p className="text-sm text-slate-600 dark:text-slate-400">This deletes every saved snapshot and your current draft. It cannot be undone.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={wipe}>Yes, clear</Button>
        </div>
      </Modal>
    </div>
  )
}
