import type { Experience, ExperienceType } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { EmptyState } from '../states/EmptyState'

interface ExperiencesSectionProps {
  data: Experience[]
  type: ExperienceType
}

export function ExperiencesSection({ data, type }: ExperiencesSectionProps) {
  const filtered = data.filter((exp) => exp.type === type)
  const title = type === 'internship' ? 'Internships' : 'Work Experience'
  const sectionId = type === 'internship' ? 'internships' : 'experience'

  if (filtered.length === 0) {
    return (
      <Card id={sectionId}>
        <SectionHeader title={title} />
        <EmptyState
          title={`No ${type === 'internship' ? 'internships' : 'work experience'} added`}
          message={`Add your ${type === 'internship' ? 'internships' : 'work experience'} and accomplishments`}
          action={{ label: `Add ${type === 'internship' ? 'Internship' : 'Experience'}`, onClick: () => {} }}
        />
      </Card>
    )
  }

  return (
    <Card id={sectionId}>
      <SectionHeader
        title={title}
        actions={<Button variant="ghost" size="sm">Add {type === 'internship' ? 'Internship' : 'Experience'}</Button>}
      />
      <div className="mt-4 space-y-6">
        {filtered.map((exp) => (
          <div key={exp.id} className="border-l-2 border-primary pl-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-ink">{exp.role}</h3>
                <p className="text-sm text-secondary mt-1">{exp.company}</p>
                <p className="text-xs text-muted mt-1 font-mono">
                  {exp.startDate} – {exp.endDate || 'Present'} · {exp.location} · {exp.workMode}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm">Edit</Button>
                <Button variant="ghost" size="sm">Delete</Button>
              </div>
            </div>
            <p className="text-sm text-secondary mt-3 leading-relaxed">{exp.summary}</p>
            <ul className="mt-3 space-y-2">
              {exp.bullets.map((bullet, idx) => (
                <li key={idx} className="text-sm text-secondary leading-relaxed pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-muted">
                  {bullet}
                </li>
              ))}
            </ul>
            {exp.techStack && exp.techStack.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {exp.techStack.map((tech) => (
                  <Badge key={tech} variant="neutral" size="sm">{tech}</Badge>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  )
}
