import { useEffect, useState } from 'react'
import { ArrowRight, ChevronDown, Pencil, ScanText } from 'lucide-react'
import { sampleJobAnalysis } from '../../../data/jobAnalysis'
import { extractJob, splitItems, unspecified, type Analysis, type Extraction } from '../../../lib/analysis/extract'
import { findResumes } from '../../../lib/analysis/resumeFinder'
import { useAppData } from '../../../store/AppDataContext'
import { ErrorBanner } from '../../states/ErrorBanner'
import { Skeleton } from '../../states/Skeleton'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Input } from '../../ui/Input'
import { Select } from '../../ui/Select'
import { Textarea } from '../../ui/Textarea'
import { reviewChanges } from './journey'

const labels = {
  jobTitle: 'Job title', company: 'Company', location: 'Location', workMode: 'Work mode',
  requiredSkills: 'Required skills', preferredSkills: 'Preferred skills', coreResponsibilities: 'Responsibilities',
  educationRequirement: 'Degree', graduationBatch: 'Graduation batch', experienceRange: 'Experience',
  salaryRange: 'Compensation', applicationDeadline: 'Deadline',
}
type Detail = keyof typeof labels
const keys = Object.keys(labels) as Detail[]
const modes = { onsite: 'On-site', hybrid: 'Hybrid', remote: 'Remote' }

export function CheckDetails() {
  const { jobJourney, updateJourney, skills } = useAppData()
  const { input, processing, simulateFailure, extraction, processedDescription } = jobJourney

  useEffect(() => {
    if (processing !== 'running') return
    const timer = window.setTimeout(() => {
      if (simulateFailure) {
        updateJourney({ processing: 'failed', simulateFailure: false })
        return
      }
      if (input.rawDescription === processedDescription && extraction) {
        updateJourney({ processing: 'idle' })
        return
      }
      const text = input.rawDescription.trim()
      const sample = text === sampleJobAnalysis.rawDescription.trim() ? sampleJobAnalysis : undefined
      const jobTitle = input.jobTitle.trim() || sample?.jobTitle || text.match(/^(?:job title|title|role):[ \t]*(.+)$/im)?.[1] || ''
      const company = input.company.trim() || sample?.company || text.match(/^company:[ \t]*(.+)$/im)?.[1] || ''
      updateJourney({
        input: { ...input, jobTitle, company }, processing: 'idle', processedDescription: input.rawDescription,
        extraction: extractJob(text, skills), detailEdits: {}, suggestions: {}, sourceVersions: {},
        chosenResumeId: undefined, draftResumeId: undefined, draftVersionId: undefined, downloaded: false,
      })
    }, 950)
    return () => window.clearTimeout(timer)
  }, [processing, input, processedDescription, extraction, simulateFailure, skills, updateJourney])

  if (processing === 'failed') return <Card className="space-y-4 rounded-xl">
    <ErrorBanner message="AI couldn’t read this posting. Try again or enter the details yourself." />
    <div className="flex flex-wrap gap-3">
      <Button className="rounded-md" onClick={() => updateJourney({ processing: 'running' })}>Retry</Button>
      <Button className="rounded-md" variant="ghost" onClick={() => updateJourney({
        processing: 'manual', extraction: extractJob('', skills), processedDescription: input.rawDescription,
        detailEdits: {}, suggestions: {}, sourceVersions: {}, chosenResumeId: undefined,
        draftResumeId: undefined, draftVersionId: undefined, downloaded: false,
      })}>Fill in manually</Button>
    </div>
  </Card>
  if (processing === 'running' || !extraction) return (
    <Card role="status" className="space-y-5 rounded-xl">
      <div className="flex items-center gap-3 font-medium text-primary">
        <ScanText aria-hidden="true" className="animate-pulse" /> Reading the job description…
      </div>
      <Skeleton variant="text" width="65%" /><Skeleton variant="text" width="90%" /><Skeleton variant="text" width="50%" />
    </Card>
  )
  return <Details extraction={extraction} />
}

