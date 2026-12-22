import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useDispatch } from 'react-redux'
import Button from '../../components/common/Button'
import Icon from '../../components/common/Icon'
import { useToast } from '../../components/common/Toast'
import { saveSnapshot } from '../../store/resumeSlice'
import { snapshotSchema } from '../../utils/validators'

export default function SaveSnapshotForm({ onSaved }) {
  const dispatch = useDispatch()
  const { toast } = useToast()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(snapshotSchema),
    defaultValues: { name: '' },
  })

  const submit = async ({ name }) => {
    const saved = await dispatch(saveSnapshot(name)).unwrap()
    toast({ title: 'Snapshot saved', message: name, tone: 'success' })
    reset()
    onSaved?.(saved)
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <div className="flex-1">
        <input
          {...register('name')}
          aria-label="Snapshot name"
          aria-invalid={!!errors.name}
          placeholder="e.g. Frontend Role – Swiggy"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950"
        />
        {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>}
      </div>
      <Button type="submit" disabled={isSubmitting}><Icon name="save" className="size-4" /> {isSubmitting ? 'Saving…' : 'Save snapshot'}</Button>
    </form>
  )
}
