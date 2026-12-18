import { useCareerList } from './useCareerList'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { EmptyState } from '../states/EmptyState'

export function HackathonsSection() {
  const { data, add, edit, setDeleting, dialogs } = useCareerList('hackathons')
  if (data.length === 0) {
    return (
      <Card id="hackathons">
        <SectionHeader className="flex-wrap gap-2" title="Hackathons" />
        <EmptyState
          title="No hackathons added"
          description="Add your hackathon participations and wins"
          action={<Button variant="ghost" size="sm" onClick={add}>Add Hackathon</Button>}
        />
        {dialogs}
      </Card>
    )
  }

  return (
    <Card id="hackathons">
      <SectionHeader className="flex-wrap gap-2"
        title="Hackathons"
        action={<Button variant="ghost" size="sm" onClick={add}>Add Hackathon</Button>}
      />
      <div className="mt-4 space-y-4">
        {data.map((hackathon) => (
          <div key={hackathon.id} className="p-3 bg-subtle rounded border border-border">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink">{hackathon.name}</h3>
                  <Badge variant="primary">{hackathon.placement}</Badge>
                </div>
                <p className="text-xs text-ink-secondary mt-1">{hackathon.organizer}</p>
                <p className="text-xs text-ink-muted mt-1 font-mono">{hackathon.date} · Team of {hackathon.teamSize}</p>
                <p className="text-sm text-ink mt-2 font-medium">{hackathon.projectName}</p>
                <p className="text-sm text-ink-secondary mt-1 leading-relaxed">{hackathon.summary}</p>
                {hackathon.techStack && hackathon.techStack.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {hackathon.techStack.map((tech) => (
                      <Badge key={tech} variant="default">{tech}</Badge>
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
                <Button variant="ghost" size="sm" onClick={() => edit(hackathon)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(hackathon)}>Delete</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}
