import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import Modal from '../components/common/Modal'
import Skeleton from '../components/common/Skeleton'
import { useToast } from '../components/common/Toast'
import SavedSnapshotsList from '../features/history/SavedSnapshotsList'
import VersionCompareModal from '../features/history/VersionCompareModal'
import { removeSnapshot } from '../store/resumeSlice'

export default function HistoryPage() {
  const dispatch = useDispatch()
  const { toast } = useToast()
  const { snapshots, snapshotsStatus } = useSelector((s) => s.resume)
  const [toDelete, setToDelete] = useState(null)
  const [comparing, setComparing] = useState(null)

  const confirmDelete = async () => {
    await dispatch(removeSnapshot(toDelete.id))
    toast({ title: 'Snapshot deleted', message: toDelete.name })
    setToDelete(null)
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Saved versions</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">One snapshot per role you are targeting. Select two to compare.</p>
      </div>

      {snapshotsStatus !== 'ready' ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36" />)}</div>
      ) : snapshots.length === 0 ? (
        <EmptyState icon="clock" title="No snapshots yet" description="Run an analysis, improve your bullets, then save a version to track progress." action={<Link to="/analyzer" className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">Open analyzer</Link>} />
      ) : (
        <SavedSnapshotsList snapshots={snapshots} onDelete={setToDelete} onCompare={(pair) => setComparing(pair)} />
      )}

      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete snapshot?">
        <p className="text-sm text-slate-600 dark:text-slate-400">“{toDelete?.name}” will be removed permanently.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setToDelete(null)}>Cancel</Button>
          <Button variant="danger" onClick={confirmDelete}>Delete</Button>
        </div>
      </Modal>
      {comparing && <VersionCompareModal a={comparing[0]} b={comparing[1]} onClose={() => setComparing(null)} />}
    </div>
  )
}
