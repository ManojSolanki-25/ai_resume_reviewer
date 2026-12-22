import { useMemo } from 'react'
import { diffWords } from '../../utils/diff'

// Git-style diff: red strikethrough for removed words, green highlight for additions.
export default function DiffViewer({ original, suggested }) {
  const parts = useMemo(() => diffWords(original, suggested), [original, suggested])
  return (
    <div className="space-y-1.5 font-mono text-sm leading-relaxed">
      <p className="rounded-lg bg-rose-50/70 px-3 py-2 dark:bg-rose-500/5">
        <span className="mr-2 select-none font-bold text-rose-500">−</span>
        {parts.filter((p) => p.type !== 'add').map((p, i) =>
          p.type === 'del' ? (
            <del key={i} className="rounded-sm bg-rose-200/80 px-0.5 text-rose-800 dark:bg-rose-500/25 dark:text-rose-200">{p.text} </del>
          ) : (
            <span key={i}>{p.text} </span>
          ),
        )}
      </p>
      <p className="rounded-lg bg-emerald-50/70 px-3 py-2 dark:bg-emerald-500/5">
        <span className="mr-2 select-none font-bold text-emerald-600">+</span>
        {parts.filter((p) => p.type !== 'del').map((p, i) =>
          p.type === 'add' ? (
            <ins key={i} className="rounded-sm bg-emerald-200/80 px-0.5 text-emerald-900 no-underline dark:bg-emerald-500/25 dark:text-emerald-200">{p.text} </ins>
          ) : (
            <span key={i}>{p.text} </span>
          ),
        )}
      </p>
    </div>
  )
}
