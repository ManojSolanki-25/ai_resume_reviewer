import { buildAliasRegex } from '../../utils/matcherEngine'

// Wraps every occurrence of any alias in <mark>.
export default function HighlightedText({ text, aliases }) {
  if (!aliases?.length) return text
  const re = buildAliasRegex(aliases, 'gi')
  const parts = []
  let last = 0
  for (const m of text.matchAll(re)) {
    parts.push(text.slice(last, m.index))
    parts.push(
      <mark key={m.index} className="rounded-sm bg-amber-200 px-0.5 text-slate-900 dark:bg-amber-400/80">
        {m[0]}
      </mark>,
    )
    last = m.index + m[0].length
  }
  parts.push(text.slice(last))
  return parts
}
