import { cx } from '../../utils/cx'

// Two columns on desktop, stacked on mobile.
export default function SplitPane({ left, right, className }) {
  return (
    <div className={cx('grid gap-4 lg:grid-cols-2', className)}>
      <div className="min-w-0">{left}</div>
      <div className="min-w-0">{right}</div>
    </div>
  )
}
