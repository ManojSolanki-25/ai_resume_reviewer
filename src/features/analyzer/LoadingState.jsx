import { useEffect, useState } from 'react'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Icon from '../../components/common/Icon'
import Skeleton from '../../components/common/Skeleton'
import { cx } from '../../utils/cx'

const STEPS = ['Parsing your resume', 'Extracting job requirements', 'Scoring keyword coverage', 'Drafting bullet rewrites']

export default function LoadingState({ onCancel }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((n) => Math.min(n + 1, STEPS.length - 1)), 650)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="space-y-4" aria-busy="true">
      <Card className="mx-auto max-w-md text-center">
        <div className="mx-auto mb-4 size-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        <h2 className="text-lg font-bold">Analyzing…</h2>
        <ul className="mx-auto mt-4 max-w-xs space-y-2 text-left text-sm" aria-live="polite">
          {STEPS.map((s, n) => (
            <li key={s} className={cx('flex items-center gap-2 transition', n > i && 'opacity-30')}>
              <Icon name={n < i ? 'check' : 'bolt'} className={cx('size-4', n < i ? 'text-emerald-500' : 'text-indigo-500')} />
              {s}
            </li>
          ))}
        </ul>
        <Button variant="secondary" className="mt-6" onClick={onCancel}>
          <Icon name="x" className="size-4" /> Cancel analysis
        </Button>
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-56" />
        <Skeleton className="h-56 md:col-span-2" />
      </div>
    </div>
  )
}
