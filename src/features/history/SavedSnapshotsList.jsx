import { scoreTone } from '../../utils/score'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import EmptyState from '../../components/common/EmptyState'
import Icon from '../../components/common/Icon'
import { cx } from '../../utils/cx'

const SORTS = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  best: (a, b) => b.analysis.score - a.analysis.score,
  name: (a, b) => a.name.localeCompare(b.name),
}
const BANDS = {
  all: () => true,
  high: (s) => s.analysis.score >= 75,
  mid: (s) => s.analysis.score >= 50 && s.analysis.score < 75,
  low: (s) => s.analysis.score < 50,
}

export default function SavedSnapshotsList({ snapshots, onDelete, onCompare }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const [band, setBand] = useState('all')
  const [picked, setPicked] = useState([])

  // search → filter → sort pipeline
  const visible = useMemo(
    () => snapshots.filter((s) => s.name.toLowerCase().includes(query.toLowerCase())).filter(BANDS[band]).sort(SORTS[sort]),
    [snapshots, query, band, sort],
  )

  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id].slice(-2)))
  const fieldCls = 'rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900'

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search snapshots…" aria-label="Search snapshots" className={cx(fieldCls, 'flex-1')} />
        <select value={band} onChange={(e) => setBand(e.target.value)} aria-label="Filter by score" className={fieldCls}>
          <option value="all">All scores</option>
          <option value="high">75%+ (strong)</option>
          <option value="mid">50–74%</option>
          <option value="low">Under 50%</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort snapshots" className={fieldCls}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="best">Highest score</option>
          <option value="name">Name A–Z</option>
        </select>
        <Button disabled={picked.length !== 2} onClick={() => onCompare(snapshots.filter((s) => picked.includes(s.id)))}>
          <Icon name="compare" className="size-4" /> Compare {picked.length}/2
        </Button>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon="search" title="No snapshots match" description="Try a different search or filter." />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((s) => (
            <li key={s.id} className="transition duration-300 starting:translate-y-2 starting:opacity-0">
              <Card className={cx('flex h-full flex-col gap-3 transition hover:border-indigo-300', picked.includes(s.id) && 'ring-2 ring-indigo-500')}>
                <div className="flex items-start justify-between gap-2">
                  <label className="flex min-w-0 cursor-pointer items-start gap-2">
                    <input type="checkbox" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} aria-label={`Select ${s.name} for comparison`} className="mt-1 size-4 accent-indigo-600" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{s.name}</span>
                      <span className="text-xs text-slate-500">{new Date(s.createdAt).toLocaleDateString()}</span>
                    </span>
                  </label>
                  <Badge tone={scoreTone(s.analysis.score)}>{s.analysis.score}%</Badge>
                </div>
                <p className="text-xs text-slate-500">
                  {Object.values(s.analysis.keywords).flat().filter((k) => k.found).length} keywords matched ·{' '}
                  {s.rewrites.filter((r) => r.status === 'accepted').length} rewrites accepted
                </p>
                <div className="mt-auto flex gap-2">
                  <Link to={`/history/${s.id}`} className="flex-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-center text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200">
                    Open report
                  </Link>
                  <Button size="sm" variant="ghost" aria-label={`Delete ${s.name}`} onClick={() => onDelete(s)}>
                    <Icon name="trash" className="size-4 text-rose-500" />
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
