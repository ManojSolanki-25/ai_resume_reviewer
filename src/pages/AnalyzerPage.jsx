import { useDispatch, useSelector } from 'react-redux'
import Card from '../components/common/Card'
import ErrorCard from '../components/common/ErrorCard'
import Icon from '../components/common/Icon'
import AnalysisDashboard from '../features/analyzer/AnalysisDashboard'
import InputWorkspace from '../features/analyzer/InputWorkspace'
import LoadingState from '../features/analyzer/LoadingState'
import RewriterWorkspace from '../features/rewriter/RewriterWorkspace'
import { useAnalysis } from '../hooks/useAnalysis'
import { dismissError } from '../store/resumeSlice'
import { setStep } from '../store/uiSlice'
import { cx } from '../utils/cx'

const STEPS = [
  { n: 1, label: 'Input' },
  { n: 2, label: 'Analysis' },
  { n: 3, label: 'Rewrite & save' },
]

export default function AnalyzerPage() {
  const dispatch = useDispatch()
  const step = useSelector((s) => s.ui.step)
  const { resume, jd } = useSelector((s) => s.resume)
  const { run, cancel, status, error, analysis, stale } = useAnalysis()

  // Never show a later step with nothing to show.
  const busy = status === 'loading' || status === 'error'
  const effective = step > 1 && !analysis && !busy ? 1 : step
  const reachable = (n) => n === 1 || (n === 2 && (analysis || busy)) || (n === 3 && analysis && status !== 'loading')
  const analyze = () => (dispatch(setStep(2)), run())

  let body
  if (effective === 1) body = <InputWorkspace onAnalyze={analyze} />
  else if (status === 'loading') body = <LoadingState onCancel={() => (cancel(), dispatch(setStep(1)))} />
  else if (status === 'error') body = <ErrorCard error={error} onRetry={run} onDismiss={() => (dispatch(dismissError()), dispatch(setStep(1)))} />
  else if (effective === 2)
    body = <AnalysisDashboard analysis={analysis} resume={resume} jd={jd} stale={stale} onRerun={run} onEdit={() => dispatch(setStep(1))} onNext={() => dispatch(setStep(3))} />
  else body = <RewriterWorkspace />

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Analyzer workspace</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Paste a resume and a job description, then improve your match in three steps.</p>
      </div>

      <Card as="nav" aria-label="Progress" className="p-2 sm:p-3">
        <ol className="flex items-center gap-1 sm:gap-2">
          {STEPS.map((s, i) => {
            const active = effective === s.n
            const done = effective > s.n
            return (
              <li key={s.n} className="flex flex-1 items-center gap-1 sm:gap-2">
                <button
                  disabled={!reachable(s.n)}
                  onClick={() => dispatch(setStep(s.n))}
                  aria-current={active ? 'step' : undefined}
                  className={cx(
                    'flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-2 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:justify-start sm:px-3',
                    active ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                  )}
                >
                  <span className={cx('grid size-6 shrink-0 place-items-center rounded-full text-xs', active ? 'bg-white/25' : done ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700')}>
                    {done ? <Icon name="check" className="size-3.5" /> : s.n}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
                {i < STEPS.length - 1 && <span className="h-px w-3 shrink-0 bg-slate-300 sm:w-6 dark:bg-slate-700" />}
              </li>
            )
          })}
        </ol>
      </Card>

      {/* key replays the entry transition on each step change */}
      <div key={`${effective}-${status}`} className="transition duration-300 starting:translate-y-2 starting:opacity-0">
        {body}
      </div>
    </div>
  )
}
