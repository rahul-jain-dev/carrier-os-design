import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, FileText, ScanText } from 'lucide-react'
import { ConfirmDialog } from '../states/ConfirmDialog'
import { ErrorBanner } from '../states/ErrorBanner'
import { Skeleton } from '../states/Skeleton'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Checkbox } from '../ui/Checkbox'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { sampleInput, type JobInput } from './extraction'

function AIProcessing() {
  return (
    <Card role="status" className="space-y-5 rounded-xl">
      <div className="flex items-center gap-3 font-medium text-primary">
        <ScanText aria-hidden="true" className="animate-pulse" /> Analyzing job description…
      </div>
      <Skeleton variant="text" className="w-2/3 rounded" />
      <Skeleton variant="text" className="w-5/6 rounded" />
      <Skeleton variant="text" className="w-1/2 rounded" />
    </Card>
  )
}

interface Props {
  input: JobInput
  onChange: (input: JobInput) => void
  onAnalyze: () => void
  onManual: () => void
  onCancel?: () => void
}

export function JobInputPanel({ input, onChange, onAnalyze, onManual, onCancel }: Props) {
  const [invalid, setInvalid] = useState(false)
  const [confirmSample, setConfirmSample] = useState(false)
  const [simulateFailure, setSimulateFailure] = useState(false)
  const [phase, setPhase] = useState<'idle' | 'processing' | 'failed'>('idle')
  const description = useRef<HTMLTextAreaElement>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function change(next: JobInput) {
    setInvalid(false)
    setPhase('idle')
    onChange(next)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!input.rawDescription.trim()) {
      setInvalid(true)
      description.current?.focus()
      return
    }
    setPhase('processing')
    setSimulateFailure(false)
    timer.current = window.setTimeout(() => {
      if (simulateFailure) setPhase('failed')
      else onAnalyze()
    }, 1100)
  }

  if (phase === 'processing') return <AIProcessing />

  return (
    <Card className="rounded-xl max-sm:p-4">
      <form noValidate onSubmit={submit} className="space-y-5 text-sm">
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="description" className="font-heading text-lg font-semibold tracking-tight">
              Job description
            </label>
            <Button type="button" variant="ghost" size="sm" className="gap-2 rounded-md"
              onClick={() => Object.values(input).some(Boolean) ? setConfirmSample(true) : change(sampleInput)}>
              <FileText size={15} aria-hidden="true" /> Load sample job description
            </Button>
          </div>
          <Textarea ref={description} id="description" required rows={10} className="block rounded-lg leading-6"
            placeholder="Paste the full posting, including responsibilities and qualifications…"
            value={input.rawDescription} onChange={event => change({ ...input, rawDescription: event.target.value })}
            aria-invalid={invalid} error={invalid ? 'Enter a job description to analyze.' : undefined} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {([['company', 'Company'], ['jobTitle', 'Job title'], ['jobUrl', 'Job URL']] as const).map(([key, title]) => (
            <div key={key} className="min-w-0 last:sm:col-span-2 last:lg:col-span-1">
              <label htmlFor={key} className="mb-2 block font-medium">{title}
                <span className="ml-2 text-xs font-normal text-ink-muted">Optional</span>
              </label>
              <Input id={key} type={key === 'jobUrl' ? 'url' : 'text'} className="rounded-md"
                value={input[key]} onChange={event => change({ ...input, [key]: event.target.value })} />
            </div>
          ))}
        </div>
        {phase === 'failed' ? (
          <div className="space-y-4">
            <ErrorBanner className="rounded-md" message="AI failed to extract the job details. Your description is still here." />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="sm" className="rounded-md">Retry</Button>
              <Button type="button" variant="ghost" size="sm" className="rounded-md" onClick={onManual}>
                Fill in the fields yourself
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
            <Checkbox label="Simulate AI failure" checked={simulateFailure}
              onChange={event => setSimulateFailure(event.target.checked)} />
            <div className="flex flex-wrap gap-2">
              {onCancel && <Button type="button" variant="ghost" className="rounded-md" onClick={onCancel}>Cancel</Button>}
              <Button type="submit" className="gap-3 rounded-md">Analyze <ArrowRight aria-hidden="true" size={17} /></Button>
            </div>
          </div>
        )}
      </form>
      <ConfirmDialog open={confirmSample} title="Replace this job description?"
        description="Loading the sample will replace the description and optional fields in this form."
        confirmLabel="Load sample" onClose={() => setConfirmSample(false)} onConfirm={() => change(sampleInput)} />
    </Card>
  )
}
