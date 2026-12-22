import { useState } from 'react'
import { cx } from '../../utils/cx'
import Icon from '../../components/common/Icon'

const TABS = [
  { id: 'must', label: 'Must-have' },
  { id: 'nice', label: 'Nice-to-have' },
  { id: 'soft', label: 'Soft skills' },
]
const FILTERS = ['all', 'matched', 'missing']

export default function KeywordChips({ keywords, selected, onSelect }) {
  const [tab, setTab] = useState('must')
  const [filter, setFilter] = useState('all')
  const list = keywords[tab].filter((k) => filter === 'all' || (filter === 'matched') === k.found)

  return (
    <div>
      <div role="tablist" aria-label="Keyword categories" className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {TABS.map((t) => {
          const matched = keywords[t.id].filter((k) => k.found).length
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cx(
                'flex-1 cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition',
                tab === t.id ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-700 dark:text-indigo-200' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200',
              )}
            >
              {t.label} <span className="text-xs opacity-70">{matched}/{keywords[t.id].length}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex gap-2 text-xs">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={cx(
              'cursor-pointer rounded-full px-3 py-1 font-medium capitalize transition',
              filter === f ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400',
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="mt-4 flex min-h-12 flex-wrap gap-2">
        {list.length === 0 && <li className="text-sm text-slate-500">Nothing here{filter !== 'all' ? ` – no ${filter} keywords` : ' – the JD has none in this group'}.</li>}
        {list.map((k) => (
          <li key={k.label} className="transition duration-300 starting:scale-90 starting:opacity-0">
            <button
              onClick={() => onSelect(k)}
              aria-pressed={selected?.label === k.label}
              className={cx(
                'flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition hover:-translate-y-0.5',
                k.found
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                  : 'border-dashed border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300',
                selected?.label === k.label && 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900',
              )}
            >
              <Icon name={k.found ? 'check' : 'plus'} className="size-3.5" />
              {k.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
