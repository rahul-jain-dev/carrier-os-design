import type { Hackathon } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { EmptyState } from '../states/EmptyState'

interface HackathonsSectionProps {
  data: Hackathon[]
}

export function HackathonsSection({ data }: HackathonsSectionProps) {
  if (data.length === 0) {
    return (
      <Card id="hackathons">
        <SectionHeader title="Hackathons" />
        <EmptyState
          title="No hackathons added"
          message="Add your hackathon participations and wins"
          action={{ label: 'Add Hackathon', onClick: () => {} }}
        />
      </Card>
    )
  }

  return (
    <Card id="hackathons">
      <SectionHeader
        title="Hackathons"
        actions={<Button variant="ghost" size="sm">Add Hackathon</Button>}
      />
      <div className="mt-4 space-y-4">
        {data.map((hackathon) => (
          <div key={hackathon.id} className="p-3 bg-subtle rounded border border-line">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink">{hackathon.name}</h3>
                  <Badge variant="accent" size="sm">{hackathon.placement}</Badge>
                </div>
                <p className="text-xs text-secondary mt-1">{hackathon.organizer}</p>
                <p className="text-xs text-muted mt-1 font-mono">{hackathon.date} · Team of {hackathon.teamSize}</p>
                <p className="text-sm text-ink mt-2 font-medium">{hackathon.projectName}</p>
                <p className="text-sm text-secondary mt-1 leading-relaxed">{hackathon.summary}</p>
                {hackathon.techStack && hackathon.techStack.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {hackathon.techStack.map((tech) => (
                      <Badge key={tech} variant="neutral" size="sm">{tech}</Badge>
                    ))}
                  </div>
                )}
                {hackathon.demoUrl && (
                  <a
                    href={hackathon.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline font-mono mt-2 inline-block"
                  >
                    View Demo ↗
                  </a>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm">Edit</Button>
                <Button variant="ghost" size="sm">Delete</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
