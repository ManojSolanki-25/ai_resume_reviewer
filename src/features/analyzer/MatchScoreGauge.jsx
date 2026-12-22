import { scoreText } from '../../utils/score'
import { useEffect, useState } from 'react'
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber'

import { cx } from '../../utils/cx'

const R = 70
const C = 2 * Math.PI * R

export default function MatchScoreGauge({ score, className }) {
  const [armed, setArmed] = useState(false)
  const shown = useAnimatedNumber(score)

  // Arm after first paint so the ring animates from empty.
  useEffect(() => {
    const id = requestAnimationFrame(() => setArmed(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const label = score < 50 ? 'Needs work' : score < 75 ? 'Getting there' : 'Strong match'

  return (
    <div className={cx('relative mx-auto aspect-square w-full max-w-52', className)} role="img" aria-label={`ATS match score ${score} percent`}>
      <svg viewBox="0 0 180 180" className="size-full -rotate-90">
        <circle cx="90" cy="90" r={R} fill="none" strokeWidth="14" className="stroke-slate-200 dark:stroke-slate-800" />
        <circle
          cx="90" cy="90" r={R} fill="none" strokeWidth="14" strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - (armed ? score : 0) / 100)}
          className={cx('stroke-current transition-[stroke-dashoffset,color] duration-1000 ease-out', scoreText(score))}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className={cx('text-5xl font-extrabold tabular-nums transition-colors', scoreText(score))}>
          {shown}
          <span className="text-2xl">%</span>
        </span>
        <span className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
      </div>
    </div>
  )
}