function Details({ extraction }: { extraction: Extraction }) {
  const { jobJourney, updateJourney, analysis, saveAnalysis, resumes, uploads, skills, profile } = useAppData()
  const { detailEdits, input, processing } = jobJourney
  const [editing, setEditing] = useState<Detail>()
  const values = { ...extraction, company: input.company, jobTitle: input.jobTitle }
  const missing = keys.filter(key => !values[key].length)
  const filled = keys.filter(key => values[key].length)
  const [expanded, setExpanded] = useState(processing === 'manual' || missing.some(key => detailEdits[key]))

  function read(key: Detail) {
    const value = values[key]
    return detailEdits[key] ?? (Array.isArray(value) ? value.join(key === 'coreResponsibilities' ? '\n' : ', ') : value)
  }

  function field(key: Detail, edit = false) {
    const props = {
      id: 'detail-' + key, value: read(key), className: 'rounded-md', autoFocus: edit,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        updateJourney({ detailEdits: { ...detailEdits, [key]: event.target.value } }),
    }
    if (key === 'workMode') return <Select {...props}>
      <option value="">{unspecified}</option>
      {Object.entries(modes).map(([mode, label]) => <option key={mode} value={mode}>{label}</option>)}
    </Select>
    if (key === 'coreResponsibilities' || key.endsWith('Skills')) return <Textarea {...props}
      rows={key === 'coreResponsibilities' ? 5 : 2} placeholder={key === 'coreResponsibilities' ? 'One responsibility per line' : 'Separate skills with commas'} />
    return <Input {...props} />
  }

  function confirm() {
    const next = { ...extraction }
    for (const key of keys) {
      if (key === 'company' || key === 'jobTitle') continue
      const value = read(key).trim()
      if (key === 'requiredSkills' || key === 'preferredSkills' || key === 'coreResponsibilities') {
        next[key] = splitItems(value, key !== 'coreResponsibilities')
      } else if (key === 'workMode') next.workMode = value as Extraction['workMode']
      else next[key] = value === unspecified ? '' : value
    }
    const confirmed = { ...input, company: read('company').trim(), jobTitle: read('jobTitle').trim() }
    const sameJob = analysis?.rawDescription === input.rawDescription
    const job: Analysis = {
      ...confirmed, extraction: next, id: sameJob ? analysis.id : crypto.randomUUID(), analyzedAt: new Date().toISOString(),
    }
    const choices = findResumes(job, resumes, uploads)
    const choice = choices.find(item => item.id === jobJourney.chosenResumeId) ?? choices[0]
    const reuse = sameJob && JSON.stringify(analysis.extraction) === JSON.stringify(next)
    const changes = reuse ? jobJourney.suggestions
      : choice ? { [choice.id]: reviewChanges(job, choice, profile, skills) } : {}
    saveAnalysis(job)
    updateJourney({
      input: confirmed, extraction: next, detailEdits: {}, processing: 'idle', step: 'Your match',
      chosenResumeId: choice?.id, suggestions: changes, downloaded: false,
      sourceVersions: reuse ? jobJourney.sourceVersions : Object.fromEntries(resumes.map(item => [item.id, item.activeVersionId])),
      ...(!reuse && { draftResumeId: undefined, draftVersionId: undefined }),
    })
  }

  return (
    <Card className="rounded-xl max-sm:p-4">
      <h2 className="text-xl font-semibold">Check the job details</h2>
      <p className="mt-1 text-sm text-ink-secondary">Fix anything we missed before comparing this job with your profile.</p>
      <div className="mt-5 divide-y divide-border border-y border-border text-sm">
        {filled.map(key => {
          const active = editing === key
          const display = key === 'workMode' ? modes[read(key) as keyof typeof modes] : read(key)
          return <div key={key} className="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)_auto]">
            <label htmlFor={'detail-' + key} className="py-1 font-medium">{labels[key]}</label>
            <div className="col-span-2 row-start-2 whitespace-pre-line leading-6 text-ink-secondary sm:col-span-1 sm:col-start-2 sm:row-start-1">
              {active ? field(key, true) : display || unspecified}
            </div>
            <Button size="sm" variant="ghost" className="col-start-2 row-start-1 rounded-md sm:col-start-3"
              aria-label={(active ? 'Done editing ' : 'Edit ') + labels[key]} onClick={() => setEditing(active ? undefined : key)}>
              {active ? 'Done' : <Pencil size={14} aria-hidden="true" />}
            </Button>
          </div>
        })}
      </div>
      {!!missing.length && <div className="py-4 text-sm">
        <button type="button" className="flex w-full items-center justify-between gap-3 text-left text-ink-muted"
          aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {unspecified}: {missing.map(key => labels[key]).join(', ')}
          <ChevronDown size={16} aria-hidden="true" className={expanded ? 'shrink-0 rotate-180' : 'shrink-0'} />
        </button>
        {expanded && <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {missing.map(key => <div key={key} className={key === 'coreResponsibilities' ? 'sm:col-span-2' : ''}>
            <label className="mb-1 block font-medium" htmlFor={'detail-' + key}>{labels[key]}</label>
            {field(key)}
          </div>)}
        </div>}
      </div>}
      <div className="mt-4 flex justify-end">
        <Button className="gap-2 rounded-md" onClick={confirm}>Looks right <ArrowRight size={16} aria-hidden="true" /></Button>
      </div>
    </Card>
  )
}
