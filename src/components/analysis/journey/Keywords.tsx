import { Check, Minus } from 'lucide-react'
import { mentions, type Analysis } from '../../../lib/analysis/extract'
import { jobTerms } from '../../../lib/analysis/resumeFinder'
import { evidenceTerms } from '../../../lib/analysis/match'
import { visibleText, type Draft } from '../../resumes/editor/draft'
import { canAccept, type ReviewedChange } from './journey'

function screeningKeywords(job: Analysis) {
  // Include repeated terms outside the sections the extractor recognized.
  const { skills, keywords } = jobTerms({
    ...job, extraction: { ...job.extraction, coreResponsibilities: [job.rawDescription] },
  })
  const terms = new Map<string, string>()
  const counts = new Map<string, number>()
  for (const token of job.rawDescription.toLowerCase().match(/[a-z][a-z0-9.-]{3,}/g) ?? []) {
    const key = token.replace(/[.-]+$/, '')
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const repeated = keywords.filter(term => (counts.get(term.toLowerCase()) ?? 0) >= 2)
  for (const term of [...skills, ...repeated]) {
    const key = term.trim().toLowerCase()
    if (key && !terms.has(key)) terms.set(key, term.trim())
    if (terms.size === 8) break
  }
  return Array.from(terms.values())
}

export function Keywords({ job, draft, changes }: { job: Analysis; draft?: Draft; changes: ReviewedChange[] }) {
  const keywords = screeningKeywords(job)
  const text = draft && visibleText(draft.sections)
  if (!keywords.length) return <p className="text-sm text-ink-muted">Add skills in Check details to compare keywords.</p>
  return (
    <div className="space-y-2 border-y border-border py-4 text-sm">
      <p className="leading-7" aria-live="polite">
        <span className="font-medium">Keywords screening tools are likely to look for: </span>
        {keywords.map(term => {
          const present = text && mentions(text, term)
          const target = changes.findIndex(change => canAccept(change) && change.status !== 'Accepted' &&
            evidenceTerms(term).some(example => mentions(change.proposed, example) && !mentions(change.original, example)))
          const label = <>{text && (present
            ? <Check size={13} className="text-match" aria-label="In resume" />
            : <Minus size={13} className="text-gap" aria-label="Missing from resume" />)}{term}</>
          return <span key={term} className={'mr-1 inline-flex max-w-full items-center gap-1 rounded px-1.5 align-middle ' +
            (text && !present ? 'bg-gap/5' : '')}>
            {text && !present && target >= 0
              ? <a href={'#suggestion-' + target} className="inline-flex items-center gap-1 text-primary underline underline-offset-4"
                  title={'Review the suggested change for ' + term}>{label}</a> : label}
          </span>
        })}
      </p>
      {text ? <div className="flex flex-wrap gap-4 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1"><Check size={13} className="text-match" aria-hidden="true" /> In resume</span>
        <span className="inline-flex items-center gap-1"><Minus size={13} className="text-gap" aria-hidden="true" /> Missing from resume</span>
      </div> : <p className="text-xs text-ink-muted">We need readable resume text to check these keywords.</p>}
      <p className="text-xs leading-5 text-ink-muted">Based on this job description. Screening tools vary, so this is a guide, not a guarantee.</p>
    </div>
  )
}
