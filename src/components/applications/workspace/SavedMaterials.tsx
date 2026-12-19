import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { SavedApplicationAnalysis, TrackedApplication } from '../../../data/applications'
import { useAppData } from '../../../store/AppDataContext'
import { CompatibilityPanel } from '../../analysis/CompatibilityPanel'
import { ExtractionPanel } from '../../analysis/ExtractionPanel'
import { ResumePreview } from '../../analysis/ResumePreview'
import { loadDraft } from '../../resumes/editor/draft'
import { ResumeRenderer } from '../../resumes/render/ResumeRenderer'
import { sectionsFromText } from '../../resumes/render/sections'
import { defaultTemplateId, downloadBlob } from '../../resumes/resumeModel'
import { EmptyState } from '../../states/EmptyState'
import { ErrorBanner } from '../../states/ErrorBanner'
import { useToast } from '../../states/Toast'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { SectionHeader } from '../../ui/SectionHeader'
import { Select } from '../../ui/Select'
import { Textarea } from '../../ui/Textarea'

export function JobDescription({ app }: { app: TrackedApplication }) {
  const { updateApplication } = useAppData()
  const { showToast } = useToast()
  const [editing, setEditing] = useState(false)
  const text = app.rawDescription ?? app.analysis?.rawDescription ?? ''
  return <Card className="rounded-lg">
    <SectionHeader title="Job Description" className="flex-wrap gap-3" action={!editing &&
      <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>{text ? 'Edit job description' : 'Add job description'}</Button>} />
    {editing ? <form className="space-y-3" onSubmit={event => {
      event.preventDefault()
      updateApplication(app.id, { rawDescription: String(new FormData(event.currentTarget).get('description')) })
      setEditing(false)
      showToast('success', 'Job description saved.')
    }}>
      <Textarea name="description" aria-label="Job description" autoFocus rows={12} defaultValue={text} />
      <div className="flex gap-2">
        <Button type="submit" size="sm">Save description</Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
      </div>
    </form> : text ? <p className="whitespace-pre-wrap text-sm leading-7">{text}</p> : <EmptyState title="No job description added" />}
  </Card>
}

const dateAndTime = (date: string) => new Date(date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export function SavedAnalysis({ app }: { app: TrackedApplication }) {
  const { resumes } = useAppData()
  const [selection, setSelection] = useState(0)
  const history = [app.analysis, ...app.analysisHistory ?? []].filter((item): item is SavedApplicationAnalysis => !!item)
    .filter((item, index, all) => all.findIndex(other => other.id === item.id && other.analyzedAt === item.analyzedAt) === index)
    .sort((a, b) => Date.parse(b.analyzedAt) - Date.parse(a.analyzedAt))
  const report = history[selection] ?? history[0]
  if (!report) return <Card className="rounded-lg"><EmptyState title="No saved analysis"
    action={<Link className="text-primary underline" to="/app/analysis">Open Job Analysis</Link>} /></Card>
  return <div className="space-y-4">
    {history.length > 1 ? <label className="block text-sm font-medium">
      Analysis history
      <Select aria-label="Analysis history" value={selection} onChange={event => setSelection(Number(event.target.value))}>
        {history.map((item, index) => <option key={index} value={index}>{dateAndTime(item.analyzedAt)}</option>)}
      </Select>
    </label> : <p className="text-sm text-ink-muted">Analyzed {dateAndTime(report.analyzedAt)}</p>}
    <ExtractionPanel fields={report.extraction} />
    <CompatibilityPanel findings={report.findings} resumeCount={resumes.length} />
  </div>
}

export function SubmittedResume({ app }: { app: TrackedApplication }) {
  const { resumes, uploads } = useAppData()
  const [preview, setPreview] = useState(false)
  const file = uploads.find(item => item.id === app.uploadedResumeId)
  const resume = resumes.find(item => item.id === app.resumeId)
  const version = resume?.versions.find(item => item.id === app.resumeVersionId)
  const draft = version && loadDraft(version)
  const uploadText = file?.originalText ?? file?.extractedTextPreview
  const uploadDraft = uploadText ? {
    sections: sectionsFromText(uploadText), templateId: defaultTemplateId,
    style: { fontFamily: 'var(--font-sans)', fontSize: 10.5, accentColor: 'navy', margins: 16, spacing: 9, pageSize: 'A4', pageMode: 'multi' } as const,
  } : undefined

  return <Card className="space-y-4 rounded-lg max-sm:p-4">
    <h2 className="text-xl font-semibold">Submitted resume</h2>
    {file ? <>
      <p className="text-sm">{file.fileName} · Uploaded original</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setPreview(true)}>Open original</Button>
        <Button variant="ghost" size="sm" onClick={() => downloadBlob(file.original, file.fileName)}>Download original</Button>
      </div>
      {uploadDraft && <ResumeRenderer content={uploadDraft.sections} templateId={uploadDraft.templateId} style={uploadDraft.style} />}
      {preview && <ResumePreview choice={{ kind: 'upload', file, draft: uploadDraft, id: file.id, title: file.fileName,
        label: 'Uploaded original', note: '' }} onClose={() => setPreview(false)} />}
    </> : resume && version && draft ? <>
      <p className="text-sm">{resume.title} · {version.label}</p>
      <div className="flex flex-wrap items-center gap-4">
        <Button size="sm" variant="ghost" onClick={() => setPreview(true)}>Open submitted version</Button>
        <Link to={'/app/resumes/' + resume.id} className="text-sm text-primary underline">Open resume editor</Link>
      </div>
      <ResumeRenderer content={draft.sections} templateId={draft.templateId} style={draft.style} />
      {preview && <ResumePreview choice={{ kind: 'editable', resume, version, draft, id: resume.id, title: resume.title,
        label: version.label, note: '' }} onClose={() => setPreview(false)} />}
    </> : app.resumeId || app.uploadedResumeId ? <ErrorBanner message="The submitted resume or its exact version is unavailable." />
      : <EmptyState title="No resume recorded" />}
  </Card>
}
