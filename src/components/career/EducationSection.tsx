import type { Education } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { EmptyState } from '../states/EmptyState'

interface EducationSectionProps {
  data: Education[]
}

export function EducationSection({ data }: EducationSectionProps) {
  if (data.length === 0) {
    return (
      <Card id="education">
        <SectionHeader title="Education" />
        <EmptyState
          title="No education added"
          message="Add your degrees, certificates, and academic achievements"
          action={{ label: 'Add Education', onClick: () => {} }}
        />
      </Card>
    )
  }

  return (
    <Card id="education">
      <SectionHeader
        title="Education"
        actions={<Button variant="ghost" size="sm">Add Education</Button>}
      />
      <div className="mt-4 space-y-6">
        {data.map((edu) => (
          <div key={edu.id} className="border-l-2 border-line pl-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-ink">{edu.institution}</h3>
                <p className="text-sm text-secondary mt-1">
                  {edu.degree} in {edu.fieldOfStudy}
                </p>
                <p className="text-xs text-muted mt-1 font-mono">
                  {edu.startDate} – {edu.endDate} · {edu.location}
                </p>
                {edu.gpa && <p className="text-xs text-muted mt-1">GPA: {edu.gpa}</p>}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm">Edit</Button>
                <Button variant="ghost" size="sm">Delete</Button>
              </div>
            </div>
            {edu.honors && edu.honors.length > 0 && (
              <div className="mt-3">
                <span className="text-xs text-muted">Honors: </span>
                <span className="text-xs text-secondary">{edu.honors.join(', ')}</span>
              </div>
            )}
            {edu.coursework && edu.coursework.length > 0 && (
              <div className="mt-2">
                <span className="text-xs text-muted">Relevant Coursework: </span>
                <span className="text-xs text-secondary">{edu.coursework.join(', ')}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  )
}
