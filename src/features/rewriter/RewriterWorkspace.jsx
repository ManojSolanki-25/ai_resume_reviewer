import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import EmptyState from '../../components/common/EmptyState'
import Icon from '../../components/common/Icon'
import { useToast } from '../../components/common/Toast'
import { setStep } from '../../store/uiSlice'
import { acceptAll, applyAccepted, editRewrite, setRewriteStatus } from '../../store/resumeSlice'
import { downloadJSON } from '../../utils/export'
import SaveSnapshotForm from '../history/SaveSnapshotForm'
import EditableBullet from './EditableBullet'

export default function RewriterWorkspace() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { rewrites, analysis, resume, jd } = useSelector((s) => s.resume)

  const accepted = rewrites.filter((r) => r.status === 'accepted' && !r.applied)

  // Optimistic update + undo: the UI changes instantly, the toast lets the user roll it back.
  const decide = (item, status) => {
    const previous = item.status
    dispatch(setRewriteStatus({ id: item.id, status }))
    toast({
      title: status === 'accepted' ? 'Rewrite accepted' : 'Rewrite rejected',
      message: item.original.slice(0, 60) + (item.original.length > 60 ? '…' : ''),
      tone: status === 'accepted' ? 'success' : 'info',
      action: { label: 'Undo', onClick: () => dispatch(setRewriteStatus({ id: item.id, status: previous })) },
    })
  }

  const apply = () => {
    dispatch(applyAccepted())
    toast({ title: `${accepted.length} rewrite${accepted.length === 1 ? '' : 's'} applied`, message: 'Re-run the analysis to see your new score.', tone: 'success' })
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold">Bullet rewriter</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {rewrites.length ? `${rewrites.filter((r) => r.status === 'accepted').length} of ${rewrites.length} suggestions accepted` : 'No weak bullets found'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => dispatch(acceptAll())} disabled={!rewrites.some((r) => r.status === 'pending')}>
            <Icon name="check" className="size-4" /> Accept all
          </Button>
          <Button size="sm" onClick={apply} disabled={!accepted.length}>
            <Icon name="download" className="size-4 rotate-180" /> Apply {accepted.length || ''} to resume
          </Button>
        </div>
      </Card>

      {rewrites.length === 0 ? (
        <EmptyState icon="check" title="Your bullets look strong" description="Every bullet starts with an action verb and includes impact. Save a snapshot below." />
      ) : (
        <ul className="space-y-3">
          {rewrites.map((r) => (
            <EditableBullet
              key={r.id}
              item={r}
              onAccept={() => decide(r, 'accepted')}
              onReject={() => decide(r, 'rejected')}
              onReset={() => dispatch(setRewriteStatus({ id: r.id, status: 'pending' }))}
              onEdit={(text) => (dispatch(editRewrite({ id: r.id, text })), r.status !== 'accepted' && dispatch(setRewriteStatus({ id: r.id, status: 'accepted' })))}
            />
          ))}
        </ul>
      )}

      <Card className="space-y-3">
        <h2 className="font-bold">Save this version</h2>
        <SaveSnapshotForm onSaved={(s) => navigate(`/history/${s.id}`)} />
        <div className="flex flex-wrap gap-2 pt-1">
          <Button variant="secondary" size="sm" onClick={() => downloadJSON('resume-analysis.json', { analysis, rewrites, resume, jd })}>
            <Icon name="download" className="size-4" /> Export JSON
          </Button>
          <Button variant="ghost" size="sm" onClick={() => dispatch(setStep(2))}><Icon name="back" className="size-4" /> Back to dashboard</Button>
        </div>
      </Card>
    </div>
  )
}
