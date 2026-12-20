import { ArrowUpRight, CheckCircle2, CircleDashed } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../states/EmptyState'
import { Card } from '../../ui/Card'
import { SectionHeader } from '../../ui/SectionHeader'
import { groupTitles, type Findings } from '../../../lib/analysis/match'

const emptyMessages: Record<keyof Findings, string> = {
  matches: 'No qualifications confirmed by the current evidence.',
  gaps: 'No additional qualification gaps identified.',
  content: 'No omissions found for supported terms in the resumes checked.',
  evidence: 'No additional claims need supporting examples.',
  presentation: 'No supported terms appear only in summaries or skill lists.',
  eligibility: 'No conflicts found in the eligibility details checked.',
  preferences: 'No conflicts found with your saved preferences.',
}

export function CompatibilityPanel({ findings, resumeCount }: { findings: Findings; resumeCount: number }) {
  return (
    <Card id="comparison" className="scroll-mt-6 rounded-xl max-sm:p-4">
      <SectionHeader title="Compatibility and gap analysis"
        subtitle="Based on direct mentions in My Career, your preferences and visible resume sections. Review equivalent wording and alternative qualifications." />
      {Object.values(findings).every(items => !items.length) && (
        <EmptyState title="No findings yet" description="Review the extracted requirements and add any missing details to compare them." />
      )}
      {(Object.keys(groupTitles) as (keyof Findings)[]).map(key => {
        const items = findings[key]
        const Icon = key === 'matches' ? CheckCircle2 : CircleDashed
        const noResumes = !resumeCount && (key === 'content' || key === 'presentation')
        return (
          <section key={key} className="border-t border-border py-5 last:pb-0">
            <h3 className="flex items-center gap-2 text-base font-semibold">
              <Icon size={18} aria-hidden="true" className={items.length ? key === 'matches' ? 'text-match' : 'text-gap' : 'text-ink-muted'} />
              {groupTitles[key]}
              <span className="ml-auto font-mono text-sm font-normal text-ink-muted">{items.length}</span>
            </h3>
            {!items.length && <p className="mt-2 text-sm text-ink-muted sm:pl-6">{noResumes ? 'No resumes to compare.' : emptyMessages[key]}</p>}
            <ul className="divide-y divide-border text-sm sm:pl-6">
              {items.map(({ title, explanation, sources }, index) => (
                <li key={index} className="grid gap-2 py-4 last:pb-0 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] sm:gap-5">
                  <div>
                    <p className="font-medium">{title}</p>
                    <p className="mt-1 leading-relaxed text-ink-secondary">{explanation}</p>
                  </div>
                  <div className="space-y-1">
                    {sources.map(({ to, title, entryTitle }, position) => (
                      <Link key={position} to={to} state={{ entryTitle }}
                        className="flex w-fit items-start gap-1 text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary">
                        {title}<ArrowUpRight size={14} className="mt-1 shrink-0" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </Card>
  )
}
