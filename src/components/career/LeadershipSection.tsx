import { useCareerList } from './useCareerList'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { EmptyState } from '../states/EmptyState'

export function LeadershipSection({ volunteering = false }: { volunteering?: boolean }) {
  const { data, add, edit, setDeleting, dialogs } = useCareerList(volunteering ? 'volunteering' : 'leadership')
  const title = volunteering ? 'Volunteering' : 'Leadership'
  if (data.length === 0) {
    return (
      <Card id={volunteering ? 'volunteering' : 'leadership'}>
        <SectionHeader className="flex-wrap gap-2" title={title} />
        <EmptyState
          title={volunteering ? 'No volunteer roles added' : 'No leadership roles added'}
          description={volunteering ? 'Add volunteer work and community contributions' : 'Add roles where you led or mentored others'}
          action={<Button variant="ghost" size="sm" onClick={add}>{volunteering ? 'Add volunteer role' : 'Add leadership role'}</Button>}
        />
        {dialogs}
      </Card>
    )
  }

  return (
    <Card id={volunteering ? 'volunteering' : 'leadership'}>
      <SectionHeader className="flex-wrap gap-2"
        title={title}
        action={<Button variant="ghost" size="sm" onClick={add}>{volunteering ? 'Add volunteer role' : 'Add leadership role'}</Button>}
      />
      <div className="mt-4 space-y-6">
        {data.map((role) => (
          <div key={role.id} className="border-l-2 border-border pl-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-ink">{role.role}</h3>
                <p className="text-sm text-ink-secondary mt-1">{role.organization}</p>
                <p className="text-xs text-ink-muted mt-1 font-mono">
                  {role.startDate} – {role.endDate}
                  {role.location && ` · ${role.location}`}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => edit(role)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(role)}>Delete</Button>
              </div>
            </div>
            <p className="text-sm text-ink-secondary mt-3 leading-relaxed">{role.summary}</p>
            {role.highlights && role.highlights.length > 0 && (
              <ul className="mt-3 space-y-2">
                {role.highlights.map((highlight, idx) => (
                  <li key={idx} className="text-sm text-ink-secondary leading-relaxed pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-ink-muted">
                    {highlight}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}
