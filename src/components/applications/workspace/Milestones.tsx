import { useState, type FormEvent } from 'react'
import type { AssessmentEntry, TrackedApplication } from '../../../data/applications'
import type { InterviewRound, InterviewRoundType } from '../../../types'
import { useAppData } from '../../../store/AppDataContext'
import { ConfirmDialog } from '../../states/ConfirmDialog'
import { EmptyState } from '../../states/EmptyState'
import { useToast } from '../../states/Toast'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Input } from '../../ui/Input'
import { Modal } from '../../ui/Modal'
import { Select } from '../../ui/Select'
import { Textarea } from '../../ui/Textarea'
import { dateLabel } from '../applicationList'

const types: InterviewRoundType[] = ['Recruiter Screen', 'Technical Phone', 'Online Assessment', 'Coding', 'System Design', 'Behavioral', 'Hiring Manager', 'Final Loop']
const outcomes = ['pending', 'passed', 'mixed', 'rejected'] as const

export function localDateTime(value: string) {
  const time = new Date(value)
  return Number.isFinite(time.getTime()) ? new Date(time.getTime() - time.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''
}

export function assessmentEntries(app: TrackedApplication): AssessmentEntry[] {
  return app.assessments?.length ? app.assessments : app.assessmentDate ? [{
    id: 'original-assessment', name: 'Assessment', platform: '', date: app.assessmentDate, dueDate: '', result: '', notes: '',
  }] : []
}

type Milestone = InterviewRound | AssessmentEntry

export function Milestones({ app, interviews }: { app: TrackedApplication; interviews: boolean }) {
  const { updateApplication } = useAppData()
  const { showToast } = useToast()
  const [editor, setEditor] = useState<Milestone | 'new'>()
  const [deleting, setDeleting] = useState<Milestone>()
  const assessments = assessmentEntries(app)
  const entries: Milestone[] = interviews ? app.rounds : assessments
  const noun = interviews ? 'interview' : 'assessment'
  const edit = editor === 'new' ? undefined : editor
  const round = edit && 'scheduledAt' in edit ? edit : undefined
  const assessment = edit && 'dueDate' in edit ? edit : undefined

  function updateAssessment(items: AssessmentEntry[]) {
    updateApplication(app.id, { assessments: items, assessmentDate: items.map(item => item.date || item.dueDate).filter(Boolean).sort()[0] })
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const read = (key: string) => String(data.get(key) ?? '').trim()
    const name = read('name')
    if (!name) return
    const id = edit?.id ?? crypto.randomUUID()
    if (interviews) {
      const outcome = read('outcome') as InterviewRound['outcome']
      const next: InterviewRound = {
        ...round, id, applicationId: app.id, title: name,
        roundNumber: round?.roundNumber ?? Math.max(0, ...app.rounds.map(item => item.roundNumber)) + 1,
        type: read('type') as InterviewRoundType,
        scheduledAt: read('date') ? new Date(read('date')).toISOString() : '',
        durationMinutes: round?.durationMinutes ?? 0,
        interviewers: read('interviewer').split(',').map(item => item.trim()).filter(Boolean),
        outcome, status: round?.status === 'cancelled' ? 'cancelled' : outcome && outcome !== 'pending' ? 'completed' : 'scheduled',
        prepNotes: read('notes'),
      }
      updateApplication(app.id, { rounds: round ? app.rounds.map(item => item.id === id ? next : item) : [...app.rounds, next] })
    } else {
      const next = { id, name, platform: read('platform'), date: read('date'), dueDate: read('dueDate'), result: read('result'), notes: read('notes') }
      updateAssessment(assessment ? assessments.map(item => item.id === id ? next : item) : [...assessments, next])
    }
    setEditor(undefined)
    showToast('success', interviews ? 'Interview saved.' : 'Assessment saved.')
  }

  return <Card className="space-y-3 rounded-lg max-sm:p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-semibold">{interviews ? 'Interviews' : 'Assessments'}</h2>
      <Button size="sm" onClick={() => setEditor('new')}>Add {noun}</Button>
    </div>
    {!entries.length && <EmptyState title={'No ' + noun + 's added'} />}
    {entries.map(item => {
      const isRound = 'scheduledAt' in item
      return <article key={item.id} className="space-y-2 border-t border-border py-4 text-sm">
        <div className="flex flex-wrap justify-between gap-2">
          <h3 className="font-semibold">{isRound ? item.title : item.name}</h3>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setEditor(item)}>Edit</Button>
            <Button size="sm" variant="ghost" onClick={() => setDeleting(item)}>Delete</Button>
          </div>
        </div>
        <p className="text-ink-muted">{(isRound ? [item.type, item.scheduledAt && new Date(item.scheduledAt).toLocaleString(),
          item.interviewers?.join(', '), item.outcome || item.status] :
          [item.platform, item.date && dateLabel(item.date), item.dueDate && 'Due ' + dateLabel(item.dueDate), item.result]).filter(Boolean).join(' · ')}</p>
        <p className="whitespace-pre-wrap">{isRound ? item.prepNotes : item.notes}</p>
      </article>
    })}
    {editor && <Modal open title={(edit ? 'Edit ' : 'Add ') + noun} onClose={() => setEditor(undefined)}>
      <form className="grid gap-3 text-sm sm:grid-cols-2" onSubmit={save}>
        <label>Name<Input name="name" required defaultValue={round?.title ?? assessment?.name} /></label>
        {interviews ? <>
          <div><label htmlFor="round-type">Type</label><Select id="round-type" name="type" defaultValue={round?.type}>
            {types.map(type => <option key={type}>{type}</option>)}
          </Select></div>
          <label>Date and time<Input type="datetime-local" name="date" defaultValue={localDateTime(round?.scheduledAt ?? '')} /></label>
          <label>Interviewer<Input name="interviewer" defaultValue={round?.interviewers?.join(', ')} /></label>
          <div><label htmlFor="round-outcome">Outcome</label><Select id="round-outcome" name="outcome" defaultValue={round?.outcome ?? 'pending'}>
            {outcomes.map(outcome => <option key={outcome}>{outcome}</option>)}
          </Select></div>
        </> : <>
          <label>Platform<Input name="platform" defaultValue={assessment?.platform} /></label>
          <label>Date<Input type="date" name="date" defaultValue={assessment?.date} /></label>
          <label>Due date<Input type="date" name="dueDate" defaultValue={assessment?.dueDate} /></label>
          <label>Result<Input name="result" defaultValue={assessment?.result} /></label>
        </>}
        <label className="sm:col-span-2">Notes<Textarea name="notes" rows={4} defaultValue={round?.prepNotes ?? assessment?.notes} /></label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button size="sm" variant="ghost" type="button" onClick={() => setEditor(undefined)}>Cancel</Button>
          <Button size="sm" type="submit">Save {noun}</Button>
        </div>
      </form>
    </Modal>}
    {deleting && <ConfirmDialog open title={'Delete ' + noun + '?'} variant="danger" confirmLabel="Delete" onClose={() => setDeleting(undefined)}
      onConfirm={() => {
        if (interviews) updateApplication(app.id, { rounds: app.rounds.filter(item => item.id !== deleting.id) })
        else updateAssessment(assessments.filter(item => item.id !== deleting.id))
        showToast('success', interviews ? 'Interview deleted.' : 'Assessment deleted.')
      }} />}
  </Card>
}
