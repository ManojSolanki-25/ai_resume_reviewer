import { cx } from '../../utils/cx'

export default function Skeleton({ className }) {
  return <div aria-hidden="true" className={cx('animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800', className)} />
}
