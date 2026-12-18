import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { useAppData } from '../../store/AppDataContext'
import { ProfileEditAction } from './ProfileEditAction'
import { personalFields } from './careerForms'

export function PersonalInfoSection() {
  const { profile: { personalInfo: data } } = useAppData()
  return (
    <Card id="personal">
      <SectionHeader className="flex-wrap gap-2"
        title="Personal Information"
        action={<ProfileEditAction section="personalInfo" title="Personal information" fields={personalFields} />}
      />
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-ink-muted">Full Name</span>
          <p className="text-ink mt-1">{data.fullName}</p>
        </div>
        <div>
          <span className="text-ink-muted">Preferred Name</span>
          <p className="text-ink mt-1">{data.preferredName || '—'}</p>
        </div>
        <div>
          <span className="text-ink-muted">Email</span>
          <p className="text-ink mt-1 font-mono text-xs">{data.email}</p>
        </div>
        <div>
          <span className="text-ink-muted">Phone</span>
          <p className="text-ink mt-1 font-mono text-xs">{data.phone}</p>
        </div>
        <div>
          <span className="text-ink-muted">Location</span>
          <p className="text-ink mt-1">{data.location}</p>
        </div>
        <div>
          <span className="text-ink-muted">Years of Experience</span>
          <p className="text-ink mt-1">{data.yearsOfExperience}</p>
        </div>
        <div className="md:col-span-2">
          <span className="text-ink-muted">Headline</span>
          <p className="text-ink mt-1">{data.headline}</p>
        </div>
        <div className="md:col-span-2">
          <span className="text-ink-muted">Availability</span>
          <p className="text-ink mt-1">{data.availabilityStatus}</p>
        </div>
      </div>
    </Card>
  )
}
