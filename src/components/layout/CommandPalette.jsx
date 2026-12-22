import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useAnalysis } from '../../hooks/useAnalysis'
import { useDemoData } from '../../hooks/useDemoData'
import { setDegradedMode, setPaletteOpen, setStep, toggleTheme } from '../../store/uiSlice'
import { cx } from '../../utils/cx'
import Icon from '../common/Icon'

export default function CommandPalette() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const open = useSelector((s) => s.ui.paletteOpen)
  const degraded = useSelector((s) => s.ui.degradedMode)
  const hasInputs = useSelector((s) => Boolean(s.resume.resume && s.resume.jd))
  const loadDemo = useDemoData()
  const { run } = useAnalysis()

  // Global shortcut: Ctrl/Cmd + K
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        dispatch(setPaletteOpen(!open))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch, open])

  const commands = useMemo(() => {
    const go = (to) => () => navigate(to)
    return [
      { id: 'demo', label: 'Try demo data', hint: 'Fill sample resume + JD and analyze', icon: 'bolt', run: loadDemo },
      ...(hasInputs
        ? [{ id: 'run', label: 'Run analysis', hint: 'Analyze current inputs', icon: 'sparkles', run: () => { dispatch(setStep(2)); run(); navigate('/analyzer') } }]
        : []),
      { id: 'dash', label: 'Go to Dashboard', icon: 'home', run: go('/') },
      { id: 'analyzer', label: 'Go to Analyzer', icon: 'sparkles', run: go('/analyzer') },
      { id: 'history', label: 'Go to History', icon: 'clock', run: go('/history') },
      { id: 'settings', label: 'Go to Settings', icon: 'cog', run: go('/settings') },
      { id: 'theme', label: 'Toggle dark / light mode', icon: 'moon', run: () => dispatch(toggleTheme()) },
      {
        id: 'degraded',
        label: degraded === 'off' ? 'Simulate API failures (degraded mode)' : 'Turn off degraded mode',
        icon: 'warning',
        run: () => dispatch(setDegradedMode(degraded === 'off' ? 'timeout' : 'off')),
      },
    ]
  }, [navigate, dispatch, loadDemo, run, hasInputs, degraded])

  if (!open) return null
  return createPortal(
    <Palette commands={commands} onClose={() => dispatch(setPaletteOpen(false))} />,
    document.body,
  )
}

function Palette({ commands, onClose }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listId = useId()
  const input = useRef(null)
  const previous = useRef(document.activeElement)

  useEffect(() => {
    input.current?.focus()
    const el = previous.current
    return () => el?.focus?.()
  }, [])

  const results = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
  const index = Math.min(active, Math.max(results.length - 1, 0))

  const execute = (cmd) => {
    onClose()
    cmd?.run()
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((index + 1) % Math.max(results.length, 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((index - 1 + results.length) % Math.max(results.length, 1))
    }
    else if (e.key === 'Enter') execute(results[index])
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[15vh] print:hidden" onKeyDown={onKeyDown}>
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity starting:opacity-0" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl transition duration-200 starting:-translate-y-2 starting:opacity-0 dark:bg-slate-900 dark:ring-1 dark:ring-slate-700"
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-800">
          <Icon name="search" className="size-5 text-slate-400" />
          <input
            ref={input}
            value={query}
            onChange={(e) => (setQuery(e.target.value), setActive(0))}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[index] ? `${listId}-${results[index].id}` : undefined}
            placeholder="Type a command…"
            className="w-full bg-transparent py-4 text-sm outline-hidden placeholder:text-slate-400"
          />
          <kbd className="rounded border border-slate-300 px-1.5 font-mono text-[11px] text-slate-500 dark:border-slate-600">Esc</kbd>
        </div>
        <ul id={listId} role="listbox" className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">No matching commands</li>}
          {results.map((c, i) => (
            <li
              key={c.id}
              id={`${listId}-${c.id}`}
              role="option"
              aria-selected={i === index}
              onMouseEnter={() => setActive(i)}
              onClick={() => execute(c)}
              className={cx(
                'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm',
                i === index ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200' : 'text-slate-700 dark:text-slate-300',
              )}
            >
              <Icon name={c.icon} className="size-4.5 shrink-0" />
              <span className="font-medium">{c.label}</span>
              {c.hint && <span className="ml-auto hidden truncate text-xs text-slate-400 sm:block">{c.hint}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
