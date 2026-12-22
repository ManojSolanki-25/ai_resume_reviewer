import { scoreText } from '../../utils/score'
import Badge from '../../components/common/Badge'
import Card from '../../components/common/Card'
import { finalText } from '../../store/resumeSlice'
import { cx } from '../../utils/cx'

const GROUPS = [['must', 'Must-have'], ['nice', 'Nice-to-have'], ['soft', 'Soft skills']]

export default function AuditReport({ snapshot }) {
  const { analysis, rewrites, name, createdAt } = snapshot
  const accepted = rewrites.filter((r) => r.status === 'accepted')
  return (
    <article className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-indigo-500 uppercase">Resume audit report</p>
          <h1 className="text-2xl font-extrabold">{name}</h1>
          <p className="text-sm text-slate-500">{new Date(createdAt).toLocaleString()}</p>
        </div>
        <p className={cx('text-5xl font-extrabold tabular-nums', scoreText(analysis.score))}>{analysis.score}%</p>
      </Card>

      <Card>
        <h2 className="mb-3 font-bold">Keywords</h2>
        <div className="space-y-3">
          {GROUPS.map(([id, label]) => (
            <div key={id}>
              <p className="mb-1 text-xs font-semibold text-slate-500 uppercase">{label}</p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.keywords[id].length === 0 && <span className="text-sm text-slate-400">None</span>}
                {analysis.keywords[id].map((k) => (
                  <Badge key={k.label} tone={k.found ? 'green' : 'red'}>{k.found ? '✓' : '✗'} {k.label}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 font-bold">Section health</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {analysis.sections.map((s) => (
            <li key={s.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50 print:border print:border-slate-200 print:bg-white">
              <p className="flex justify-between text-sm font-semibold">{s.label} <span className={scoreText(s.score)}>{s.score}/100</span></p>
              <ul className="mt-1 list-disc pl-4 text-xs text-slate-500">{s.tips.map((t) => <li key={t}>{t}</li>)}</ul>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="mb-3 font-bold">Accepted rewrites ({accepted.length})</h2>
        {accepted.length === 0 ? <p className="text-sm text-slate-500">No rewrites were accepted in this version.</p> : (
          <ul className="space-y-3 text-sm">
            {accepted.map((r) => (
              <li key={r.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-rose-600 line-through dark:text-rose-300">{r.original}</p>
                <p className="mt-1 text-emerald-700 dark:text-emerald-300">{finalText(r)}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </article>
  )
}
