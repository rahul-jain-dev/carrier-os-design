import { useState } from 'react'
import type { JournalEntry, JournalSection, TrackedApplication } from '../../../data/applications'
import { useAppData } from '../../../store/AppDataContext'
import { ConfirmDialog } from '../../states/ConfirmDialog'
import { EmptyState } from '../../states/EmptyState'
import { useToast } from '../../states/Toast'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Checkbox } from '../../ui/Checkbox'
import { Input } from '../../ui/Input'
import { Textarea } from '../../ui/Textarea'
import { dateLabel, localDate } from '../applicationList'

const sections: Record<JournalSection, string> = {
  thoughts: 'Personal thoughts', wentWell: 'What went well', wentWrong: 'What went wrong',
  questions: 'Interview questions asked', assessment: 'Assessment experience', feedback: 'Recruiter feedback',
  improve: 'Areas for improvement', preparation: 'Preparation notes', actions: 'Action items',
}
const sectionKeys = Object.keys(sections) as JournalSection[]

function initialEntries(app: TrackedApplication): JournalEntry[] {
  if (app.journal) return app.journal
  const entries: JournalEntry[] = []
  function add(section: JournalSection, date: string, texts: (string | undefined)[]) {
    for (const text of texts) if (text?.trim()) entries.push({ id: 'existing-' + entries.length, section, date, text })
  }
  add('thoughts', app.appliedDate || app.lastUpdated, [app.notes])
  add('feedback', app.lastUpdated, [app.recruiterFeedback])
  for (const reflection of app.reflections) {
    add('thoughts', reflection.createdAt, [reflection.notes])
    add('wentWell', reflection.createdAt, reflection.wentWell)
    add('improve', reflection.createdAt, reflection.toImprove)
    add('actions', reflection.createdAt, reflection.actionItems)
  }
  for (const round of app.rounds) {
    add('questions', round.scheduledAt || app.lastUpdated, round.questionsAsked ?? [])
    add('preparation', round.scheduledAt || app.lastUpdated, [round.prepNotes])
  }
  return entries
}

export function Journal({ app, setDirty }: { app: TrackedApplication; setDirty: (dirty: boolean) => void }) {
  const { updateApplication } = useAppData()
  const { showToast } = useToast()
  const [editing, setEditing] = useState<JournalEntry>()
  const [original, setOriginal] = useState<JournalEntry>()
  const [deleting, setDeleting] = useState<JournalEntry>()
  const [cancel, setCancel] = useState(false)
  const entries = initialEntries(app)
  const dirty = !!editing && !!original && (editing.text !== original.text || editing.date !== original.date)

  function close() {
    setEditing(undefined)
    setOriginal(undefined)
    setDirty(false)
  }

  function open(entry: JournalEntry) {
    setOriginal(entry)
    setEditing(entry)
    setDirty(false)
  }

  function change(entry: JournalEntry) {
    setEditing(entry)
    setDirty(entry.text !== original?.text || entry.date !== original?.date)
  }

  function save(entry: JournalEntry) {
    const saved = { ...entry, text: entry.text.trim() }
    if (!saved.text) return
    const journal = entries.some(item => item.id === saved.id)
      ? entries.map(item => item.id === saved.id ? saved : item)
      : [...entries, saved]
    const notes = journal.filter(item => item.section === 'thoughts').map(item => item.text).join('\n\n')
    const recruiterFeedback = journal.filter(item => item.section === 'feedback').map(item => item.text).join('\n\n')
    updateApplication(app.id, {
      journal,
      ...(entry.section === 'thoughts' && { notes }),
      ...(entry.section === 'feedback' && { recruiterFeedback }),
    })
    close()
    showToast('success', 'Entry saved.')
  }

  return <div className="space-y-4">
    {!entries.length && !editing && <Card className="rounded-lg"><EmptyState title="No notes or reflections yet" /></Card>}
    {sectionKeys.map(section => <Card key={section} className="space-y-3 rounded-lg max-sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{sections[section]}</h2>
        <Button size="sm" variant="ghost" disabled={!!editing} aria-label={'Add entry to ' + sections[section]} onClick={() =>
          open({ id: crypto.randomUUID(), section, date: localDate(), text: '' })}>Add entry</Button>
      </div>
      {entries.filter(item => item.section === section).sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).map(item =>
        <article key={item.id} className="space-y-2 border-t border-border pt-3 text-sm">
          <time dateTime={item.date} className="font-mono text-xs text-ink-muted">{dateLabel(item.date)}</time>
          {section === 'actions' ? <div className={item.done ? 'line-through text-ink-muted' : ''}>
            <Checkbox label={item.text} checked={!!item.done} disabled={!!editing} onChange={event => save({ ...item, done: event.target.checked })} />
          </div> : <p className="whitespace-pre-wrap">{item.text}</p>}
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" disabled={!!editing} onClick={() => open({ ...item, date: item.date.slice(0, 10) })}>Edit</Button>
            <Button size="sm" variant="ghost" disabled={!!editing} onClick={() => setDeleting(item)}>Delete</Button>
          </div>
        </article>)}
      {editing?.section === section && <form className="space-y-3 border-t border-border pt-3 text-sm" onSubmit={event => {
        event.preventDefault()
        save(editing)
      }}>
        <label>Date<Input type="date" required value={editing.date} onChange={event => change({ ...editing, date: event.target.value })} /></label>
        <label>Entry<Textarea autoFocus rows={4} required value={editing.text} onChange={event => change({ ...editing, text: event.target.value })} /></label>
        <div className="flex gap-2">
          <Button size="sm" type="submit" disabled={!editing.text.trim()}>Save entry</Button>
          <Button size="sm" type="button" variant="ghost" onClick={() => dirty ? setCancel(true) : close()}>Cancel</Button>
        </div>
      </form>}
    </Card>)}
    {cancel && <ConfirmDialog open title="Discard unsaved entry?" confirmLabel="Discard" onClose={() => setCancel(false)} onConfirm={close} />}
    {deleting && <ConfirmDialog open title="Delete entry?" confirmLabel="Delete entry" variant="danger" onClose={() => setDeleting(undefined)}
      onConfirm={() => {
        const journal = entries.filter(item => item.id !== deleting.id)
        updateApplication(app.id, { journal,
          ...(deleting.section === 'thoughts' && { notes: journal.filter(item => item.section === 'thoughts').map(item => item.text).join('\n\n') }),
          ...(deleting.section === 'feedback' && { recruiterFeedback: journal.filter(item => item.section === 'feedback').map(item => item.text).join('\n\n') }),
        })
        showToast('success', 'Entry deleted.')
      }} />}
  </div>
}
