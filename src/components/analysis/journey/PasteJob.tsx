import { useRef, useState } from 'react'
import { ArrowRight, ChevronDown, FileText } from 'lucide-react'
import { sampleJobAnalysis } from '../../../data/jobAnalysis'
import { useAppData } from '../../../store/AppDataContext'
import { ConfirmDialog } from '../../states/ConfirmDialog'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Checkbox } from '../../ui/Checkbox'
import { Input } from '../../ui/Input'
import { Textarea } from '../../ui/Textarea'
import type { JobInput } from './journey'

export function PasteJob() {
  const { jobJourney, updateJourney } = useAppData()
  const { input, simulateFailure } = jobJourney
  const [error, setError] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const description = useRef<HTMLTextAreaElement>(null)

  function change(values: Partial<JobInput>) {
    if (values.rawDescription !== undefined) setError(false)
    updateJourney({ input: { ...input, ...values } })
  }

  function sample() {
    const { jobTitle, company, rawDescription, jobUrl } = sampleJobAnalysis
    change({ jobTitle, company, rawDescription, jobUrl })
  }

  return (
    <Card className="rounded-xl max-sm:p-4">
      <form className="space-y-5 text-sm" noValidate onSubmit={event => {
        event.preventDefault()
        if (!input.rawDescription.trim()) {
          setError(true)
          description.current?.focus()
          return
        }
        updateJourney({ step: 'Check details', processing: 'running' })
      }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Paste the job description</h2>
            <p className="mt-1 text-ink-secondary">Include the responsibilities, skills and eligibility details.</p>
          </div>
          <Button type="button" size="sm" variant="ghost" className="gap-2 rounded-md"
            onClick={() => Object.values(input).some(Boolean) ? setConfirm(true) : sample()}>
            <FileText size={15} aria-hidden="true" /> Use sample job
          </Button>
        </div>
        <Textarea ref={description} required aria-label="Job description" rows={11} className="block rounded-lg leading-6"
          placeholder="Paste the full job posting here…" value={input.rawDescription}
          onChange={event => change({ rawDescription: event.target.value })}
          aria-invalid={error} error={error ? 'Paste a job description to continue.' : undefined} />
        <div className="grid gap-4 sm:grid-cols-3">
          {([['company', 'Company'], ['jobTitle', 'Job title'], ['jobUrl', 'Job link']] as const).map(([key, label]) => (
            <div key={key} className="min-w-0">
              <div className="mb-2 flex flex-wrap items-baseline gap-x-2">
                <label className="font-medium" htmlFor={key}>{label}</label>
                <span className="text-xs text-ink-muted">Optional</span>
              </div>
              <Input id={key} className="rounded-md" type={key === 'jobUrl' ? 'url' : 'text'}
                value={input[key]} onChange={event => change({ [key]: event.target.value })} />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-start justify-between gap-4 border-t border-border pt-5">
          <details className="group py-2">
            <summary className="flex w-fit cursor-pointer list-none items-center gap-1 text-xs text-ink-muted">
              Demo options <ChevronDown size={14} className="group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="mt-3"><Checkbox label="Simulate AI failure" checked={simulateFailure}
              onChange={event => updateJourney({ simulateFailure: event.target.checked })} /></div>
          </details>
          <Button type="submit" className="gap-3 rounded-md">Analyze job <ArrowRight size={16} aria-hidden="true" /></Button>
        </div>
      </form>
      <ConfirmDialog open={confirm} title="Replace this posting with the sample?"
        description="The sample will replace your description, company, title and link." confirmLabel="Use sample job"
        onConfirm={sample} onClose={() => setConfirm(false)} />
    </Card>
  )
}
