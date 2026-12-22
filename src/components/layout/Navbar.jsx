import { useDispatch, useSelector } from 'react-redux'
import { setPaletteOpen } from '../../store/uiSlice'
import Badge from '../common/Badge'
import Icon from '../common/Icon'
import ThemeToggle from './ThemeToggle'

export default function Navbar({ onMenu }) {
  const dispatch = useDispatch()
  const degraded = useSelector((s) => s.ui.degradedMode)
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 print:hidden sm:px-6">
      <button
        onClick={onMenu}
        aria-label="Open navigation"
        className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
      >
        <Icon name="menu" />
      </button>
      <button
        onClick={() => dispatch(setPaletteOpen(true))}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-500 transition hover:border-indigo-300 sm:max-w-sm dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400"
      >
        <Icon name="search" className="size-4 shrink-0" />
        <span className="truncate">Search or run a command…</span>
        <kbd className="ml-auto hidden rounded border border-slate-300 px-1.5 font-mono text-[11px] sm:block dark:border-slate-600">⌘K</kbd>
      </button>
      <div className="ml-auto flex items-center gap-2">
        {degraded !== 'off' && (
          <Badge tone="amber" title="Simulated API failures are enabled in Settings">
            <Icon name="warning" className="size-3.5" /> <span className="hidden sm:inline">Degraded mode</span>
          </Badge>
        )}
        <ThemeToggle />
      </div>
    </header>
  )
}
