import { useId, useState } from 'react'
import { ErrorBanner } from '../states/ErrorBanner'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/Textarea'
import { importExample, parseCareerImport } from './careerImport'

export type ParsedCareerImport = ReturnType<typeof parseCareerImport>

export function CareerImportInput({ text, onTextChange, onReview, onCancel }: {
  text: string
  onTextChange: (text: string) => void
  onReview: (parsed: ParsedCareerImport) => void
  onCancel: () => void
}) {
  const id = useId()
  const [error, setError] = useState('')

  return (
    <form className="space-y-4" onSubmit={(event) => {
      event.preventDefault()
      const parsed = parseCareerImport(text)
      if (!parsed.items.length) {
        setError('No entries found. Start each entry with a section label, such as Experience, Education, Project, or Skill.')
        return
      }
      onReview(parsed)
    }}>
      <p className="text-sm text-ink-secondary">Start each entry with its section label. Use a blank line between entries.</p>
      <pre id={`${id}-example`} className="whitespace-pre-wrap break-words bg-subtle p-3 font-mono text-xs text-ink-secondary">{importExample}</pre>
      <label className="block text-sm font-medium" htmlFor={id}>Career text</label>
      <Textarea id={id} aria-describedby={`${id}-example`} value={text} rows={8} required
        onChange={(event) => { onTextChange(event.target.value); setError('') }} />
      {error && <ErrorBanner message={error} />}
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={!text.trim()}>Review import</Button>
      </div>
    </form>
  )
}
