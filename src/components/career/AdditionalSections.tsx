import { EmptyState } from '../states/EmptyState'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { useCareerList } from './useCareerList'

export function PublicationsSection() {
  const { data, add, edit, setDeleting, dialogs } = useCareerList('publications')
  const addAction = <Button variant="ghost" size="sm" onClick={add}>Add publication or research</Button>

  return (
    <Card id="publications">
      <SectionHeader className="flex-wrap gap-2" title="Publications and Research" action={data.length ? addAction : undefined} />
      {data.length === 0 && <EmptyState title="No publications or research added" action={addAction} />}
      <div className="space-y-6">
        {data.map((item) => (
          <article key={item.id} className="border-l-2 border-primary pl-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="font-semibold break-words">{item.title}</h3>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => edit(item)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(item)}>Delete</Button>
              </div>
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              {[item.authors.join(', '), item.publisher, item.date].filter(Boolean).join(' · ')}
            </p>
            <p className="mt-2 whitespace-pre-line text-sm text-ink-secondary">{item.description}</p>
            {item.url && <a href={item.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-primary underline">View publication</a>}
          </article>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}

export function CustomSections() {
  const { data, add, edit, setDeleting, dialogs } = useCareerList('customSections')
  const addAction = <Button variant="ghost" size="sm" onClick={add}>Add custom section</Button>

  return (
    <Card id="custom-sections">
      <SectionHeader className="flex-wrap gap-2" title="Custom Sections" action={data.length ? addAction : undefined} />
      {data.length === 0 && <EmptyState title="No custom sections added" action={addAction} />}
      <div className="space-y-6">
        {data.map((item) => (
          <article key={item.id} className="border-l-2 border-primary pl-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="font-semibold break-words">{item.title}</h3>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => edit(item)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(item)}>Delete</Button>
              </div>
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-ink-secondary">{item.content}</p>
          </article>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}
