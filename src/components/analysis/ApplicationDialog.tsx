import { useState } from 'react'
import { useLinkClickHandler } from 'react-router-dom'
import { useAppData } from '../../store/AppDataContext'
import { useToast } from '../states/Toast'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'
import { unspecified, type Analysis } from './extraction'
import type { ResumeChoice } from './resumeFinder'

interface Props {
  analysis: Analysis
  choices: ResumeChoice[]
  selected?: ResumeChoice
  onClose: () => void
  onSaved: (resumeId?: string) => void
}

export function ApplicationDialog({ analysis, selected, choices, onClose, onSaved }: Props) {
  const { findings, addApplication } = useAppData()
  const { showToast } = useToast()
  const [id] = useState(() => crypto.randomUUID())
  const path = '/app/applications/' + id
  // ToastProvider renders outside BrowserRouter. Bind navigation inside the route.
  const openApplication = useLinkClickHandler<HTMLAnchorElement>(path)
  const [status, setStatus] = useState<'Saved' | 'Applied'>('Saved')
  const [choiceId, setChoiceId] = useState(selected?.id)
  const choice = choices.find(item => item.id === choiceId)
  const { company, jobTitle, jobUrl, rawDescription, extraction } = analysis
  const { location, workMode, salaryRange, applicationDeadline } = extraction

  function save() {
    if (!findings || (choices.length && !choice)) return
    const now = new Date()
    const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
    addApplication({
      id, company: company || unspecified, role: jobTitle || unspecified,
      jobUrl, location: location || unspecified, workMode, salaryRange, deadline: applicationDeadline,
      rawDescription, analysis: { ...analysis, findings }, jobAnalysisId: analysis.id,
      ...(choice?.kind === 'editable' ? { resumeId: choice.id, resumeVersionId: choice.version.id }
        : { uploadedResumeId: choice?.id }),
      status, priority: 'medium', source: 'Job Analysis', statusHistory: [{ status, date }],
      lastUpdated: now.toISOString(), appliedDate: status === 'Applied' ? date : undefined,
      rounds: [], reflections: [], notes: '',
    })
    onSaved(choice?.id)
    showToast('success', <>Application saved. <a href={path} onClick={openApplication}
      className="font-medium text-primary underline underline-offset-4">View application</a></>)
  }

  return (
    <Modal open title="Save to Applications" onClose={onClose} className="rounded-xl">
      <div className="space-y-5 text-sm">
        <dl className="grid gap-3 rounded-lg bg-subtle p-4 sm:grid-cols-2">
          {Object.entries({ Company: company, 'Job title': jobTitle, Location: location, 'Work mode': workMode,
            Compensation: salaryRange, Deadline: applicationDeadline, 'Job URL': jobUrl }).map(([label, value]) => (
            <div key={label} className="last:sm:col-span-2">
              <dt className="mb-1 text-xs text-ink-secondary">{label}</dt>
              <dd>{value || <span className="italic text-ink-muted">{unspecified}</span>}</dd>
            </div>
          ))}
        </dl>
        <p className="text-ink-secondary">The original job description and this analysis will be saved with the application.</p>
        {choices.length > 0 && <div>
          <label htmlFor="application-resume" className="mb-2 block font-medium">Resume</label>
          <Select id="application-resume" className="rounded-md" value={choiceId} onChange={event => setChoiceId(event.target.value)}>
            {choices.map(item => <option key={item.id} value={item.id}>{item.label} · {item.title}</option>)}
          </Select>
        </div>}
        <div>
          <label htmlFor="application-status" className="mb-2 block font-medium">Application status</label>
          <Select id="application-status" className="rounded-md" value={status}
            onChange={event => setStatus(event.target.value === 'Applied' ? 'Applied' : 'Saved')}>
            <option>Saved</option>
            <option>Applied</option>
          </Select>
          <p className="mt-2 text-xs text-ink-muted">Choose Applied if you already applied. This only updates your tracker.</p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" size="sm" className="rounded-md" onClick={onClose}>Cancel</Button>
          <Button size="sm" className="rounded-md" onClick={save}>Save application</Button>
        </div>
      </div>
    </Modal>
  )
}
