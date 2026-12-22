import { useState } from 'react'
import { cx } from '../../utils/cx'
import { buildAliasRegex } from '../../utils/matcherEngine'
import HighlightedText from './HighlightedText'

const snippets = (text, aliases) => {
  const re = buildAliasRegex(aliases)
  return text.split(/\n/).map((l) => l.trim()).filter((l) => l && re.test(l)).slice(0, 3)
}

export default function KeywordDetail({ keyword, resume, jd }) {
  const [source, setSource] = useState('jd')

  if (!keyword) {
    return (
      <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
        Click any keyword chip to see where it appears and how much it can lift your score.
      </p>
    )
  }
  const text = source === 'jd' ? jd : resume
  const found = snippets(text, keyword.aliases)

  return (
    <div className="space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
      <p className="text-sm">
        {keyword.found ? (
          <>
            <strong className="text-emerald-600 dark:text-emerald-400">{keyword.label}</strong> is covered in your resume. Keep it visible in your Skills and in a bullet that proves it.
          </>
        ) : (
          <>
            <strong className="text-rose-600 dark:text-rose-400">{keyword.label}</strong> is missing. Add it to your <em>Skills</em> or a project bullet to boost your score by ~
            <strong>{keyword.impact}%</strong>.
          </>
        )}
      </p>
      <div className="flex gap-1 text-xs">
        {[['jd', 'In job description'], ['resume', 'In resume']].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setSource(id)}
            aria-pressed={source === id}
            className={cx(
              'cursor-pointer rounded-full px-3 py-1 font-medium transition',
              source === id ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 dark:bg-slate-700 dark:text-slate-300',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {found.length ? (
        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
          {found.map((l, i) => (
            <li key={i} className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
              <HighlightedText text={l} aliases={keyword.aliases} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">No mention of {keyword.label} in the {source === 'jd' ? 'job description' : 'resume'}.</p>
      )}
    </div>
  )
}
