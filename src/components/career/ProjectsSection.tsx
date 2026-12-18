import { useCareerList } from './useCareerList'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { EmptyState } from '../states/EmptyState'

export function ProjectsSection() {
  const { data, add, edit, setDeleting, dialogs } = useCareerList('projects')
  if (data.length === 0) {
    return (
      <Card id="projects">
        <SectionHeader className="flex-wrap gap-2" title="Projects" />
        <EmptyState
          title="No projects added"
          description="Add your personal projects, open source contributions, and side work"
          action={<Button variant="ghost" size="sm" onClick={add}>Add Project</Button>}
        />
        {dialogs}
      </Card>
    )
  }

  return (
    <Card id="projects">
      <SectionHeader className="flex-wrap gap-2"
        title="Projects"
        action={<Button variant="ghost" size="sm" onClick={add}>Add Project</Button>}
      />
      <div className="mt-4 space-y-6">
        {data.map((project) => (
          <div key={project.id} className="border-l-2 border-primary pl-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-ink">{project.name}</h3>
                  {project.featured && <Badge variant="primary">Featured</Badge>}
                </div>
                <p className="text-sm text-ink-secondary mt-1">{project.tagline}</p>
                <p className="text-xs text-ink-muted mt-1 font-mono">
                  {project.role} · {project.startDate} – {project.endDate}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => edit(project)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(project)}>Delete</Button>
              </div>
            </div>
            <p className="text-sm text-ink-secondary mt-3 leading-relaxed">{project.summary}</p>
            {project.highlights && project.highlights.length > 0 && (
              <ul className="mt-3 space-y-2">
                {project.highlights.map((highlight, idx) => (
                  <li key={idx} className="text-sm text-ink-secondary leading-relaxed pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-ink-muted">
                    {highlight}
                  </li>
                ))}
              </ul>
            )}
            {project.techStack && project.techStack.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <Badge key={tech} variant="default">{tech}</Badge>
                ))}
              </div>
            )}
            {(project.repoUrl || project.liveUrl) && (
              <div className="mt-3 flex gap-3 text-xs">
                {project.repoUrl && (
                  <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-mono">
                    Repository ↗
                  </a>
                )}
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-mono">
                    Live Demo ↗
                  </a>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}
