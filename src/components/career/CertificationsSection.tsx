import { useCareerList } from './useCareerList'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { EmptyState } from '../states/EmptyState'

export function CertificationsSection() {
  const { data, add, edit, setDeleting, dialogs } = useCareerList('certifications')
  if (data.length === 0) {
    return (
      <Card id="certifications">
        <SectionHeader className="flex-wrap gap-2" title="Certifications" />
        <EmptyState
          title="No certifications added"
          description="Add your professional certifications and credentials"
          action={<Button variant="ghost" size="sm" onClick={add}>Add Certification</Button>}
        />
        {dialogs}
      </Card>
    )
  }

  return (
    <Card id="certifications">
      <SectionHeader className="flex-wrap gap-2"
        title="Certifications"
        action={<Button variant="ghost" size="sm" onClick={add}>Add Certification</Button>}
      />
      <div className="mt-4 space-y-4">
        {data.map((cert) => (
          <div key={cert.id} className="p-3 bg-subtle rounded border border-border">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-ink">{cert.name}</h3>
                <p className="text-xs text-ink-secondary mt-1">{cert.issuer}</p>
                <p className="text-xs text-ink-muted mt-1 font-mono">
                  Issued {cert.issueDate}
                  {cert.expiryDate && ` · Expires ${cert.expiryDate}`}
                </p>
                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline font-mono mt-1 inline-block"
                  >
                    View Credential ↗
                  </a>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => edit(cert)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleting(cert)}>Delete</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {dialogs}
    </Card>
  )
}
