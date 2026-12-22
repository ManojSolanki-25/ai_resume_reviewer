import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import Icon from '../components/common/Icon'
import Skeleton from '../components/common/Skeleton'
import AuditReport from '../features/history/AuditReport'
import { restoreSnapshot } from '../store/resumeSlice'
import { setStep } from '../store/uiSlice'
import { downloadJSON, printReport, slug } from '../utils/export'

export default function HistoryDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { snapshots, snapshotsStatus } = useSelector((s) => s.resume)
  const snapshot = snapshots.find((s) => s.id === id)

  if (snapshotsStatus !== 'ready') return <Skeleton className="h-96" />
  if (!snapshot)
    return <EmptyState icon="search" title="Snapshot not found" description="It may have been deleted." action={<Link to="/history" className="font-semibold text-indigo-600">Back to history</Link>} />

  const restore = () => {
    dispatch(restoreSnapshot(snapshot))
    dispatch(setStep(2))
    navigate('/analyzer')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link to="/history" className="flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-300"><Icon name="back" className="size-4" /> All versions</Link>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={restore}><Icon name="refresh" className="size-4" /> Open in workspace</Button>
          <Button variant="secondary" size="sm" onClick={() => downloadJSON(`${slug(snapshot.name)}.json`, snapshot)}><Icon name="download" className="size-4" /> JSON</Button>
          <Button size="sm" onClick={printReport}><Icon name="printer" className="size-4" /> Print / PDF</Button>
        </div>
      </div>
      <AuditReport snapshot={snapshot} />
    </div>
  )
}
