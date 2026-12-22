import { useEffect, useState } from 'react'
import Badge from '../../components/common/Badge'
import { cx } from '../../utils/cx'

const BAR = { good: 'bg-emerald-500', okay: 'bg-amber-500', weak: 'bg-rose-500' }
const TONE = { good: 'green', okay: 'amber', weak: 'red' }

export default function SectionHealth({ sections }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setArmed(true))
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <ul className="space-y-5">
      {sections.map((s) => (
        <li key={s.id}>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-semibold">{s.label}</span>
            <Badge tone={TONE[s.status]}>{s.score}/100</Badge>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar" aria-valuenow={s.score} aria-valuemin={0} aria-valuemax={100} aria-label={`${s.label} health`}>
            <div className={cx('h-full rounded-full transition-[width] duration-1000 ease-out', BAR[s.status])} style={{ width: armed ? `${s.score}%` : '0%' }} />
          </div>
          {s.tips.length > 0 && (
            <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-slate-500 dark:text-slate-400">
              {s.tips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}
