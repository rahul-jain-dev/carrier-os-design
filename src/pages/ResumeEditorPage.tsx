import { useId, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ResumeDocument } from '../components/resumes/ResumeDocument'
import { activeTemplates, appendVersion, getActiveVersion, getTemplate } from '../components/resumes/resumeModel'
import { ConfirmDialog } from '../components/states/ConfirmDialog'
import { EmptyState } from '../components/states/EmptyState'
import { useToast } from '../components/states/Toast'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { Textarea } from '../components/ui/Textarea'
import { useUnsavedChanges } from '../hooks/useUnsavedChanges'
import { useAppData } from '../store/AppDataContext'
import type { Resume, ResumeVersion } from '../types'

function ResumeEditor({ resume, version }: { resume: Resume; version: ResumeVersion }) {
  const fields = useId()
  const navigate = useNavigate()
  const { updateResumes } = useAppData()
  const { showToast } = useToast()
  const [content, setContent] = useState(version.content)
  const [templateId, setTemplateId] = useState(version.templateId)
  const dirty = content !== version.content || templateId !== version.templateId
  const { showPrompt, setShowPrompt } = useUnsavedChanges(dirty)
  const initialTemplate = getTemplate(version.templateId)
  const template = getTemplate(templateId)

  function save() {
    if (!dirty) return
    const change = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), content, templateId }
    updateResumes((current) => current.map((item) => item.id === resume.id
      ? appendVersion(item, version, change, 'Edited resume') : item))
    showToast('success', 'Saved as a new active version.')
  }

  function back() {
    if (dirty) setShowPrompt(true)
    else navigate('/app/resumes')
  }

  return (
    <div className="mx-auto max-w-[1280px] space-y-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-semibold tracking-tight">{resume.title}</h1>
          <p className="mt-1 font-mono text-xs text-ink-muted">{version.label}</p>
        </div>
        <Button variant="ghost" onClick={back}>Back to resumes</Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); save() }}>
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor={`${fields}-template`}>Template</label>
              <Select id={`${fields}-template`} value={templateId} onChange={(event) => setTemplateId(event.target.value)}>
                {initialTemplate?.status === 'retired' && (
                  <option value={initialTemplate.id}>{initialTemplate.name} · v{initialTemplate.version} (Retired)</option>
                )}
                {!initialTemplate && <option value={version.templateId}>Original template</option>}
                {activeTemplates.map((item) => <option key={item.id} value={item.id}>{item.name} · v{item.version}</option>)}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor={`${fields}-text`}>Resume content</label>
              <p id={`${fields}-tip`} className="mb-2 text-sm text-ink-muted">Start a section heading with ##. Start a bullet with a hyphen.</p>
              <Textarea id={`${fields}-text`} aria-describedby={`${fields}-tip`} rows={18} value={content}
                onChange={(event) => setContent(event.target.value)} />
            </div>
            <Button type="submit" disabled={!dirty}>Save as new version</Button>
          </form>
        </Card>
        <section className="min-w-0 space-y-2">
          <h2 className="text-sm font-semibold">Preview</h2>
          <ResumeDocument title={resume.title} content={content} template={template} />
        </section>
      </div>
      {showPrompt && (
        <ConfirmDialog open title="Discard unsaved changes?" confirmLabel="Discard changes" cancelLabel="Keep editing"
          variant="danger" onClose={() => setShowPrompt(false)} onConfirm={() => navigate('/app/resumes')} />
      )}
    </div>
  )
}

export function ResumeEditorPage() {
  const { id } = useParams<{ id: string }>()
  const { resumes } = useAppData()
  const resume = resumes.find((item) => item.id === id)
  const version = resume && getActiveVersion(resume)

  if (!resume || !version) return (
    <EmptyState title="Resume unavailable" action={<Link to="/app/resumes" className="text-sm font-medium text-primary underline">Back to resumes</Link>} />
  )
  return <ResumeEditor key={version.id} resume={resume} version={version} />
}
