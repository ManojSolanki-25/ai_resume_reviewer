import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { runAnalysis } from '../store/resumeSlice'

let inflight = null // module-level so any component can cancel the running request

export function useAnalysis() {
  const dispatch = useDispatch()
  const { status, error, analysis, stale } = useSelector((s) => s.resume)

  const run = useCallback(() => {
    inflight?.abort()
    inflight = dispatch(runAnalysis())
    return inflight
  }, [dispatch])

  const cancel = useCallback(() => {
    inflight?.abort()
    inflight = null
  }, [])

  return { run, cancel, status, error, analysis, stale, isLoading: status === 'loading' }
}
