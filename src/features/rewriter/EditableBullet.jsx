import { useState } from 'react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import { cx } from '../../utils/cx'
import { finalText } from '../../store/resumeSlice'
import AcceptRejectControls from './AcceptRejectControls'
import DiffViewer from './DiffViewer'

const STYLE = {
  pending: 'border-slate-200 dark:border-slate-800',
  accepted: 'border-emerald-400 bg-emerald-50/40 dark:border-emerald-500/50 dark:bg-emerald-500/5',
  rejected: 'border-slate-200 opacity-60 dark:border-slate-800',
}
const TONE = { pending: 'slate', accepted: 'green', rejected: 'red' }

export default function EditableBullet({ item, onAccept, onReject, onReset, onEdit }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const text = finalText(item)
  const hasPlaceholder = /\[add metric/i.test(text)

  const startEdit = () => (setDraft(text), setEditing(true))
  const save = () => {
    const clean = draft.trim()
    if (clean) onEdit(clean)
    setEditing(false)
  }

  return (
    <li className={cx('space-y-3 rounded-2xl border bg-white p-4 transition duration-300 starting:translate-y-2 starting:opacity-0 dark:bg-slate-900', STYLE[item.status])}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={TONE[item.status]} className="capitalize">{item.applied ? 'applied' : item.status}</Badge>
        {item.reasons.map((r) => <Badge key={r} tone="amber">{r}</Badge>)}
        {item.edited && <Badge tone="indigo">edited</Badge>}
      </div>

      {editing ? (
        <div className="space-y-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Edit rewritten bullet"
            rows={3}
            autoFocus
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-hidden focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={save}>Save edit</Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <DiffViewer original={item.original} suggested={text} />
      )}

      {hasPlaceholder && !editing && (
        <p className="text-xs text-amber-700 dark:text-amber-300">Replace the <code>[add metric …]</code> placeholder with a real number before sending your resume – use Edit.</p>
      )}
      {item.hint && !editing && <p className="text-xs text-slate-500 dark:text-slate-400">💡 {item.hint}</p>}

      {!editing && (
        <AcceptRejectControls status={item.status} onAccept={onAccept} onReject={onReject} onEdit={startEdit} onReset={onReset} />
      )}
    </li>
  )
}
