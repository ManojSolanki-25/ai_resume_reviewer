import { useState } from 'react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Icon from '../../components/common/Icon'
import KeywordChips from './KeywordChips'
import KeywordDetail from './KeywordDetail'
import MatchScoreGauge from './MatchScoreGauge'
import SectionHealth from './SectionHealth'

export default function AnalysisDashboard({ analysis, resume, jd, stale, onRerun, onNext, onEdit }) {
  const [selected, setSelected] = useState(null)
  const { keywords, stats } = analysis
  const all = [...keywords.must, ...keywords.nice, ...keywords.soft]
  const matched = all.filter((k) => k.found).length

  return (
    <div className="space-y-4">
      {stale && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <span className="flex items-center gap-2"><Icon name="warning" className="size-5" /> Your resume or JD changed since this analysis.</span>
          <Button size="sm" onClick={onRerun}><Icon name="refresh" className="size-4" /> Re-run analysis</Button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex flex-col justify-center gap-4">
          <h2 className="font-bold">ATS match score</h2>
          <MatchScoreGauge score={analysis.score} />
          <div className="flex flex-wrap justify-center gap-2">
            <Badge tone="green">{matched} matched</Badge>
            <Badge tone="red">{all.length - matched} missing</Badge>
            <Badge>{stats.words} words</Badge>
          </div>
        </Card>
        <Card className="space-y-4 lg:col-span-2">
          <h2 className="font-bold">Keyword coverage</h2>
          <KeywordChips keywords={keywords} selected={selected} onSelect={setSelected} />
          <KeywordDetail keyword={selected} resume={resume} jd={jd} />
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 font-bold">Section-by-section health</h2>
        <SectionHealth sections={analysis.sections} />
      </Card>

      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="secondary" onClick={onEdit}><Icon name="back" className="size-4" /> Edit inputs</Button>
        <Button onClick={onNext}>
          Improve {stats.weakBullets} weak bullet{stats.weakBullets === 1 ? '' : 's'} <Icon name="arrow" className="size-4" />
        </Button>
      </div>
    </div>
  )
}
