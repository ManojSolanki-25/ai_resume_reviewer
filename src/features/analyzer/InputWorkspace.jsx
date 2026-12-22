import { scoreTone } from '../../utils/score'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Icon from '../../components/common/Icon'
import SplitPane from '../../components/layout/SplitPane'
import { useDebounce } from '../../hooks/useDebounce'
import { setDrafts } from '../../store/resumeSlice'
import { quickScore } from '../../utils/matcherEngine'
import { SAMPLE_JD, SAMPLE_RESUME } from '../../utils/sampleData'
import { inputSchema } from '../../utils/validators'
import FileUpload from './FileUpload'

const areaCls =
  'h-80 w-full resize-y rounded-xl border bg-white p-3 font-mono text-sm leading-relaxed outline-hidden transition placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-950'
const borderCls = (err) => (err ? 'border-rose-400' : 'border-slate-300 dark:border-slate-700')

export default function InputWorkspace({ onAnalyze }) {
  const dispatch = useDispatch()
  const { resume, jd } = useSelector((s) => s.resume)
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(inputSchema),
    defaultValues: { resume, jd },
  })

  const values = watch()
  const dResume = useDebounce(values.resume, 400)
  const dJd = useDebounce(values.jd, 400)

  // Sync (debounced) into the store so drafts persist without a store write per keystroke.
  useEffect(() => {
    dispatch(setDrafts({ resume: dResume ?? '', jd: dJd ?? '' }))
  }, [dispatch, dResume, dJd])

  // useMemo: the scan only re-runs when the debounced text changes, not on unrelated renders.
  const live = useMemo(
    () => (dResume?.length > 80 && dJd?.length > 40 ? quickScore(dResume, dJd) : null),
    [dResume, dJd],
  )

  const fill = (field, text) => setValue(field, text, { shouldValidate: true, shouldDirty: true })

  return (
    <form onSubmit={handleSubmit(onAnalyze)} noValidate className="space-y-4">
      <SplitPane
        left={
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-bold"><Icon name="document" className="size-5 text-indigo-500" /> Your resume</h2>
              <Button size="sm" variant="secondary" onClick={() => fill('resume', SAMPLE_RESUME)}>Load sample resume</Button>
            </div>
            <FileUpload onText={(t) => fill('resume', t)} />
            <textarea {...register('resume')} aria-label="Resume text" aria-invalid={!!errors.resume} placeholder="Paste your resume text here…" className={`${areaCls} ${borderCls(errors.resume)}`} />
            <p className="flex justify-between text-xs">
              <span className="text-rose-500">{errors.resume?.message}</span>
              <span className="text-slate-400">{values.resume?.length ?? 0} chars</span>
            </p>
          </Card>
        }
        right={
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-bold"><Icon name="search" className="size-5 text-fuchsia-500" /> Target job description</h2>
              <Button size="sm" variant="secondary" onClick={() => fill('jd', SAMPLE_JD)}>Load sample JD</Button>
            </div>
            <textarea {...register('jd')} aria-label="Job description text" aria-invalid={!!errors.jd} placeholder="Paste the job description here…  Tip: a “Nice to have” heading marks optional skills." className={`${areaCls} ${borderCls(errors.jd)}`} />
            <p className="flex justify-between text-xs">
              <span className="text-rose-500">{errors.jd?.message}</span>
              <span className="text-slate-400">{values.jd?.length ?? 0} chars</span>
            </p>
          </Card>
        }
      />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <p className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          Live quick-match:
          {live == null ? <Badge>waiting for input</Badge> : <Badge tone={scoreTone(live)}>{live}%</Badge>}
        </p>
        <Button type="submit" size="lg">
          <Icon name="sparkles" /> Analyze match
        </Button>
      </div>
    </form>
  )
}
