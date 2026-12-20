import { ArrowLeft, Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppData } from '../../../store/AppDataContext'
import { steps, type Step } from './journey'

export function JourneyHeader() {
  const { jobJourney, updateJourney } = useAppData()
  const { step, draftVersionId } = jobJourney
  const current = steps.indexOf(step)
  const skipReview = !draftVersionId && current >= steps.indexOf('Download')
  const previous: Step = skipReview && step === 'Download' ? 'Your match' : steps[current - 1]
  const back = <><ArrowLeft size={15} aria-hidden="true" /> Back</>
  const backClass = 'inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline'
  return (
    <header className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Job Analysis</h1>
        {current === 0 ? <Link className={backClass} to="/app">{back}</Link>
          : <button type="button" className={backClass} onClick={() => {
            if (step !== 'Check details') {
              updateJourney({ step: previous, processing: 'idle' })
              return
            }
            const { company, jobTitle, ...detailEdits } = jobJourney.detailEdits
            const input = jobJourney.input
            updateJourney({ step: previous, processing: 'idle', detailEdits,
              input: { ...input, company: company ?? input.company, jobTitle: jobTitle ?? input.jobTitle } })
          }}>{back}</button>}
      </div>
      <ol className="grid grid-cols-6 gap-1.5 sm:gap-3" aria-label="Job analysis progress">
        {steps.map((name, index) => {
          const done = index < current && !(name === 'Review resume' && skipReview)
          const active = step === name
          return <li key={name} aria-current={active ? 'step' : undefined}
            className={'border-t-2 pt-2 text-xs ' + (active ? 'border-primary font-semibold text-primary'
              : done ? 'border-match text-ink-secondary' : 'border-border text-ink-muted')}>
            <span className="flex items-center gap-1">
              {done ? <Check className="shrink-0 text-match" size={14} aria-hidden="true" />
                : <span className="font-mono">{index + 1}</span>}
              <span className="hidden sm:inline">{name}</span>
            </span>
            <span className="sr-only sm:hidden">{name}</span>
          </li>
        })}
      </ol>
      <p className="text-sm font-semibold sm:hidden">{step}</p>
    </header>
  )
}
