import type { LeadershipRole } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { EmptyState } from '../states/EmptyState'

interface LeadershipSectionProps {
  data: LeadershipRole[]
}

export function LeadershipSection({ data }: LeadershipSectionProps) {
  if (data.length === 0) {
    return (
      <Card id="leadership">
        <SectionHeader title="Leadership & Volunteering" />
        <EmptyState
          title="No leadership roles added"
          message="Add your leadership positions, volunteering, and community involvement"
          action={{ label: 'Add Role', onClick: () => {} }}
        />
      </Card>
    )
  }

  return (
    <Card id="leadership">
      <SectionHeader
        title="Leadership & Volunteering"
        actions={<Button variant="ghost" size="sm">Add Role</Button>}
      />
      <div className="mt-4 space-y-6">
        {data.map((role) => (
          <div key={role.id} className="border-l-2 border-line pl-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-ink">{role.role}</h3>
                <p className="text-sm text-secondary mt-1">{role.organization}</p>
                <p className="text-xs text-muted mt-1 font-mono">
                  {role.startDate} – {role.endDate}
                  {role.location && ` · ${role.location}`}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm">Edit</Button>
                <Button variant="ghost" size="sm">Delete</Button>
              </div>
            </div>
            <p className="text-sm text-secondary mt-3 leading-relaxed">{role.summary}</p>
            {role.highlights && role.highlights.length > 0 && (
              <ul className="mt-3 space-y-2">
                {role.highlights.map((highlight, idx) => (
                  <li key={idx} className="text-sm text-secondary leading-relaxed pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-muted">
                    {highlight}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Card>
  )
}
