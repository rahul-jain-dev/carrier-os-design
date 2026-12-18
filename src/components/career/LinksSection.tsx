import { useCareerList } from './useCareerList'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { EmptyState } from '../states/EmptyState'

export function LinksSection() {
  const { data, add, edit, setDeleting, dialogs } = useCareerList('links')
  if (data.length === 0) {
    return (
      <Card id="links">
        <SectionHeader className="flex-wrap gap-2" title="Professional & Social Links" />
        <EmptyState
          title="No links added"
          description="Add your GitHub, LinkedIn, portfolio, or other professional profiles"
          action={<Button variant="ghost" size="sm" onClick={add}>Add Link</Button>}
        />
        {dialogs}
      </Card>
    )
  }

  return (
    <Card id="links">
      <SectionHeader className="flex-wrap gap-2"
        title="Professional & Social Links"
        action={<Button variant="ghost" size="sm" onClick={add}>Add Link</Button>}
      />
      <div className="mt-4 space-y-3">
        {data.map((link) => (
          <div key={link.id} className="flex items-center justify-between p-3 bg-subtle rounded border border-border">
            <div className="flex-1">
              <p className="text-sm font-medium text-ink">{link.label}</p>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline font-mono"
              >
                {link.url}
              </a>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => edit(link)}>Edit</Button>
              <Button variant="ghost" size="sm" onClick={() => setDeleting(link)}>Delete</Button>
            </div>
          </div>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}
