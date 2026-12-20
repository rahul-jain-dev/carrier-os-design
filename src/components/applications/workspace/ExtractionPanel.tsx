import { detailFields, listFields, unspecified, type Extraction } from '../../../lib/analysis/extract'
import { Card } from '../../ui/Card'
import { SectionHeader } from '../../ui/SectionHeader'

const lists = Object.keys(listFields) as (keyof typeof listFields)[]
const details = Object.keys(detailFields) as (keyof typeof detailFields)[]
const unknown = <span className="font-normal text-ink-muted italic">{unspecified}</span>
const modes = { hybrid: 'Hybrid', remote: 'Remote', onsite: 'On-site' }

export function ExtractionPanel({ fields }: { fields: Extraction }) {
  return (
    <Card className="rounded-xl max-sm:p-4">
      <SectionHeader title="Job details" className="flex-wrap gap-3" />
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
