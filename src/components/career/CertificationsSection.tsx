import type { Certification } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { EmptyState } from '../states/EmptyState'

interface CertificationsSectionProps {
  data: Certification[]
}

export function CertificationsSection({ data }: CertificationsSectionProps) {
  if (data.length === 0) {
    return (
      <Card id="certifications">
        <SectionHeader title="Certifications" />
        <EmptyState
          title="No certifications added"
          message="Add your professional certifications and credentials"
          action={{ label: 'Add Certification', onClick: () => {} }}
        />
      </Card>
    )
  }

  return (
    <Card id="certifications">
      <SectionHeader
        title="Certifications"
        actions={<Button variant="ghost" size="sm">Add Certification</Button>}
      />
      <div className="mt-4 space-y-4">
        {data.map((cert) => (
          <div key={cert.id} className="p-3 bg-subtle rounded border border-line">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold text-ink">{cert.name}</h3>
                <p className="text-xs text-secondary mt-1">{cert.issuer}</p>
                <p className="text-xs text-muted mt-1 font-mono">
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
