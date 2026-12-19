import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppData } from '../../store/AppDataContext'
import { EmptyState } from '../states/EmptyState'
import { useToast } from '../states/Toast'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { SectionHeader } from '../ui/SectionHeader'
import { Textarea } from '../ui/Textarea'
import type { Analysis } from './extraction'
import type { ResumeChoice } from './resumeFinder'
import { ResumePreview } from './ResumePreview'
import { revisedDraft, saveRevision, suggestChanges, supportedEdit, type Suggestion } from './tailoring'

type Editable = Extract<ResumeChoice, { kind: 'editable' }>

function ChangeRow({ source, item, onChange }: {
  source: Suggestion
  item: Suggestion
  onChange: (change: Suggestion) => void
}) {
  const [editing, setEditing] = useState(false)
  const valid = supportedEdit(source, item.proposed)
  const update = (status: Suggestion['status']) => {
    onChange({ ...item, status })
    setEditing(false)
  }

  return (
    <article className="space-y-4 border-t border-border py-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-heading text-base font-semibold">{item.section}</h4>
        <Badge variant={item.status === 'Accepted' ? 'primary' : 'default'}>{item.status}</Badge>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg bg-subtle p-3">
          <p className="mb-2 font-mono text-xs text-ink-secondary">Original</p>
          <p className="whitespace-pre-line leading-relaxed">{item.original || 'No existing entry'}</p>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="mb-2 font-mono text-xs text-primary">Proposed</p>
          {editing ? (
            <>
              <Textarea aria-label={'Proposed ' + item.section} rows={Math.max(4, item.proposed.split('\n').length * 2)}
                value={item.proposed} onChange={event => onChange({ ...item, proposed: event.target.value, status: 'Pending' })} />
              <p className="mt-1 text-xs leading-5 text-ink-muted">{item.skills
                ? 'Reorder or remove skills from the proposal. Keep the original skill names.'
                : 'Keep the heading and use complete lines from the proposal. Reorder or remove lines as needed.'}</p>
            </>
          ) : <p className="whitespace-pre-line leading-relaxed">{item.proposed || 'No change proposed'}</p>}
        </div>
      </div>
      <p className="leading-6 text-ink-secondary">{item.reason}</p>
      {valid ? <p className="text-ink-secondary"><span className="font-medium text-ink">My Career</span> · {item.evidence.join(' · ')}</p>
        : <p role="status" className="font-medium text-ink">{item.proposed.trim() === item.original.trim() && item.original
          ? 'No changes to approve' : 'No supporting evidence found'}</p>}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" className="rounded-md" disabled={!valid || item.status === 'Accepted'} onClick={() => update('Accepted')}>Accept</Button>
        <Button size="sm" className="rounded-md" variant="ghost" disabled={item.status === 'Rejected'} onClick={() => update('Rejected')}>Reject</Button>
        <Button size="sm" className="rounded-md" variant="ghost" onClick={() => setEditing(!editing)}>{editing ? 'Done editing' : 'Edit'}</Button>
        {item.proposed !== source.proposed && (
          <Button size="sm" className="rounded-md" variant="ghost" onClick={() => onChange(source)}>Reset proposal</Button>
        )}
      </div>
    </article>
  )
}

export function TailoringReview({ choice, analysis, onSaved, onCancel }: {
  choice: Editable
  analysis: Analysis
  onSaved: (id: string) => void
  onCancel: () => void
}) {
  const { profile, skills, updateResumes } = useAppData()
  const { showToast } = useToast()
  const [sources] = useState(() => suggestChanges(analysis, choice.draft, profile, skills))
  const [items, setItems] = useState(sources)
  const [modal, setModal] = useState<'preview' | 'version' | 'copy'>()
  const [title, setTitle] = useState(choice.title + ' · ' + (analysis.company || analysis.jobTitle || 'Tailored'))
  const accepted = items.filter((item, i) => item.status === 'Accepted' && supportedEdit(sources[i], item.proposed))
  const draft = revisedDraft(choice.draft, accepted)
  const copy = modal === 'copy'

  function save() {
    if (!accepted.length || (copy && !title.trim())) return
    const saved = saveRevision(choice, draft, accepted, analysis, copy ? title.trim() : undefined)
    updateResumes(current => copy ? [...current, saved] : current.map(item => item.id === saved.id ? saved : item))
    onSaved(saved.id)
    showToast('success', copy ? 'New resume saved and selected.' : 'New version saved and selected. The original is in version history.')
  }

  return (
    <div className="mt-6">
      <SectionHeader title="AI Resume Tailoring" subtitle={'Review suggestions for ' + choice.title + '. Only accepted changes appear in the revised resume.'} />
      {!items.length && <EmptyState title="No supported changes found" description="Use your current resume or make changes in the editor." />}
      {items.map((item, index) => <ChangeRow key={index} item={item} source={sources[index]}
        onChange={change => setItems(current => current.map((old, i) => i === index ? change : old))} />)}
      <div className="space-y-4 border-t border-border pt-5">
        <p role="status" className="font-mono text-xs text-ink-secondary">{accepted.length} accepted</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="ghost" className="rounded-md" disabled={!accepted.length}
            onClick={() => setModal('preview')}>Preview revised resume</Button>
          <Button size="sm" className="rounded-md" disabled={!accepted.length}
            onClick={() => setModal('version')}>Save as new version</Button>
          <Button size="sm" variant="ghost" className="rounded-md" disabled={!accepted.length}
            onClick={() => setModal('copy')}>Save as new resume</Button>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button size="sm" variant="ghost" className="rounded-md" onClick={onCancel}>Cancel tailoring</Button>
          <Link to={'/app/resumes/' + choice.id} className="text-sm text-primary underline underline-offset-4">Edit the resume yourself</Link>
        </div>
      </div>
      {modal === 'preview' && <ResumePreview choice={choice} revised={draft} onClose={() => setModal(undefined)} />}
      {(modal === 'version' || modal === 'copy') && (
        <Modal open title={copy ? 'Save as new resume' : 'Save as new version'} onClose={() => setModal(undefined)}>
          <div className="space-y-4 text-sm">
            <p>{copy ? 'Create a separate resume with these changes.' : 'These changes will create a new active version. The original remains in version history.'}</p>
            <ul className="list-disc space-y-1 pl-4">
              {accepted.map(item => <li key={item.section}>{item.section} · {item.evidence.join(', ')}</li>)}
            </ul>
            {copy && <div>
              <label className="mb-2 block" htmlFor="copy-title">Resume name</label>
              <Input id="copy-title" value={title} onChange={event => setTitle(event.target.value)} />
            </div>}
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setModal(undefined)}>Cancel</Button>
              <Button size="sm" disabled={copy && !title.trim()} onClick={save}>Approve and save</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
