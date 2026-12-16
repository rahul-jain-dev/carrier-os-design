import type { Achievement } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { EmptyState } from '../states/EmptyState'

interface AchievementsSectionProps {
  data: Achievement[]
}

export function AchievementsSection({ data }: AchievementsSectionProps) {
  if (data.length === 0) {
    return (
      <Card id="achievements">
        <SectionHeader title="Achievements" />
        <EmptyState
          title="No achievements added"
          message="Add your awards, recognitions, and notable accomplishments"
          action={{ label: 'Add Achievement', onClick: () => {} }}
        />
      </Card>
    )
  }

  return (
    <Card id="achievements">
      <SectionHeader
        title="Achievements"
        actions={<Button variant="ghost" size="sm">Add Achievement</Button>}
      />
      <div className="mt-4 space-y-4">
        {data.map((achievement) => (
          <div key={achievement.id} className="p-3 bg-subtle rounded border border-line">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink">{achievement.title}</h3>
                  <Badge variant="neutral" size="sm">{achievement.category}</Badge>
                </div>
                <p className="text-xs text-secondary mt-1">{achievement.issuer}</p>
                <p className="text-xs text-muted mt-1 font-mono">{achievement.date}</p>
                <p className="text-sm text-secondary mt-2 leading-relaxed">{achievement.description}</p>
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
