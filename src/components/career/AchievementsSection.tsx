import { useCareerList } from './useCareerList'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { EmptyState } from '../states/EmptyState'

export function AchievementsSection() {
  const { data, add, edit, setDeleting, dialogs } = useCareerList('achievements')
  if (data.length === 0) {
    return (
      <Card id="achievements">
        <SectionHeader className="flex-wrap gap-2" title="Achievements" />
        <EmptyState
          title="No achievements added"
          description="Add your awards, recognitions, and notable accomplishments"
          action={<Button variant="ghost" size="sm" onClick={add}>Add Achievement</Button>}
        />
        {dialogs}
      </Card>
    )
  }

  return (
    <Card id="achievements">
      <SectionHeader className="flex-wrap gap-2"
        title="Achievements"
        action={<Button variant="ghost" size="sm" onClick={add}>Add Achievement</Button>}
      />
      <div className="mt-4 space-y-4">
        {data.map((achievement) => (
          <div key={achievement.id} className="p-3 bg-subtle rounded border border-border">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-ink">{achievement.title}</h3>
                  <Badge variant="default">{achievement.category}</Badge>
                </div>
                <p className="text-xs text-ink-secondary mt-1">{achievement.issuer}</p>
                <p className="text-xs text-ink-muted mt-1 font-mono">{achievement.date}</p>
                <p className="text-sm text-ink-secondary mt-2 leading-relaxed">{achievement.description}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => edit(achievement)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(achievement)}>Delete</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}
