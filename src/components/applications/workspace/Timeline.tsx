import { useState } from 'react'
import type { TrackedApplication } from '../../../data/applications'
import type { ApplicationStatus } from '../../../types'
import { useAppData } from '../../../store/AppDataContext'
import { ConfirmDialog } from '../../states/ConfirmDialog'
import { EmptyState } from '../../states/EmptyState'
import { useToast } from '../../states/Toast'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Input } from '../../ui/Input'
import { Modal } from '../../ui/Modal'
import { Select } from '../../ui/Select'
import { StatusBadge } from '../../ui/StatusBadge'
import { Textarea } from '../../ui/Textarea'
import { dateLabel, dateTime, localDate, statuses } from '../applicationList'
import { assessmentEntries, localDateTime } from './Milestones'

export function Timeline({ app }: { app: TrackedApplication }) {
  const { correctApplicationHistory } = useAppData()
  const { showToast } = useToast()
  const [editing, setEditing] = useState<number>()
  const [deleting, setDeleting] = useState<number>()
  const entry = editing === undefined ? undefined : app.statusHistory[editing]
  const originalDate = entry ? entry.date.includes('T') ? localDateTime(entry.date) : entry.date + 'T00:00' : ''
  const events = app.statusHistory.map((record, index) => ({ ...record, index }))
    .reverse().sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  const today = dateTime(localDate())
  const dates = [
    { date: app.deadline, title: 'Application deadline' },
    ...assessmentEntries(app).flatMap(item => [
      { date: item.date, title: item.name }, { date: item.dueDate, title: item.name + ' due' },
    ]),
    ...app.rounds.filter(round => round.status === 'scheduled' || round.status === 'rescheduled')
      .map(round => ({ date: round.scheduledAt, title: round.title })),
  ].filter(item => dateTime(item.date) >= today).sort((a, b) => dateTime(a.date) - dateTime(b.date))

  return <div className="space-y-4">
    <Card className="space-y-3 rounded-lg">
      <h2 className="text-lg font-semibold">Upcoming dates</h2>
      {dates.length ? <ul className="divide-y divide-border">{dates.map((item, index) =>
        <li key={index} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
          <span>{item.title}</span><span className="font-mono text-xs text-ink-muted">{item.date?.includes('T')
            ? new Date(item.date).toLocaleString() : dateLabel(item.date)}</span>
        </li>)}</ul> : <EmptyState title="No upcoming dates" />}
    </Card>
    <Card className="space-y-3 rounded-lg">
      <h2 className="text-lg font-semibold">Status history</h2>
      {!events.length && <EmptyState title="No status changes recorded" />}
      <ol className="divide-y divide-border">
        {events.map(event => <li key={event.index} className="space-y-2 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={event.status.toLowerCase() as Lowercase<ApplicationStatus>} />
            <time dateTime={event.date} className="font-mono text-xs text-ink-muted">
              {event.date.includes('T') ? new Date(event.date).toLocaleString() : dateLabel(event.date)}
            </time>
            <div className="flex gap-2 sm:ml-auto">
              <Button size="sm" variant="ghost" onClick={() => setEditing(event.index)}>Correct entry</Button>
              <Button size="sm" variant="ghost" onClick={() => setDeleting(event.index)}>Delete entry</Button>
            </div>
          </div>
          {event.note && <p className="whitespace-pre-wrap text-sm">{event.note}</p>}
        </li>)}
      </ol>
    </Card>
    {entry && editing !== undefined && <Modal open title="Correct status entry" onClose={() => setEditing(undefined)}>
      <form className="space-y-3 text-sm" onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const date = String(data.get('date'))
        const status = String(data.get('status')) as ApplicationStatus
        correctApplicationHistory(app.id, editing, { status, date: date === originalDate ? entry.date : new Date(date).toISOString(),
          note: String(data.get('note')).trim() || undefined })
        setEditing(undefined)
        showToast('success', 'Status history corrected.')
      }}>
        <div><label htmlFor="history-status">Status</label><Select id="history-status" name="status" defaultValue={entry.status}>
          {statuses.map(status => <option key={status}>{status}</option>)}
        </Select></div>
        <label>Date and time<Input name="date" type="datetime-local" required defaultValue={originalDate} /></label>
        <label>Note<Textarea name="note" rows={3} defaultValue={entry.note} /></label>
        <Button size="sm" type="submit">Save correction</Button>
      </form>
    </Modal>}
    {deleting !== undefined && <ConfirmDialog open title="Delete status entry?" variant="danger" confirmLabel="Delete entry"
      onClose={() => setDeleting(undefined)} onConfirm={() => {
        correctApplicationHistory(app.id, deleting)
        showToast('success', 'Status entry deleted.')
      }} />}
  </div>
}
