import { useCareerList } from './useCareerList'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { EmptyState } from '../states/EmptyState'

export function LanguagesSection() {
  const { data, add, edit, setDeleting, dialogs } = useCareerList('languages')
  if (data.length === 0) {
    return (
      <Card id="languages">
        <SectionHeader className="flex-wrap gap-2" title="Languages" />
        <EmptyState
          title="No languages added"
          description="Add languages you speak and your proficiency level"
          action={<Button variant="ghost" size="sm" onClick={add}>Add Language</Button>}
        />
        {dialogs}
      </Card>
    )
  }

  return (
    <Card id="languages">
      <SectionHeader className="flex-wrap gap-2"
        title="Languages"
        action={<Button variant="ghost" size="sm" onClick={add}>Add Language</Button>}
      />
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        {data.map((lang) => (
          <div key={lang.id} className="p-3 bg-subtle rounded border border-border flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink">{lang.language}</p>
              <p className="text-xs text-ink-muted mt-1">{lang.proficiency}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => edit(lang)}>Edit</Button>
              <Button variant="ghost" size="sm" onClick={() => setDeleting(lang)}>Delete</Button>
            </div>
          </div>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}
