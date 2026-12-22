import { cx } from '../../utils/cx'

export default function Card({ className, as: Tag = 'section', ...props }) {
  return (
    <Tag
      className={cx(
        'rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 print:break-inside-avoid print:border-slate-300 print:shadow-none',
        className,
      )}
      {...props}
    />
  )
}
