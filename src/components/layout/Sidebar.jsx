import { NavLink } from 'react-router-dom'
import { cx } from '../../utils/cx'
import Icon from '../common/Icon'
import { NAV_ITEMS } from './navItems'

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white p-4 transition-transform duration-300 dark:border-slate-800 dark:bg-slate-900 print:hidden lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="mb-8 flex items-center gap-3 px-2 pt-1">
          <div className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-indigo-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30">
            <Icon name="bolt" className="size-5" />
          </div>
          <div>
            <p className="text-base leading-tight font-extrabold tracking-tight">ResumeRadar</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">AI Resume & JD Matcher</p>
          </div>
        </div>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                cx(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
                )
              }
            >
              <Icon name={item.icon} className="size-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <p className="mt-auto rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
          Press <kbd className="rounded border border-slate-300 px-1 font-mono dark:border-slate-600">Ctrl</kbd> +{' '}
          <kbd className="rounded border border-slate-300 px-1 font-mono dark:border-slate-600">K</kbd> for the command palette.
        </p>
      </aside>
    </>
  )
}
