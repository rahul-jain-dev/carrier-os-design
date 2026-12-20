import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Eye, FileText } from 'lucide-react'
import type { Analysis } from '../../../lib/analysis/extract'
import { findResumes, type ResumeChoice } from '../../../lib/analysis/resumeFinder'
import { revisedDraft, saveRevision } from '../../../lib/analysis/suggestions'
import { useAppData } from '../../../store/AppDataContext'
import type { Resume } from '../../../types'
import { ResumePreview } from '../../applications/workspace/ResumePreview'
import { visibleText } from '../../resumes/editor/draft'
import { createResume } from '../../resumes/resumeModel'
import { EmptyState } from '../../states/EmptyState'
import { useToast } from '../../states/Toast'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Modal } from '../../ui/Modal'
import { Textarea } from '../../ui/Textarea'
import { ChangeReview } from './ChangeReview'
import { Keywords } from './Keywords'
import { canAccept, reviewChanges, type ReviewedChange } from './journey'

export function ResumeMatch({ job }: { job: Analysis }) {
  const { profile, skills, resumes, uploads, jobJourney, updateJourney, updateResumes } = useAppData()
  const { chosenResumeId, sourceVersions, suggestions, uploadText } = jobJourney
  const { showToast } = useToast()
  const [modal, setModal] = useState<'preview' | 'picker'>()
  const choices = useMemo(() => {
    // Returning from Review must compare against the pre-tailoring versions.
    const sources = resumes.map(resume => {
      const versionId = sourceVersions[resume.id]
      return versionId ? { ...resume, activeVersionId: versionId } : resume
    })
    const readable = uploads.map(file => uploadText[file.id]?.trim()
      ? { ...file, originalText: uploadText[file.id] } : file)
    return findResumes(job, sources, readable)
  }, [job, resumes, uploads, sourceVersions, uploadText])
  const choice = choices.find(item => item.id === chosenResumeId) ?? choices[0]
  const changes = useMemo(() => choice ? reviewChanges(job, choice, profile, skills, suggestions[choice.id]) : [],
    [choice, job, profile, skills, suggestions])
  const accepted = changes.filter(item => item.status === 'Accepted' && canAccept(item))
  const revised = choice?.draft && revisedDraft(choice.draft, accepted)

  function choose(item: ResumeChoice) {
    setModal(undefined)
    if (item.id === choice.id) return
    updateJourney({
      chosenResumeId: item.id, draftResumeId: undefined, draftVersionId: undefined, downloaded: false,
      sourceVersions: item.kind === 'editable' ? { ...sourceVersions, [item.id]: item.version.id } : sourceVersions,
      suggestions: { ...suggestions, [item.id]: reviewChanges(job, item, profile, skills, suggestions[item.id]) },
    })
  }

  function record(index: number, change: ReviewedChange) {
    updateJourney({
      suggestions: { ...suggestions, [choice.id]: changes.map((item, i) => i === index ? change : item) },
      draftResumeId: undefined, draftVersionId: undefined, downloaded: false,
    })
  }

  function tailor() {
    if (!accepted.length || !choice.draft || !revised) return
    const existing = resumes.find(item => item.id === jobJourney.draftResumeId)
    if (existing?.versions.some(item => item.id === jobJourney.draftVersionId && item.content === visibleText(revised.sections))) {
      updateJourney({ step: 'Review resume' })
      return
    }
    const title = choice.title + ' · ' + (job.company || job.jobTitle || 'Tailored')
    let saved: Resume
    if (choice.kind === 'upload') {
      // Adapt the upload in memory. Only the approved editable copy enters the library.
      const base = createResume(title, choice.draft.templateId, { kind: 'upload', text: visibleText(choice.draft.sections) })
      saved = saveRevision({ kind: 'editable', resume: base, version: base.versions[0], draft: choice.draft },
        revised, accepted, job, title)
      updateResumes(current => [...current, saved])
    } else {
      saved = saveRevision(choice, revised, accepted, job)
      updateResumes(current => current.map(item => item.id === saved.id ? saved : item))
    }
    updateJourney({ step: 'Review resume', chosenResumeId: choice.id, draftResumeId: saved.id,
      draftVersionId: saved.activeVersionId, downloaded: false })
    showToast('success', choice.kind === 'upload' ? 'Your editable copy is ready.' : 'Your new draft version is ready.')
  }

  if (!choice) return <Card className="rounded-xl">
    <h2 className="text-xl font-semibold">Best resume for this job</h2>
    <EmptyState title="Add a resume to continue" action={<Link className="text-primary underline" to="/app/resumes">Open Resumes</Link>} />
  </Card>

  return <Card className="space-y-5 rounded-xl max-sm:p-4">
    <h2 className="text-xl font-semibold">Best resume for this job</h2>
    <div className="flex flex-wrap items-start gap-3">
      <FileText size={20} className="mt-1 text-primary" aria-hidden="true" />
      <div className="min-w-0 flex-1 basis-56 space-y-1">
        <p className="font-semibold">{choice.title}</p>
        <p className="font-mono text-xs text-ink-muted">{choice === choices[0] ? 'Recommended' : 'Your choice'} · {choice.label}</p>
        <p className="text-sm leading-6 text-ink-secondary">{choice.note.split(/(?<=\.)\s+/)[0]}</p>
        <button type="button" className="text-sm text-primary underline underline-offset-4" onClick={() => setModal('picker')}>
          Choose a different resume
        </button>
      </div>
      <Button size="sm" variant="ghost" className="gap-2 rounded-md" onClick={() => setModal('preview')}>
        <Eye size={15} aria-hidden="true" /> Preview
      </Button>
    </div>
    {choice.kind === 'upload' && !uploads.find(file => file.id === choice.id)?.originalText && (
      <div className="space-y-2 text-sm">
        <label htmlFor="upload-text" className="font-medium">Paste your resume text to tailor an editable copy</label>
        <Textarea id="upload-text" rows={5} value={uploadText[choice.id] ?? ''} onChange={event => updateJourney({
          uploadText: { ...uploadText, [choice.id]: event.target.value },
          suggestions: { ...suggestions, [choice.id]: [] }, draftResumeId: undefined, draftVersionId: undefined,
        })} />
      </div>
    )}
    <Keywords job={job} draft={revised} changes={changes} />
    <ChangeReview changes={changes} onChange={record} />
    <div className="space-y-3 border-t border-border pt-4">
      <p id="decision-hint" className="text-sm text-ink-secondary" role="status">
        {!choice.draft ? 'Choose a resume with readable text to tailor it, or use the uploaded original as-is.'
          : !accepted.length ? 'Accept at least one change to tailor your resume.'
          : choice.kind === 'upload' ? 'Your accepted changes will go into a new editable copy.'
          : 'Your accepted changes will go into a new draft version.'}
      </p>
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button variant="ghost" className="rounded-md" onClick={() => updateJourney({
          step: 'Download', chosenResumeId: choice.id, draftResumeId: undefined,
          draftVersionId: undefined, downloaded: false,
        })}>No, use this resume as-is</Button>
        <Button disabled={!accepted.length} aria-describedby="decision-hint" className="gap-2 rounded-md" onClick={tailor}>
          Yes, tailor my resume <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </div>
    {modal === 'preview' && <ResumePreview choice={choice} onClose={() => setModal(undefined)} />}
    {modal === 'picker' && <Modal open title="Choose a different resume" onClose={() => setModal(undefined)}>
      <ul className="divide-y divide-border">
        {choices.map(item => <li key={item.id}>
          <button type="button" className="flex w-full items-center justify-between gap-2 rounded-md p-3 text-left text-sm hover:bg-subtle"
            aria-pressed={item.id === choice.id} onClick={() => choose(item)}>
            {item.title}{choice.id === item.id && <Check size={16} aria-hidden="true" />}
          </button>
        </li>)}
      </ul>
    </Modal>}
  </Card>
}
