import { useState } from 'react'
import { Check, ChevronDown, CircleDashed } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Findings } from '../../../lib/analysis/match'
import type { Extraction } from '../../../lib/analysis/extract'
import { Card } from '../../ui/Card'

function requirement(title: string) {
  return title.replace(/^(Required|Preferred) · /, '')
}

export function MatchSummary({ findings, job }: { findings: Findings; job: Extraction }) {
  const [open, setOpen] = useState<string>()
  const selected = findings.matches.find(item => item.title === open)
  const qualifications = [...job.requiredQualifications, ...job.preferredQualifications]
  // Partial evidence for a compound sentence is a review prompt, not a confirmed gap.
  const missingEvidence = findings.evidence.filter(item =>
    !qualifications.includes(requirement(item.title)) || !item.sources.length ||
    item.sources.some(source => source.to === '/app/career#skills'))
  const improvements = [
    ...findings.gaps.map(item => ({
      title: requirement(item.title),
      advice: item.sources.length ? 'Still learning? Show a project where you practiced this.'
        : 'Missing from your profile. Add an example if you have one.',
    })),
    ...missingEvidence.map(item => ({
      title: requirement(item.title),
      advice: 'Needs an example. Add supporting work or coursework in My Career.',
    })),
    ...findings.eligibility.map(item => ({
      title: item.title, advice: 'Your profile differs. Check whether the employer accepts alternatives.',
    })),
  ]
  return <>
    <Card className="space-y-4 rounded-xl max-sm:p-4">
      <h2 className="text-xl font-semibold">You match</h2>
      {findings.matches.length ? (
        <div className="flex flex-wrap gap-2">
          {findings.matches.map(item => (
            <button type="button" key={item.title} className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-match/25 bg-match/5 px-3 py-1.5 text-left text-sm font-medium aria-expanded:border-match"
              aria-expanded={open === item.title} onClick={() => setOpen(open === item.title ? undefined : item.title)}>
              <Check size={15} className="shrink-0 text-match" aria-hidden="true" />
              {requirement(item.title)}
              <ChevronDown size={13} aria-hidden="true" className={open === item.title ? 'rotate-180' : ''} />
            </button>
          ))}
        </div>
      ) : <p className="text-sm text-ink-muted">We couldn’t confirm any requirements from your profile yet.</p>}
      {selected && <div className="space-y-2 border-l-2 border-match pl-4 text-sm">
        <p className="font-semibold">{requirement(selected.title)}</p>
        <p className="leading-6 text-ink-secondary">{selected.explanation}</p>
        <ul className="space-y-1">
          {selected.sources.map((source, index) => <li key={index}>
            <Link to={source.to} state={{ entryTitle: source.entryTitle }} className="text-primary underline underline-offset-4">{source.title}</Link>
          </li>)}
        </ul>
      </div>}
    </Card>
    <Card className="rounded-xl max-sm:p-4">
      <h2 className="mb-3 text-xl font-semibold">Worth improving</h2>
      {improvements.length ? <ul className="divide-y divide-border text-sm">
        {improvements.map(({ title, advice }) => <li key={title} className="flex items-start gap-2 py-2 last:pb-0">
          <CircleDashed size={15} className="mt-1 shrink-0 text-gap" aria-hidden="true" />
          <span><strong className="font-medium">{title}</strong> <span className="text-ink-secondary">· {advice}</span></span>
        </li>)}
      </ul> : <p className="text-sm text-ink-secondary">We found no gaps in the requirements we could check.</p>}
    </Card>
  </>
}
