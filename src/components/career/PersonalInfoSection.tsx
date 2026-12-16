import type { PersonalInfo } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'

interface PersonalInfoSectionProps {
  data: PersonalInfo
}

export function PersonalInfoSection({ data }: PersonalInfoSectionProps) {
  return (
    <Card id="personal">
      <SectionHeader
        title="Personal Information"
        actions={<Button variant="ghost" size="sm">Edit</Button>}
      />
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted">Full Name</span>
          <p className="text-ink mt-1">{data.fullName}</p>
        </div>
        <div>
          <span className="text-muted">Preferred Name</span>
          <p className="text-ink mt-1">{data.preferredName || '—'}</p>
        </div>
        <div>
          <span className="text-muted">Email</span>
          <p className="text-ink mt-1 font-mono text-xs">{data.email}</p>
        </div>
        <div>
          <span className="text-muted">Phone</span>
          <p className="text-ink mt-1 font-mono text-xs">{data.phone}</p>
        </div>
        <div>
          <span className="text-muted">Location</span>
          <p className="text-ink mt-1">{data.location}</p>
        </div>
        <div>
          <span className="text-muted">Years of Experience</span>
          <p className="text-ink mt-1">{data.yearsOfExperience}</p>
        </div>
        <div className="md:col-span-2">
          <span className="text-muted">Headline</span>
          <p className="text-ink mt-1">{data.headline}</p>
        </div>
        <div className="md:col-span-2">
          <span className="text-muted">Availability</span>
          <p className="text-ink mt-1">{data.availabilityStatus}</p>
        </div>
      </div>
    </Card>
  )
}
