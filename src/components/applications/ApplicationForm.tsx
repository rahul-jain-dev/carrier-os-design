import { useState, type FormEvent } from 'react'
import type { TrackedApplication } from '../../data/applications'
import { useAppData } from '../../store/AppDataContext'
import { ErrorBanner } from '../states/ErrorBanner'
import { useToast } from '../states/Toast'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { jobTypes, statuses, workModes } from './applicationList'

const fields = [
  ['company', 'Company', 'text'], ['role', 'Job title', 'text'], ['jobId', 'Job ID', 'text'],
  ['source', 'Source', 'text'], ['jobUrl', 'Job URL', 'url'], ['location', 'Location', 'text'],
  ['salaryRange', 'Compensation', 'text'], ['eligibility', 'Eligibility', 'text'],
  ['deadline', 'Deadline', 'text'], ['appliedDate', 'Application date', 'date'],
  ['contactName', 'Recruiter name', 'text'], ['contactEmail', 'Recruiter email', 'email'],
] as const

export function ApplicationForm({ app, onClose }: { app?: TrackedApplication; onClose: () => void }) {
  const { resumes, uploads, addApplication, updateApplication } = useAppData()
  const { showToast } = useToast()
  const [error, setError] = useState('')
  const options = [
    ...resumes.flatMap(resume => [...resume.versions].reverse().map(version => ({
      key: 'resume:' + resume.id + ':' + version.id, title: resume.title + ' · v' + version.versionNumber,
      link: { resumeId: resume.id, resumeVersionId: version.id, uploadedResumeId: undefined },
    }))),
    ...uploads.map(file => ({
      key: 'upload:' + file.id, title: file.fileName + ' · original',
      link: { uploadedResumeId: file.id, resumeId: undefined, resumeVersionId: undefined },
    })),
  ]
  const initialResume = app?.uploadedResumeId ? 'upload:' + app.uploadedResumeId
    : app?.resumeId ? 'resume:' + app.resumeId + ':' + (app.resumeVersionId ?? '') : ''
  const missingResume = initialResume && !options.some(option => option.key === initialResume)

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const read = (key: string) => String(data.get(key) ?? '').trim()
    const company = read('company')
    const role = read('role')
    if (!company || !role) {
      setError('Enter a company and job title.')
      return
    }
    const resumeKey = read('resume')
    const link = options.find(option => option.key === resumeKey)?.link ??
      (missingResume && resumeKey === initialResume
        ? { resumeId: app?.resumeId, resumeVersionId: app?.resumeVersionId, uploadedResumeId: app?.uploadedResumeId }
        : { resumeId: undefined, resumeVersionId: undefined, uploadedResumeId: undefined })
    const changes = {
      ...Object.fromEntries(fields.map(([key]) => [key, read(key) || undefined])),
      company, role, source: read('source'), location: read('location'), notes: read('notes'),
      recruiterFeedback: read('recruiterFeedback') || undefined,
      status: read('status') as TrackedApplication['status'],
      jobType: (read('jobType') || undefined) as TrackedApplication['jobType'],
      workMode: read('workMode') as TrackedApplication['workMode'],
      ...link,
    }
    if (app) updateApplication(app.id, changes)
    else {
      const now = new Date().toISOString()
      addApplication({ ...changes, id: crypto.randomUUID(), priority: 'medium', rounds: [], reflections: [],
        lastUpdated: now, statusHistory: [{ status: changes.status, date: now }] })
    }
    showToast('success', app ? 'Application updated.' : 'Application added.')
    onClose()
  }

  return (
    <Modal open title={app ? 'Edit application' : 'Add application'} onClose={onClose} className="rounded-lg">
      <form onSubmit={save} className="space-y-4 text-sm">
        <p className="text-ink-muted">Company and job title are required.</p>
        {error && <ErrorBanner message={error} />}
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([key, label, type]) => <label key={key} className="block font-medium">
            {label}
            <Input name={key} type={type} className="mt-1 rounded-md" required={key === 'company' || key === 'role'}
              placeholder={key === 'deadline' ? 'YYYY-MM-DD' : undefined}
              defaultValue={key === 'appliedDate' ? app?.appliedDate?.slice(0, 10) : app?.[key]} />
          </label>)}
          {([['status', 'Status', statuses.map(status => [status, status])],
            ['jobType', 'Job type', Object.entries(jobTypes)], ['workMode', 'Work mode', Object.entries(workModes)]] as const)
            .map(([key, label, values]) => (
              <div key={key} className="font-medium"><label htmlFor={'application-' + key}>{label}</label>
                <Select id={'application-' + key} className="mt-1 rounded-md" name={key} defaultValue={app?.[key] ?? (key === 'status' ? 'Saved' : '')}>
                  {key !== 'status' && <option value="">Unspecified</option>}
                  {values.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                </Select>
              </div>
            ))}
          <div className="font-medium"><label htmlFor="application-resume-used">Resume used</label>
            <Select id="application-resume-used" name="resume" className="mt-1 rounded-md" defaultValue={initialResume}>
              <option value="">None selected</option>
              {missingResume && <option value={initialResume}>Keep current resume reference</option>}
              {options.map(option => <option key={option.key} value={option.key}>{option.title}</option>)}
            </Select>
          </div>
        </div>
        <label className="block font-medium">Notes
          <Textarea name="notes" rows={3} className="mt-1 rounded-md" defaultValue={app?.notes} />
        </label>
        <label className="block font-medium">Recruiter feedback
          <Textarea name="recruiterFeedback" rows={3} className="mt-1 rounded-md" defaultValue={app?.recruiterFeedback} />
        </label>
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="ghost" size="sm" className="rounded-md" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" className="rounded-md">{app ? 'Save changes' : 'Add application'}</Button>
        </div>
      </form>
    </Modal>
  )
}
