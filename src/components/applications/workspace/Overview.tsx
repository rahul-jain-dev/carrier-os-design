import { useId, useState } from 'react'
import type { TrackedApplication } from '../../../data/applications'
import { useAppData } from '../../../store/AppDataContext'
import { dateLabel, jobTypes, workModes } from '../applicationList'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Input } from '../../ui/Input'
import { Select } from '../../ui/Select'
import { localDateTime } from './Milestones'

const groups = {
  'Job details': [
    ['jobId', 'Job ID'], ['jobType', 'Job type'], ['source', 'Source'], ['jobUrl', 'Job URL'],
    ['location', 'Location'], ['workMode', 'Work mode'], ['salaryRange', 'Compensation'], ['eligibility', 'Eligibility'],
  ],
  'Key dates': [['deadline', 'Deadline'], ['appliedDate', 'Application date'], ['assessmentDate', 'Assessment date']],
  'Recruiter contact': [['contactName', 'Recruiter name'], ['contactEmail', 'Recruiter email']],
} as const

type Field = (typeof groups)[keyof typeof groups][number][0]
const isDate = (key: Field) => ['deadline', 'appliedDate', 'assessmentDate'].includes(key)
const safeLink = (value: string) => /^https?:\/\//i.test(value)
const editClass = 'rounded-md'

function Detail({ app, field, label, onSave }: {
  app: TrackedApplication
  field: Field
  label: string
  onSave: (value: string) => void
}) {
  const id = useId()
  const [editing, setEditing] = useState(false)
  const value = app[field] ?? ''
  const options = field === 'jobType' ? jobTypes : field === 'workMode' ? workModes : undefined
  const display = field === 'jobType' && app.jobType ? jobTypes[app.jobType]
    : field === 'workMode' && app.workMode ? workModes[app.workMode] : isDate(field) ? dateLabel(value) : value
  return <div className="min-w-0 space-y-1">
    {editing ? <form className="space-y-2" onSubmit={event => {
      event.preventDefault()
      onSave(String(new FormData(event.currentTarget).get('value') ?? '').trim())
      setEditing(false)
    }}>
      <label htmlFor={id} className="text-xs font-medium text-ink-muted">{label}</label>
      {options ? <Select id={id} name="value" defaultValue={value}>
        <option value="">Not added</option>
        {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </Select> : <Input id={id} name="value" autoFocus defaultValue={value}
        placeholder={isDate(field) ? 'YYYY-MM-DD' : undefined}
        type={field === 'jobUrl' ? 'url' : field === 'contactEmail' ? 'email' : 'text'} />}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" type="submit" className={editClass}>Save</Button>
        <Button size="sm" type="button" variant="ghost" className={editClass} onClick={() => setEditing(false)}>Cancel</Button>
      </div>
    </form> : <>
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <div className="flex flex-wrap items-center gap-2">
        {value ? field === 'jobUrl' && safeLink(value) ? <a href={value} target="_blank" rel="noreferrer" className="text-primary underline">{display}</a> : <span>{display}</span>
          : <span className="text-ink-muted">Not added</span>}
        <Button size="sm" variant="ghost" className={editClass} aria-label={(value ? 'Edit ' : 'Add ') + label}
          onClick={() => setEditing(true)}>{value ? 'Edit' : 'Add'}</Button>
      </div>
    </>}
  </div>
}

function ScheduleDate({ title, date, onSave, timed = false }: {
  title: string; date: string; onSave: (date: string) => void; timed?: boolean
}) {
  const [editing, setEditing] = useState(false)
  if (!editing) return <div className="flex flex-wrap items-center gap-2">
    <span>{title} · {date ? timed ? new Date(date).toLocaleString() : dateLabel(date) : 'Not added'}</span>
    <Button size="sm" variant="ghost" className={editClass} aria-label={(date ? 'Edit date for ' : 'Add date for ') + title}
      onClick={() => setEditing(true)}>{date ? 'Edit' : 'Add'}</Button>
  </div>
  return <form className="space-y-2" onSubmit={event => {
    event.preventDefault()
    const next = String(new FormData(event.currentTarget).get('date') ?? '')
    onSave(next && timed ? new Date(next).toISOString() : next)
    setEditing(false)
  }}>
    <label>{timed ? 'Date and time for ' : 'Date for '}{title}
      <Input name="date" type={timed ? 'datetime-local' : 'date'} defaultValue={timed ? localDateTime(date) : date} />
    </label>
    <div className="flex gap-2">
      <Button size="sm" type="submit" className={editClass}>Save</Button>
      <Button size="sm" type="button" variant="ghost" className={editClass} onClick={() => setEditing(false)}>Cancel</Button>
    </div>
  </form>
}

export function Overview({ app, goTo }: { app: TrackedApplication; goTo: (tab: string) => void }) {
  const { updateApplication } = useAppData()
  return <div className="space-y-4">
    {Object.entries(groups).map(([title, fields]) => <Card key={title} className="space-y-4 rounded-lg max-sm:p-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="grid gap-4 text-sm sm:grid-cols-2">
        {fields.filter(([field]) => field !== 'assessmentDate' || !app.assessments?.length).map(([field, label]) => <Detail key={field} app={app} field={field} label={label} onSave={value => {
          const stored = ['source', 'location', 'workMode'].includes(field) ? value : value || undefined
          updateApplication(app.id, { [field]: stored })
        }} />)}
        {title === 'Key dates' && <div className="space-y-2">
          <p className="text-xs font-medium text-ink-muted">Interview dates</p>
          {app.rounds.length ? <ul className="space-y-1">{app.rounds.map(round =>
            <li key={round.id}><ScheduleDate timed title={round.title} date={round.scheduledAt}
              onSave={scheduledAt => updateApplication(app.id, {
                rounds: app.rounds.map(item => item.id === round.id ? { ...item, scheduledAt } : item),
              })} /></li>)}</ul>
            : <p className="text-ink-muted">Not added</p>}
          <Button size="sm" variant="ghost" className={editClass} onClick={() => goTo('Interviews')}>
            {app.rounds.length ? 'Edit interviews' : 'Add interview'}
          </Button>
        </div>}
        {title === 'Key dates' && !!app.assessments?.length && <div className="space-y-2">
          <p className="text-xs font-medium text-ink-muted">Assessment schedule</p>
          <ul className="space-y-2">{app.assessments.map(item => <li key={item.id}>
            {(['date', 'dueDate'] as const).map(key => <ScheduleDate key={key} title={item.name + (key === 'dueDate' ? ' due' : '')}
              date={item[key]} onSave={date => {
                const assessments = app.assessments?.map(other => other.id === item.id ? { ...other, [key]: date } : other) ?? []
                updateApplication(app.id, { assessments, assessmentDate: assessments.map(other => other.date || other.dueDate).filter(Boolean).sort()[0] })
              }} />)}
          </li>)}</ul>
          <Button size="sm" variant="ghost" className={editClass} onClick={() => goTo('Assessments')}>Edit assessments</Button>
        </div>}
      </div>
    </Card>)}
  </div>
}
