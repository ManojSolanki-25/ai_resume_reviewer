import Button from '../../components/common/Button'
import Icon from '../../components/common/Icon'

export default function AcceptRejectControls({ status, onAccept, onReject, onEdit, onReset }) {
  if (status !== 'pending') {
    return (
      <div className="flex gap-2">
        <Button size="sm" variant="ghost" onClick={onEdit}><Icon name="pencil" className="size-4" /> Edit</Button>
        <Button size="sm" variant="ghost" onClick={onReset}><Icon name="undo" className="size-4" /> Reset</Button>
      </div>
    )
  }
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="success" onClick={onAccept}><Icon name="check" className="size-4" /> Accept</Button>
      <Button size="sm" variant="secondary" onClick={onEdit}><Icon name="pencil" className="size-4" /> Edit</Button>
      <Button size="sm" variant="secondary" onClick={onReject}><Icon name="x" className="size-4" /> Reject</Button>
    </div>
  )
}
