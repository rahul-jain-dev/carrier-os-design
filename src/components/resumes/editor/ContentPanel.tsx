import { useState } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { ConfirmDialog } from '../../states/ConfirmDialog'
import { Button } from '../../ui/Button'
import { Input } from '../../ui/Input'
import { Modal } from '../../ui/Modal'
import { Select } from '../../ui/Select'
import { Textarea } from '../../ui/Textarea'
import type { ResumeSection } from '../render/sections'
import { headings, updateSection } from './draft'

export function ContentPanel({ sections, change }: {
  sections: ResumeSection[]
  change: (sections: ResumeSection[]) => void
}) {
  const [remove, setRemove] = useState<{ section: number; entry?: number }>()
  const [naming, setNaming] = useState<{ index?: number; name: string }>()
  const missing = headings.filter((heading) => !sections.some((section) => section.heading.toLowerCase() === heading.toLowerCase()))

  function move(index: number, delta: number) {
    const next = [...sections]
    const [item] = next.splice(index, 1)
    next.splice(index + delta, 0, item)
    change(next)
  }

  function add(heading: string) {
    change([...sections, { heading, entries: [''] }])
  }

  return (
    <div className="space-y-3">
      {sections.map(({ heading, entries, visible }, index) => {
        const label = heading || 'Header'
        const custom = !headings.some((name) => name.toLowerCase() === heading.toLowerCase())
        const edit = (next: string[]) => change(updateSection(sections, index, { entries: next }))
        return (
          <section key={index} className="space-y-3 border-b border-border pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="break-words font-semibold">{label}</h3>
              <div className="flex items-center gap-1">
                <label className="mr-1 flex items-center gap-1 text-xs">
                  <input type="checkbox" checked={visible !== false}
                    onChange={(event) => change(updateSection(sections, index, { visible: event.target.checked }))} />
                  Visible
                </label>
                <Button size="sm" variant="ghost" aria-label={`Move ${label} up`} disabled={!index} onClick={() => move(index, -1)}><ArrowUp size={14} /></Button>
                <Button size="sm" variant="ghost" aria-label={`Move ${label} down`} disabled={index === sections.length - 1} onClick={() => move(index, 1)}><ArrowDown size={14} /></Button>
              </div>
            </div>
            {entries.map((text, i) => (
              <div key={i}>
                <div className="mb-1 flex items-center justify-between text-xs text-ink-muted">
                  <label htmlFor={`entry-${index}-${i}`}>{label} {i + 1}</label>
                  <button className="p-1 text-primary underline" onClick={() => setRemove({ section: index, entry: i })}>Remove</button>
                </div>
                <Textarea id={`entry-${index}-${i}`} rows={Math.min(9, Math.max(2, text.split('\n').length + 1))}
                  value={text} onChange={(event) => edit(entries.map((item, j) => i === j ? event.target.value : item))} />
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="ghost" onClick={() => edit([...entries, ''])}>Add entry</Button>
              {custom && <>
                <Button size="sm" variant="ghost" onClick={() => setNaming({ index, name: heading })}>Rename</Button>
                <Button size="sm" variant="ghost" onClick={() => setRemove({ section: index })}>Delete section</Button>
              </>}
            </div>
          </section>
        )
      })}
      {missing.length > 0 && <Select aria-label="Add section" value="" onChange={(event) => add(missing[Number(event.target.value)])}>
        <option value="" disabled>Add section</option>
        {missing.map((name, i) => <option key={name} value={i}>{name || 'Header'}</option>)}
      </Select>}
      <Button variant="ghost" size="sm" onClick={() => setNaming({ name: '' })}>Add custom section</Button>
      {naming && <Modal open title="Custom section" onClose={() => setNaming(undefined)}>
        <form className="space-y-3" onSubmit={(event) => {
          event.preventDefault()
          const heading = naming.name.trim()
          if (naming.index === undefined) add(heading)
          else change(updateSection(sections, naming.index, { heading }))
          setNaming(undefined)
        }}>
          <label>Section name<Input required value={naming.name} onChange={(event) => setNaming({ ...naming, name: event.target.value })} /></label>
          <Button disabled={!naming.name.trim() || [...headings, ...sections.map((s) => s.heading)].some((name) =>
            name.toLowerCase() === naming.name.trim().toLowerCase())}>Save section</Button>
        </form>
      </Modal>}
      {remove && <ConfirmDialog open title={remove.entry === undefined ? 'Delete section and all its entries?' : 'Remove entry?'}
        description={sections[remove.section].heading || 'Header'} variant="danger" confirmLabel="Remove"
        onClose={() => setRemove(undefined)} onConfirm={() => {
          if (remove.entry === undefined) change(sections.filter((_, i) => i !== remove.section))
          else change(updateSection(sections, remove.section, {
            entries: sections[remove.section].entries.filter((_, i) => i !== remove.entry),
          }))
        }} />}
    </div>
  )
}
