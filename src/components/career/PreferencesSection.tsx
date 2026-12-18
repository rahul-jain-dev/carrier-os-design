import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { useAppData } from '../../store/AppDataContext'
import { ProfileEditAction } from './ProfileEditAction'
import { preferenceFields } from './careerForms'
import { Badge } from '../ui/Badge'

export function PreferencesSection() {
  const { profile: { preferences: data } } = useAppData()
  return (
    <Card id="preferences">
      <SectionHeader className="flex-wrap gap-2"
        title="Career Preferences"
        action={<ProfileEditAction section="preferences" title="Career preferences" fields={preferenceFields}
          validate={(value) => value.targetBaseSalaryUsd < value.minBaseSalaryUsd
            ? "Target base salary must be at least the minimum." : undefined} />}
      />
      <div className="mt-4 space-y-4">
        <div>
          <span className="text-xs text-ink-muted block mb-2">Target Roles</span>
          <div className="flex flex-wrap gap-2">
            {data.targetRoles.map((role, idx) => (
              <Badge key={idx} variant="default">{role}</Badge>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-ink-muted block mb-2">Preferred Locations</span>
          <div className="flex flex-wrap gap-2">
            {data.preferredLocations.map((loc, idx) => (
              <Badge key={idx} variant="default">{loc}</Badge>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-ink-muted block mb-2">Work Modes</span>
          <div className="flex flex-wrap gap-2">
            {data.workModes.map((mode, idx) => (
              <Badge key={idx} variant="default">{mode}</Badge>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-ink-muted block mb-2">Employment Types</span>
          <div className="flex flex-wrap gap-2">
            {data.employmentTypes.length ? data.employmentTypes.map((type) => (
              <Badge key={type} variant="default">{type}</Badge>
            )) : <span className="text-sm text-ink-secondary">No preference added</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="text-xs text-ink-muted">Expected Compensation (USD)</span>
            <p className="text-sm text-ink mt-1 font-mono">
              ${data.minBaseSalaryUsd.toLocaleString()} – ${data.targetBaseSalaryUsd.toLocaleString()}
            </p>
          </div>
          <div>
            <span className="text-xs text-ink-muted">Work Authorization</span>
            <p className="text-sm text-ink mt-1">{data.workAuthorization}</p>
          </div>
        </div>

        <div>
          <span className="text-xs text-ink-muted block mb-2">Industries</span>
          <div className="flex flex-wrap gap-2">
            {data.industries.map((industry, idx) => (
              <Badge key={idx} variant="default">{industry}</Badge>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-ink-muted">Availability</span>
          <p className="text-sm text-ink mt-1">{data.availability}</p>
        </div>

        <div>
          <span className="text-xs text-ink-muted">Open to Relocation</span>
          <p className="text-sm text-ink mt-1">{data.relocationOpen ? 'Yes' : 'No'}</p>
        </div>
      </div>
    </Card>
  )
}
