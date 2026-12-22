import { useEffect, useState } from 'react'
import Button from './Button'
import Icon from './Icon'

const COPY = {
  timeout: { title: 'The analysis timed out', hint: 'Our AI service is slow right now. Your inputs are safe – retry in a moment.' },
  rate_limit: { title: 'Rate limit reached', hint: 'Too many analyses in a short time. You can retry once the cooldown ends.' },
  invalid_response: { title: 'Unexpected response', hint: 'The service replied with data we could not understand.' },
}

export default function ErrorCard({ error, onRetry, onDismiss }) {
  const copy = COPY[error.code] ?? { title: 'Analysis failed', hint: error.message }
  const [left, setLeft] = useState(error.retryAfter ?? 0)

  useEffect(() => {
    if (left <= 0) return
    const id = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(id)
  }, [left])

  return (
    <div role="alert" className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-500/30 dark:bg-rose-500/10">
      <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
        <Icon name="warning" className="size-7" />
      </div>
      <h3 className="text-lg font-bold text-rose-900 dark:text-rose-100">{copy.title}</h3>
      <p className="mt-1 text-sm text-rose-800/80 dark:text-rose-200/80">{copy.hint}</p>
      <p className="mt-1 font-mono text-xs text-rose-700/60 dark:text-rose-300/60">code: {error.code}</p>
      <div className="mt-5 flex justify-center gap-2">
        <Button onClick={onRetry} disabled={left > 0}>
          <Icon name="refresh" className="size-4" />
          {left > 0 ? `Retry in ${left}s` : 'Retry'}
        </Button>
        {onDismiss && (
          <Button variant="secondary" onClick={onDismiss}>
            Back to editor
          </Button>
        )}
      </div>
    </div>
  )
}
