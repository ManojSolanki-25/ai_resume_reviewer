import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../utils/cx'
import Icon from './Icon'

const ToastContext = createContext(null)
export const useToast = () => useContext(ToastContext)

const TONES = {
  info: 'border-slate-200 dark:border-slate-700',
  success: 'border-emerald-300 dark:border-emerald-500/40',
  error: 'border-rose-300 dark:border-rose-500/40',
}
const ICONS = { info: 'sparkles', success: 'check', error: 'warning' }
const ICON_TONES = { info: 'text-indigo-500', success: 'text-emerald-500', error: 'text-rose-500' }

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])

  const toast = useCallback(
    ({ title, message, tone = 'info', action, duration = 5000 }) => {
      const id = crypto.randomUUID()
      setToasts((t) => [...t.slice(-3), { id, title, message, tone, action }])
      timers.current.set(id, setTimeout(() => dismiss(id), duration))
      return id
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div aria-live="polite" className="fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2 print:hidden sm:inset-x-auto sm:right-4">
          {toasts.map((t) => (
            <div
              key={t.id}
              role="status"
              className={cx(
                'flex w-full max-w-sm items-start gap-3 rounded-xl border bg-white p-4 shadow-xl transition duration-300 starting:translate-y-3 starting:opacity-0 dark:bg-slate-900',
                TONES[t.tone],
              )}
            >
              <Icon name={ICONS[t.tone]} className={cx('mt-0.5 size-5 shrink-0', ICON_TONES[t.tone])} />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">{t.title}</p>
                {t.message && <p className="mt-0.5 text-slate-500 dark:text-slate-400">{t.message}</p>}
              </div>
              {t.action && (
                <button
                  onClick={() => {
                    t.action.onClick()
                    dismiss(t.id)
                  }}
                  className="cursor-pointer rounded-md px-2 py-1 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
                >
                  {t.action.label}
                </button>
              )}
              <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="cursor-pointer text-slate-400 hover:text-slate-600">
                <Icon name="x" className="size-4" />
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}
