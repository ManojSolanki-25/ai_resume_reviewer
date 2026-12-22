import { cx } from '../../utils/cx'

const VARIANTS = {
  primary: 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30 hover:bg-indigo-500 focus-visible:outline-indigo-500',
  secondary:
    'bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus-visible:outline-indigo-500 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700 dark:hover:bg-slate-700',
  ghost: 'text-slate-600 hover:bg-slate-100 focus-visible:outline-indigo-500 dark:text-slate-300 dark:hover:bg-slate-800',
  success: 'bg-emerald-600 text-white hover:bg-emerald-500 focus-visible:outline-emerald-500',
  danger: 'bg-rose-600 text-white hover:bg-rose-500 focus-visible:outline-rose-500',
  white: 'bg-white text-indigo-700 shadow-lg hover:bg-indigo-50 focus-visible:outline-white',
}
const SIZES = { sm: 'px-2.5 py-1.5 text-xs gap-1.5', md: 'px-4 py-2 text-sm gap-2', lg: 'px-6 py-3 text-base gap-2' }

export default function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex cursor-pointer items-center justify-center rounded-lg font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  )
}
