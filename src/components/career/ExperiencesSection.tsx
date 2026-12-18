import { useCareerList } from './useCareerList'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { EmptyState } from '../states/EmptyState'

export function ExperiencesSection({ internship = false }: { internship?: boolean }) {
  const { data, add, edit, setDeleting, dialogs } = useCareerList('experiences', internship ? { type: 'internship' } : undefined)
  const filtered = data.filter((exp) => (exp.type === 'internship') === internship)
  const title = internship ? 'Internships' : 'Work Experience'
  const sectionId = internship ? 'internships' : 'experience'

  if (filtered.length === 0) {
    return (
      <Card id={sectionId}>
        <SectionHeader className="flex-wrap gap-2" title={title} />
        <EmptyState
          title={`No ${internship ? 'internships' : 'work experience'} added`}
          description={`Add your ${internship ? 'internships' : 'work experience'} and accomplishments`}
          action={<Button variant="ghost" size="sm" onClick={add}>{`Add ${internship ? 'Internship' : 'Experience'}`}</Button>}
        />
        {dialogs}
      </Card>
    )
  }

  return (
    <Card id={sectionId}>
      <SectionHeader className="flex-wrap gap-2"
        title={title}
        action={<Button variant="ghost" size="sm" onClick={add}>Add {internship ? 'Internship' : 'Experience'}</Button>}
      />
      <div className="mt-4 space-y-6">
        {filtered.map((exp) => (
          <div key={exp.id} className="border-l-2 border-primary pl-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-ink">{exp.role}</h3>
                <p className="text-sm text-ink-secondary mt-1">{exp.company}</p>
                <p className="text-xs text-ink-muted mt-1 font-mono">
                  {exp.startDate} – {exp.endDate || 'Present'} · {exp.location} · {exp.workMode}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => edit(exp)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(exp)}>Delete</Button>
              </div>
            </div>
            <p className="text-sm text-ink-secondary mt-3 leading-relaxed">{exp.summary}</p>
            <ul className="mt-3 space-y-2">
              {exp.bullets.map((bullet, idx) => (
                <li key={idx} className="text-sm text-ink-secondary leading-relaxed pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-ink-muted">
                  {bullet}
                </li>
              ))}
            </ul>
            {exp.techStack && exp.techStack.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {exp.techStack.map((tech) => (
                  <Badge key={tech} variant="default">{tech}</Badge>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}
