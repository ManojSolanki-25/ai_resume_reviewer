import { useRef, useState } from 'react'
import { useToast } from '../../components/common/Toast'
import Icon from '../../components/common/Icon'
import { cx } from '../../utils/cx'

export default function FileUpload({ onText }) {
  const [over, setOver] = useState(false)
  const [busy, setBusy] = useState(false)
  const input = useRef(null)
  const { toast } = useToast()

  const handle = async (file) => {
    if (!file) return
    setBusy(true)
    try {
      let text
      if (/\.pdf$/i.test(file.name)) {
        const { extractPdfText } = await import('../../utils/pdf')
        text = await extractPdfText(file)
      } else if (/\.(txt|md)$/i.test(file.name) || file.type.startsWith('text/')) {
        text = await file.text()
      } else {
        throw new Error('Please upload a .txt, .md or .pdf file.')
      }
      if (!text.trim()) throw new Error('No readable text found in that file.')
      onText(text)
      toast({ title: 'Resume loaded', message: file.name, tone: 'success' })
    } catch (e) {
      toast({ title: 'Upload failed', message: e.message, tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      onDragOver={(e) => (e.preventDefault(), setOver(true))}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => (e.preventDefault(), setOver(false), handle(e.dataTransfer.files[0]))}
      className={cx(
        'flex flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-4 text-center text-sm transition',
        over ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-300 dark:border-slate-700',
      )}
    >
      <Icon name="upload" className="size-5 text-slate-400" />
      <p className="text-slate-600 dark:text-slate-400">
        Drag & drop a <strong>.txt / .md / .pdf</strong> resume, or{' '}
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="cursor-pointer font-semibold text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-300">
          {busy ? 'reading…' : 'browse'}
        </button>
      </p>
      <input ref={input} type="file" accept=".txt,.md,.pdf,text/plain" hidden onChange={(e) => (handle(e.target.files[0]), (e.target.value = ''))} />
    </div>
  )
}
