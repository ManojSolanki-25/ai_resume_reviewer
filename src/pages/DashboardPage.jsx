import { scoreTone } from '../utils/score'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import Icon from '../components/common/Icon'
import { useDemoData } from '../hooks/useDemoData'

const FEATURES = [
  { icon: 'sparkles', title: 'ATS match score', text: 'See an animated 0–100 score and exactly which keywords the job wants.' },
  { icon: 'pencil', title: 'Bullet rewriter', text: 'Weak bullets become action-verb, impact-driven rewrites with a git-style diff.' },
  { icon: 'clock', title: 'Version history', text: 'Save snapshots per role, compare them, and export a clean audit report.' },
]

export default function DashboardPage() {
  const loadDemo = useDemoData()
  const snapshots = useSelector((s) => s.resume.snapshots)
  const avg = snapshots.length ? Math.round(snapshots.reduce((n, s) => n + s.analysis.score, 0) / snapshots.length) : null
  const best = snapshots.length ? Math.max(...snapshots.map((s) => s.analysis.score)) : null

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-xl shadow-indigo-500/20 sm:p-10">
        <div className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative max-w-2xl">
          <Badge className="bg-white/20 text-white"><Icon name="bolt" className="size-3.5" /> Practice-grade React project</Badge>
          <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">Make your resume speak the job’s language.</h1>
          <p className="mt-3 text-base text-indigo-100 sm:text-lg">Paste a resume and a job description. Get an ATS score, missing keywords, and smarter bullets in seconds.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="white" size="lg" onClick={loadDemo}><Icon name="bolt" /> Try demo data</Button>
            <Link to="/analyzer" className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-6 py-3 font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25">
              Start with my own <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        {[['Saved snapshots', snapshots.length], ['Average score', avg == null ? '—' : `${avg}%`], ['Best score', best == null ? '—' : `${best}%`]].map(([label, value]) => (
          <Card key={label}>
            <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-1 text-3xl font-extrabold tabular-nums">{value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {FEATURES.map((f) => (
          <Card key={f.title} className="transition hover:-translate-y-1 hover:shadow-lg">
            <div className="mb-3 grid size-10 place-items-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"><Icon name={f.icon} /></div>
            <h2 className="font-bold">{f.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{f.text}</p>
          </Card>
        ))}
      </div>

      {snapshots.length > 0 && (
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Recent snapshots</h2>
            <Link to="/history" className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">View all</Link>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {snapshots.slice(0, 4).map((s) => (
              <li key={s.id}>
                <Link to={`/history/${s.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-indigo-600">
                  <span className="truncate font-medium">{s.name}</span>
                  <Badge tone={scoreTone(s.analysis.score)}>{s.analysis.score}%</Badge>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
