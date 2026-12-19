import { Pencil } from 'lucide-react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Input } from '../ui/Input'
import { SectionHeader } from '../ui/SectionHeader'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { detailFields, listFields, splitItems, unspecified, type Extraction } from './extraction'

const lists = Object.keys(listFields) as (keyof typeof listFields)[]
const details = Object.keys(detailFields) as (keyof typeof detailFields)[]
const unknown = <span className="font-normal text-ink-muted italic">{unspecified}</span>
const modes = { hybrid: 'Hybrid', remote: 'Remote', onsite: 'On-site' }

export function ExtractionPanel({ fields, onEdit }: { fields: Extraction; onEdit?: () => void }) {
  return (
    <Card className="rounded-xl max-sm:p-4">
      <SectionHeader title="Job details" className="flex-wrap gap-3" action={onEdit && (
        <Button size="sm" variant="ghost" className="gap-2 rounded-md" onClick={onEdit}>
          <Pencil size={14} aria-hidden="true" /> Edit fields
        </Button>
      )} />
      <dl className="grid gap-x-8 gap-y-6 text-sm leading-6 sm:grid-cols-2">
        {lists.map(key => (
          <div key={key} className="first:sm:col-span-2">
            <dt className="mb-1.5 font-semibold">{listFields[key]}</dt>
            <dd className="text-ink-secondary">
              {!fields[key].length ? unknown : key.endsWith('Skills') ? (
                <ul className="flex flex-wrap gap-1.5">
                  {fields[key].map(text => <li key={text} className="rounded bg-subtle px-2 py-0.5">{text}</li>)}
                </ul>
              ) : (
                <ul className="list-disc space-y-1 pl-4 marker:text-ink-muted">
                  {fields[key].map(text => <li key={text}>{text}</li>)}
                </ul>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <dl className="mt-6 grid gap-x-6 gap-y-4 border-t border-border pt-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {details.map(key => (
          <div key={key}>
            <dt className="mb-1 font-medium">{detailFields[key]}</dt>
            <dd className="text-ink-secondary">{key === 'workMode' && fields.workMode ? modes[fields.workMode] : fields[key] || unknown}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

interface EditorProps {
  fields: Extraction
  onSave: (fields: Extraction) => void
  onCancel: () => void
}

export function ExtractionEditor({ fields, onSave, onCancel }: EditorProps) {
  return (
    <Card className="rounded-xl max-sm:p-4">
      <SectionHeader title="Edit job details" subtitle="Use one line per item or separate skills with commas. Leave anything the posting omits blank." />
      <form className="grid gap-5 text-sm sm:grid-cols-2" onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const read = (key: keyof Extraction) => String(data.get(key) ?? '').trim()
        const next = { ...fields }
        for (const key of lists) next[key] = splitItems(read(key), key.endsWith('Skills'))
        for (const key of details) {
          if (key === 'workMode') next.workMode = read(key) as Extraction['workMode']
          else next[key] = read(key) === unspecified ? '' : read(key)
        }
        onSave(next)
      }}>
        {lists.map(key => (
          <div key={key} className="first:sm:col-span-2">
            <label className="mb-2 block font-medium" htmlFor={key}>{listFields[key]}</label>
            <Textarea className="rounded-md" id={key} name={key} placeholder={unspecified}
              defaultValue={fields[key].join('\n')} rows={key.endsWith('Skills') ? 3 : 5} />
          </div>
        ))}
        {details.map(key => (
          <div key={key}>
            <label className="mb-2 block font-medium" htmlFor={key}>{detailFields[key]}</label>
            {key === 'workMode' ? (
              <Select id={key} name={key} defaultValue={fields[key]} className="rounded-md">
                <option value="">{unspecified}</option>
                {Object.entries(modes).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </Select>
            ) : <Input id={key} name={key} className="rounded-md" defaultValue={fields[key]} placeholder={unspecified} />}
          </div>
        ))}
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5 sm:col-span-2">
          <Button variant="ghost" type="button" className="rounded-md" onClick={onCancel}>Cancel</Button>
          <Button type="submit" className="rounded-md">Save fields</Button>
        </div>
      </form>
    </Card>
  )
}
