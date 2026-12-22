// Lazy-loaded so pdf.js (large) is only downloaded when a PDF is actually dropped.
export async function extractPdfText(file) {
  const pdfjs = await import('pdfjs-dist')
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const data = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data }).promise
  const pages = []
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    pages.push(content.items.map((it) => it.str + (it.hasEOL ? '\n' : '')).join(' ').replace(/ \n /g, '\n'))
  }
  return pages.join('\n\n').trim()
}
