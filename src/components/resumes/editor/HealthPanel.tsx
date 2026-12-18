import { useState } from 'react'
import { ConfirmDialog } from '../../states/ConfirmDialog'
import { Button } from '../../ui/Button'
import { Modal } from '../../ui/Modal'
import { Textarea } from '../../ui/Textarea'
import { updateSection, type Draft } from './draft'

interface Suggestion {
  title: string
  detail: string
  status: 'Pass' | 'Warning' | 'Issue'
  apply?: () => Draft
  edit?: { heading: string; index: number; text: string }
}

export function HealthPanel({ draft, overflow, change }: {
  draft: Draft
  overflow: boolean
  change: (next: Draft) => void
}) {
  const [pending, setPending] = useState<Suggestion>()
  const [text, setText] = useState('')
  const { sections, style } = draft
  const visible = sections.filter((section) => section.visible !== false)
  const checks: Suggestion[] = []

  function check(title: string, pass: string, problems: Suggestion[]) {
    if (problems.length) checks.push(...problems)
    else checks.push({ title, detail: pass, status: 'Pass' })
  }

  for (const heading of ['', 'Summary']) {
    const section = visible.find((item) => item.heading.toLowerCase() === heading.toLowerCase())
    const value = section?.entries.join('\n') ?? ''
    const present = heading ? !!value.trim() : /\S+@\S+\.\S+|\+?\d[\d ().-]{7,}\d/.test(value)
    const title = heading || 'Contact'
    check(title, heading ? 'A summary is visible.' : 'An email or phone number is visible.', present ? [] : [{
      title, status: 'Issue', detail: section ? `Enter your ${heading ? 'summary' : 'email or phone number'}.` : `Add or show the ${heading || 'header'} section.`,
      edit: { heading, index: 0, text: sections.find((s) => s.heading.toLowerCase() === heading.toLowerCase())?.entries[0] ?? '' },
    }])
  }
  const empty: Suggestion[] = []
  const hidden: Suggestion[] = []
  const bullets: Suggestion[] = []
  const dates: Suggestion[] = []
  const formats = new Set<string>()
  const datePattern = /\b(?:\d{4}-\d{1,2}(?:-\d{1,2})?|\d{1,2}\/\d{4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})\b/gi
  sections.forEach((section, i) => {
    const { heading, entries } = section
    const name = heading || 'Header'
    if (section.visible === false) {
      hidden.push({ title: 'Relevance', status: 'Warning', detail: `Show the hidden ${name} section.`,
        apply: () => ({ ...draft, sections: updateSection(sections, i, { visible: true }) }) })
      return
    }
    if (!entries.some((entry) => entry.trim())) empty.push({
      title: 'Empty section', status: 'Warning', detail: `Add relevant content to ${name}.`, edit: { heading, index: 0, text: '' },
    })
    entries.forEach((entry, index) => {
      const edit = { heading, index, text: entry }
      if (entry.split('\n').some((line) => /^\s*[-•]\s/.test(line) && line.length > 200)) {
        bullets.push({ title: 'Long bullet', status: 'Warning', detail: `Shorten the bullet over 200 characters in ${name} entry ${index + 1}.`, edit })
      }
      const matches = entry.match(datePattern) ?? []
      if (matches.length) dates.push({ title: 'Date formats', status: 'Warning', detail: `Use a consistent date format in ${name} entry ${index + 1}.`, edit })
      for (const date of matches) formats.add(date.includes('/') ? 'slash' : date.includes('-') ? 'numeric' : 'named')
    })
  })
  check('Completeness', 'All visible sections have content.', empty)
  check('Bullet length', 'No bullets exceed 200 characters.', bullets)
  check('Font size', 'Body text is at least 9 pt.', style.fontSize >= 9 ? [] : [{
    title: 'Small font', status: 'Warning', detail: 'Increase the body font to 10 pt.',
    apply: () => ({ ...draft, style: { ...style, fontSize: 10 } }),
  }])
  check('Page fit', 'The selected page mode accommodates the content.', overflow ? [{
    title: 'Page fit', status: 'Issue', detail: 'Content exceeds one page. Switch to multiple pages.',
    apply: () => ({ ...draft, style: { ...style, pageMode: 'multi' } }),
  }] : [])
  check('Dates', 'No mixed date formats detected.', formats.size > 1 ? dates : [])
  check('Relevance', 'All sections are visible and populated.', [...hidden, ...empty.map((item) => ({ ...item, title: 'Relevance' }))])

  function approve() {
    if (pending?.apply) change(pending.apply())
    if (pending?.edit) {
      const { heading, index } = pending.edit
      const i = sections.findIndex((item) => item.heading.toLowerCase() === heading.toLowerCase())
      const entries = [...(sections[i]?.entries ?? [])]
      entries[index] = text
      const next = i < 0 ? [...sections] : updateSection(sections, i, { entries, visible: true })
      if (i < 0) next.splice(heading ? 1 : 0, 0, { heading, entries })
      change({ ...draft, sections: next })
    }
    setPending(undefined)
  }

  return (
    <div className="divide-y divide-border">
      {checks.map((item, i) => (
        <section key={i} className="space-y-2 py-3">
          <div className="flex justify-between gap-2">
            <h3 className="font-semibold">{item.title}</h3>
            <span className="font-mono text-xs text-ink-secondary">{item.status}</span>
          </div>
          <p className="text-ink-secondary">{item.detail}</p>
          {item.status !== 'Pass' && <Button size="sm" variant="ghost" onClick={() => {
            setPending(item)
            setText(item.edit?.text ?? '')
          }}>Apply</Button>}
        </section>
      ))}
      {pending?.edit ? (
        <Modal open title={pending.title} onClose={() => setPending(undefined)}>
          <div className="space-y-3">
            <label>{pending.detail}<Textarea rows={7} value={text} onChange={(event) => setText(event.target.value)} /></label>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" onClick={() => setPending(undefined)}>Cancel</Button>
              <Button disabled={!text.trim()} onClick={approve}>Approve changes</Button>
            </div>
          </div>
        </Modal>
      ) : pending && <ConfirmDialog open title="Apply suggestion?" description={pending.detail} confirmLabel="Apply"
        onConfirm={approve} onClose={() => setPending(undefined)} />}
    </div>
  )
}
