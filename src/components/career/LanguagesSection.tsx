import type { LanguageProficiency } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { EmptyState } from '../states/EmptyState'

interface LanguagesSectionProps {
  data: LanguageProficiency[]
}

export function LanguagesSection({ data }: LanguagesSectionProps) {
  if (data.length === 0) {
    return (
      <Card id="languages">
        <SectionHeader title="Languages" />
        <EmptyState
          title="No languages added"
          message="Add languages you speak and your proficiency level"
          action={{ label: 'Add Language', onClick: () => {} }}
        />
      </Card>
    )
  }

  return (
    <Card id="languages">
      <SectionHeader
        title="Languages"
        actions={<Button variant="ghost" size="sm">Add Language</Button>}
      />
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        {data.map((lang) => (
          <div key={lang.id} className="p-3 bg-subtle rounded border border-line flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink">{lang.language}</p>
              <p className="text-xs text-muted mt-1">{lang.proficiency}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm">Edit</Button>
              <Button variant="ghost" size="sm">Delete</Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
