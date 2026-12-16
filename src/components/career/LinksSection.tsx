import type { ProfileLink } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { EmptyState } from '../states/EmptyState'

interface LinksSectionProps {
  data: ProfileLink[]
}

export function LinksSection({ data }: LinksSectionProps) {
  if (data.length === 0) {
    return (
      <Card id="links">
        <SectionHeader title="Professional & Social Links" />
        <EmptyState
          title="No links added"
          message="Add your GitHub, LinkedIn, portfolio, or other professional profiles"
          action={{ label: 'Add Link', onClick: () => {} }}
        />
      </Card>
    )
  }

  return (
    <Card id="links">
      <SectionHeader
        title="Professional & Social Links"
        actions={<Button variant="ghost" size="sm">Add Link</Button>}
      />
      <div className="mt-4 space-y-3">
        {data.map((link) => (
          <div key={link.id} className="flex items-center justify-between p-3 bg-subtle rounded border border-line">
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
              <Button variant="ghost" size="sm">Edit</Button>
              <Button variant="ghost" size="sm">Delete</Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
