import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { setDrafts } from '../store/resumeSlice'
import { setStep } from '../store/uiSlice'
import { SAMPLE_JD, SAMPLE_RESUME } from '../utils/sampleData'
import { useAnalysis } from './useAnalysis'

export function useDemoData() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { run } = useAnalysis()
  return useCallback(() => {
    dispatch(setDrafts({ resume: SAMPLE_RESUME, jd: SAMPLE_JD }))
    dispatch(setStep(2))
    run()
    navigate('/analyzer')
  }, [dispatch, navigate, run])
}
