import { useCareerList } from './useCareerList'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { EmptyState } from '../states/EmptyState'

export function EducationSection() {
  const { data, add, edit, setDeleting, dialogs } = useCareerList('education')
  if (data.length === 0) {
    return (
      <Card id="education">
        <SectionHeader className="flex-wrap gap-2" title="Education" />
        <EmptyState
          title="No education added"
          description="Add your degrees, certificates, and academic achievements"
          action={<Button variant="ghost" size="sm" onClick={add}>Add Education</Button>}
        />
        {dialogs}
      </Card>
    )
  }

  return (
    <Card id="education">
      <SectionHeader className="flex-wrap gap-2"
        title="Education"
        action={<Button variant="ghost" size="sm" onClick={add}>Add Education</Button>}
      />
      <div className="mt-4 space-y-6">
        {data.map((edu) => (
          <div key={edu.id} className="border-l-2 border-border pl-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-ink">{edu.institution}</h3>
                <p className="text-sm text-ink-secondary mt-1">
                  {edu.degree} in {edu.fieldOfStudy}
                </p>
                <p className="text-xs text-ink-muted mt-1 font-mono">
                  {edu.startDate} – {edu.endDate} · {edu.location}
                </p>
                {edu.gpa && <p className="text-xs text-ink-muted mt-1">GPA: {edu.gpa}</p>}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => edit(edu)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(edu)}>Delete</Button>
              </div>
            </div>
            {edu.honors && edu.honors.length > 0 && (
              <div className="mt-3">
                <span className="text-xs text-ink-muted">Honors: </span>
                <span className="text-xs text-ink-secondary">{edu.honors.join(', ')}</span>
              </div>
            )}
            {edu.coursework && edu.coursework.length > 0 && (
              <div className="mt-2">
                <span className="text-xs text-ink-muted">Relevant Coursework: </span>
                <span className="text-xs text-ink-secondary">{edu.coursework.join(', ')}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}
