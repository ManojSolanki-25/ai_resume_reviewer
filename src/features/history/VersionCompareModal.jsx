import { scoreText } from '../../utils/score'
import Modal from '../../components/common/Modal'

import { cx } from '../../utils/cx'

const matchedSet = (a) => new Set(Object.values(a.keywords).flat().filter((k) => k.found).map((k) => k.label))
const Delta = ({ n }) => (
  <span className={cx('font-bold', n > 0 ? 'text-emerald-500' : n < 0 ? 'text-rose-500' : 'text-slate-400')}>{n > 0 ? '+' : ''}{n}</span>
)

export default function VersionCompareModal({ a, b, onClose }) {
  if (!a || !b) return null
  // `a` is older, `b` is newer
  const [older, newer] = new Date(a.createdAt) <= new Date(b.createdAt) ? [a, b] : [b, a]
  const before = matchedSet(older.analysis)
  const after = matchedSet(newer.analysis)
  const gained = [...after].filter((k) => !before.has(k))
  const lost = [...before].filter((k) => !after.has(k))

  return (
    <Modal open onClose={onClose} title="Compare versions" className="max-w-2xl">
      <div className="grid grid-cols-2 gap-3 text-center">
        {[older, newer].map((s, i) => (
          <div key={s.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
            <p className="text-xs text-slate-500">{i === 0 ? 'Older' : 'Newer'}</p>
            <p className="truncate font-semibold">{s.name}</p>
            <p className={cx('text-3xl font-extrabold', scoreText(s.analysis.score))}>{s.analysis.score}%</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-sm">Score change: <Delta n={newer.analysis.score - older.analysis.score} /></p>

      <h3 className="mt-5 mb-2 text-sm font-bold">Section scores</h3>
      <ul className="space-y-1 text-sm">
        {newer.analysis.sections.map((s) => {
          const o = older.analysis.sections.find((x) => x.id === s.id)
          return (
            <li key={s.id} className="flex justify-between rounded-lg px-2 py-1 odd:bg-slate-50 dark:odd:bg-slate-800/40">
              <span>{s.label}</span>
              <span>{o?.score ?? 0} → {s.score} <Delta n={s.score - (o?.score ?? 0)} /></span>
            </li>
          )
        })}
      </ul>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div>
          <h3 className="mb-1 text-sm font-bold text-emerald-600">Keywords gained ({gained.length})</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">{gained.join(', ') || '—'}</p>
        </div>
        <div>
          <h3 className="mb-1 text-sm font-bold text-rose-600">Keywords lost ({lost.length})</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">{lost.join(', ') || '—'}</p>
        </div>
      </div>
    </Modal>
  )
}
