import { useEffect, useMemo, useRef, useState } from 'react'
import { BookmarkPlus, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppData } from '../../store/AppDataContext'
import { EmptyState } from '../states/EmptyState'
import { ErrorBanner } from '../states/ErrorBanner'
import { Skeleton } from '../states/Skeleton'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Checkbox } from '../ui/Checkbox'
import { SectionHeader } from '../ui/SectionHeader'
import { ApplicationDialog } from './ApplicationDialog'
import type { Analysis } from './extraction'
import { findResumes, type ResumeChoice } from './resumeFinder'
import { ResumePreview } from './ResumePreview'
import { TailoringReview } from './TailoringReview'

export function ResumeWorkflow({ analysis }: { analysis: Analysis }) {
  const { resumes, uploads, applications } = useAppData()
  const choices = useMemo(() => findResumes(analysis, resumes, uploads), [analysis, resumes, uploads])
  const saved = applications.find(item => item.analysis?.analyzedAt === analysis.analyzedAt && item.jobAnalysisId === analysis.id)
  const [selectedId, setSelectedId] = useState(saved?.resumeId ?? saved?.uploadedResumeId)
  const selected = choices.find(choice => choice.id === selectedId) ?? choices[0]
  const [preview, setPreview] = useState<ResumeChoice>()
  const [applying, setApplying] = useState(false)
  const [asIs, setAsIs] = useState(false)
  const [simulate, setSimulate] = useState(false)
  const [phase, setPhase] = useState<'idle' | 'processing' | 'failed' | 'review'>('idle')
  const timer = useRef<number | undefined>(undefined)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (phase === 'review') panel.current?.scrollIntoView({ block: 'start' })
  }, [phase])

  function select(id?: string) {
    setAsIs(false)
    setSelectedId(id)
    setSimulate(false)
    setPhase('idle')
  }

  function tailor() {
    setPhase('processing')
    setSimulate(false)
    timer.current = window.setTimeout(() => setPhase(simulate ? 'failed' : 'review'), 800)
  }

  function finish(id: string) {
    select(id)
    panel.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div ref={panel} id="resume-finder" className="scroll-mt-5">
      <Card className="rounded-xl max-sm:p-4">
        <SectionHeader title="Best Resume Finder"
          subtitle="Compare required skills first, then examples from experience and projects, other skills and job keywords." />
        {!choices.length && <EmptyState title="No resumes to compare" description="You can still save the job to Applications."
          action={<Link to="/app/resumes" className="text-primary underline">Open Resumes</Link>} />}
        {phase !== 'review' && (
          <fieldset disabled={phase === 'processing'} className="min-w-0 space-y-2">
            <legend className="sr-only">Choose a resume</legend>
            {choices.map((choice, index) => (
              <div key={choice.id} className={'flex flex-wrap items-center gap-3 rounded-lg border px-4 py-3 text-sm ' +
                (choice === selected ? 'border-primary bg-primary/5' : 'border-border')}>
                <label className="flex min-w-0 flex-1 basis-64 cursor-pointer items-start gap-3">
                  <input type="radio" name="resume" aria-label={choice.title} checked={choice === selected}
                    className="mt-1 size-4 shrink-0 accent-primary" onChange={() => select(choice.id)} />
                  <span>
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{choice.title}</span>
                      {index === 0 && <Badge variant="primary">Recommended</Badge>}
                      <span className="font-mono text-xs text-ink-muted">{choice.label}</span>
                    </span>
                    <span className="mt-1 block leading-6 text-ink-secondary">{choice.note}</span>
                  </span>
                </label>
                <Button variant="ghost" size="sm" className="gap-2 rounded-md" onClick={() => setPreview(choice)}
                  aria-label={'Preview ' + choice.title}><Eye aria-hidden="true" size={15} /> Preview</Button>
              </div>
            ))}
          </fieldset>
        )}
        {selected?.kind === 'editable' && phase === 'review' ? (
          <TailoringReview key={selected.version.id} choice={selected} analysis={analysis}
            onSaved={finish} onCancel={() => finish(selected.id)} />
        ) : (
          <div className="mt-5 space-y-4 text-sm">
            {phase === 'processing' && <div role="status" className="space-y-3">
              Finding examples in My Career…
              <Skeleton variant="text" className="mt-3 w-3/4" />
              <Skeleton variant="text" className="w-1/2" />
            </div>}
            {phase === 'failed' && selected?.kind === 'editable' && (
              <div className="space-y-3">
                <ErrorBanner message="AI tailoring failed. Your resume is unchanged." />
                <div className="flex flex-wrap items-center gap-4">
                  <Button size="sm" className="rounded-md" onClick={tailor}>Retry</Button>
                  <Link to={'/app/resumes/' + selected.id} className="text-primary underline underline-offset-4">Edit the resume yourself</Link>
                </div>
              </div>
            )}
            {phase === 'idle' && !asIs && selected?.kind === 'editable' && (
              <div className="flex flex-wrap items-center gap-4">
                <Button size="sm" variant="ghost" className="rounded-md" onClick={tailor}>Tailor resume</Button>
                <Checkbox label="Simulate AI tailoring failure" checked={simulate} onChange={event => setSimulate(event.target.checked)} />
              </div>
            )}
            {selected?.kind === 'upload' && <p className="text-ink-secondary">This uploaded original can only be used as-is.</p>}
            {phase !== 'processing' && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              {selected && !saved && (asIs ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span>Using {selected.title} as-is · {selected.label}</span>
                  <Button size="sm" className="rounded-md" variant="ghost" onClick={() => setAsIs(false)}>Undo</Button>
                </div>
              ) : <Button size="sm" className="rounded-md" variant="ghost" onClick={() => {
                setPhase('idle')
                setAsIs(true)
              }}>Use this resume as-is</Button>)}
              {saved ? <div className="space-y-1">
                <Link className="font-medium text-primary underline" to={'/app/applications/' + saved.id}>View saved application</Link>
                <p className="text-xs text-ink-muted">Selecting a different resume here leaves the saved application unchanged.</p>
              </div>
                : <Button size="sm" className="gap-2 rounded-md" onClick={() => setApplying(true)}>
                  <BookmarkPlus size={16} aria-hidden="true" /> Save to Applications
                </Button>}
            </div>}
          </div>
        )}
      </Card>
      {preview && <ResumePreview choice={preview} onClose={() => setPreview(undefined)} />}
      {applying && <ApplicationDialog analysis={analysis} choices={choices} selected={selected}
        onClose={() => setApplying(false)} onSaved={id => { select(id); setApplying(false) }} />}
    </div>
  )
}
