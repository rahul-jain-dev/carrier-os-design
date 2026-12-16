import type { Skill } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { EmptyState } from '../states/EmptyState'

interface SkillsSectionProps {
  skills: Skill[]
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  const acquired = skills.filter((s) => s.status === 'acquired')
  const learning = skills.filter((s) => s.status === 'learning')

  if (skills.length === 0) {
    return (
      <Card id="skills">
        <SectionHeader title="Skills" />
        <EmptyState
          title="No skills added"
          message="Add your technical and professional skills with evidence"
          action={{ label: 'Add Skill', onClick: () => {} }}
        />
      </Card>
    )
  }

  return (
    <Card id="skills">
      <SectionHeader
        title="Skills"
        actions={<Button variant="ghost" size="sm">Add Skill</Button>}
      />

      {acquired.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-ink mb-3">Acquired Skills</h3>
          <div className="space-y-3">
            {acquired.map((skill) => (
              <div key={skill.id} className="p-3 bg-subtle rounded border border-line">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-ink">{skill.name}</span>
                    <Badge variant="neutral" size="sm">{skill.proficiency}</Badge>
                    <span className="text-xs text-muted font-mono">{skill.category}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">Edit</Button>
                    <Button variant="ghost" size="sm">Move to Learning</Button>
                  </div>
                </div>
                {skill.evidenceIds.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {skill.evidenceIds.slice(0, 5).map((id) => (
                      <span key={id} className="text-xs px-2 py-1 bg-surface rounded border border-line text-muted font-mono">
                        {id.split('-')[0]}
                      </span>
                    ))}
                    {skill.evidenceIds.length > 5 && (
                      <span className="text-xs px-2 py-1 text-muted">+{skill.evidenceIds.length - 5} more</span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {learning.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-ink mb-3">Learning</h3>
          <div className="space-y-3">
            {learning.map((skill) => (
              <div key={skill.id} className="p-3 bg-subtle rounded border border-line">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-ink">{skill.name}</span>
                    <Badge variant="neutral" size="sm">{skill.proficiency}</Badge>
                    <span className="text-xs text-muted font-mono">{skill.category}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">Edit</Button>
                    <Button variant="ghost" size="sm">Move to Acquired</Button>
                  </div>
                </div>
                {skill.notes && <p className="text-xs text-muted mt-2">{skill.notes}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
