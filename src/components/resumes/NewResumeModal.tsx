import { useId, useState, type FormEvent } from 'react'
import { useAppData } from '../../store/AppDataContext'
import { EmptyState } from '../states/EmptyState'
import { useToast } from '../states/Toast'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { activeTemplates, createResume, defaultTemplateId, getActiveVersion, getTemplate, type ResumeSource } from './resumeModel'

const options = [
  { kind: 'master', label: 'From master profile', detail: 'Copy your current career profile into a new resume.' },
  { kind: 'upload', label: 'From uploaded resume', detail: 'Create an editable copy of text from an original file.' },
  { kind: 'template', label: 'From template', detail: 'Choose the layout for a new resume.' },
  { kind: 'duplicate', label: 'Duplicate existing', detail: 'Copy the active version of one of your resumes.' },
  { kind: 'blank', label: 'Blank', detail: 'Start with empty content.' },
] as const

export interface NewResumeOptions {
  kind?: ResumeSource['kind']
  sourceId?: string
  templateId?: string
}

export function NewResumeModal({ initial, onClose, onCreated }: {
  initial: NewResumeOptions
  onClose: () => void
  onCreated: () => void
}) {
  const id = useId()
  const { profile, skills, resumes, uploads, updateResumes } = useAppData()
  const { showToast } = useToast()
  const [kind, setKind] = useState(initial.kind)
  const [sourceId, setSourceId] = useState(initial.sourceId ?? '')
  const [name, setName] = useState('')
  const [chosenTemplate, setChosenTemplate] = useState(initial.templateId ?? '')
  const [uploadText, setUploadText] = useState('')
  const duplicate = kind === 'duplicate' ? resumes.find((resume) => resume.id === sourceId) : undefined
  const activeVersion = duplicate && getActiveVersion(duplicate)
  const upload = kind === 'upload' ? uploads.find(({ id }) => id === sourceId) : undefined
  const sourceTemplate = activeVersion && getTemplate(activeVersion.templateId)
  const templateId = chosenTemplate || (sourceTemplate?.status === 'active' ? sourceTemplate.id : defaultTemplateId)
  const selected = options.find((option) => option.kind === kind)
  const editableText = upload?.originalText?.trim() ? upload.originalText : uploadText

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = name.trim()
    if (!title || !kind || getTemplate(templateId)?.status !== 'active') return

    let source: ResumeSource = { kind: 'blank' }
    if (kind === 'master') source = { kind, profile, skills }
    if (kind === 'template') source = { kind }
    if (kind === 'duplicate') {
      if (!activeVersion) return
      source = { kind, version: activeVersion }
    }
    if (kind === 'upload') {
      if (!upload || !editableText.trim()) return
      source = { kind, text: editableText }
    }

    const resume = createResume(title, templateId, source)
    updateResumes((current) => [resume, ...current])
    showToast('success', `“${title}” created.`)
    onCreated()
  }

  function changeSource(value: string) {
    setSourceId(value)
    setUploadText('')
    setChosenTemplate('')
  }

  const sourceOptions = kind === 'upload'
    ? uploads.map((file) => ({ id: file.id, label: file.fileName }))
    : resumes.filter(getActiveVersion).map((resume) => ({ id: resume.id, label: resume.title }))
  const requiresSource = kind === 'duplicate' || kind === 'upload'
  const cannotCreate = !name.trim() || (kind === 'duplicate' && !activeVersion)
    || (kind === 'upload' && (!upload || !editableText.trim()))

  return (
    <Modal open title="New resume" onClose={onClose}>
      {!selected ? (
        <div className="space-y-2">
          {options.map((option) => (
            <button type="button" key={option.kind}
              className="w-full border border-border p-4 text-left hover:border-primary hover:bg-subtle"
              onClick={() => { setKind(option.kind); changeSource('') }}>
              <span className="block text-sm font-semibold">{option.label}</span>
              <span className="mt-1 block text-sm text-ink-secondary">{option.detail}</span>
            </button>
          ))}
        </div>
      ) : requiresSource && !sourceOptions.length ? (
        <EmptyState title={kind === 'upload' ? 'No uploaded resumes' : 'No resumes to duplicate'}
          description={kind === 'upload' ? 'Add an original file in Uploaded, or choose another way to start.' : undefined}
          action={<Button variant="ghost" onClick={() => setKind(undefined)}>Choose another option</Button>} />
      ) : (
        <form className="space-y-4" onSubmit={create}>
          <div>
            <h3 className="text-sm font-semibold">{selected.label}</h3>
            <p className="mt-1 text-sm text-ink-secondary">{selected.detail}</p>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor={`${id}-name`}>Resume name</label>
            <Input id={`${id}-name`} value={name} required placeholder={duplicate ? `${duplicate.title} copy` : undefined}
              onChange={(event) => setName(event.target.value)} />
          </div>
          {requiresSource && (
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor={`${id}-source`}>Source resume</label>
              <Select id={`${id}-source`} required value={sourceId} onChange={(event) => changeSource(event.target.value)}>
                <option value="">Choose a resume</option>
                {sourceOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
              </Select>
            </div>
          )}
          {upload && !upload.originalText?.trim() && (
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor={`${id}-content`}>Resume text</label>
              <Textarea id={`${id}-content`} required rows={6} value={uploadText}
                placeholder="Paste the text from the original file"
                onChange={(event) => setUploadText(event.target.value)} />
            </div>
          )}
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor={`${id}-template`}>Template</label>
            <Select id={`${id}-template`} value={templateId} onChange={(event) => setChosenTemplate(event.target.value)}>
              {activeTemplates.map(({ id, name, version }) => <option key={id} value={id}>{name} · v{version}</option>)}
            </Select>
            {sourceTemplate?.status === 'retired' && (
              <p className="mt-1 text-sm text-ink-muted">The source uses a retired template. Choose an active template for this copy.</p>
            )}
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <Button type="button" variant="ghost" onClick={() => setKind(undefined)}>Back</Button>
            <Button type="submit" disabled={cannotCreate}>Create resume</Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
