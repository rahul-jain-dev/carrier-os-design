import type { CareerPreferences } from '../../types'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'

interface PreferencesSectionProps {
  data: CareerPreferences
}

export function PreferencesSection({ data }: PreferencesSectionProps) {
  return (
    <Card id="preferences">
      <SectionHeader
        title="Career Preferences"
        actions={<Button variant="ghost" size="sm">Edit</Button>}
      />
      <div className="mt-4 space-y-4">
        <div>
          <span className="text-xs text-muted block mb-2">Target Roles</span>
          <div className="flex flex-wrap gap-2">
            {data.targetRoles.map((role, idx) => (
              <Badge key={idx} variant="neutral" size="sm">{role}</Badge>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-muted block mb-2">Preferred Locations</span>
          <div className="flex flex-wrap gap-2">
            {data.preferredLocations.map((loc, idx) => (
              <Badge key={idx} variant="neutral" size="sm">{loc}</Badge>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-muted block mb-2">Work Modes</span>
          <div className="flex flex-wrap gap-2">
            {data.workModes.map((mode, idx) => (
              <Badge key={idx} variant="neutral" size="sm">{mode}</Badge>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="text-xs text-muted">Expected Compensation (USD)</span>
            <p className="text-sm text-ink mt-1 font-mono">
              ${data.minBaseSalaryUsd.toLocaleString()} – ${data.targetBaseSalaryUsd.toLocaleString()}
            </p>
          </div>
          <div>
            <span className="text-xs text-muted">Work Authorization</span>
            <p className="text-sm text-ink mt-1">{data.workAuthorization}</p>
          </div>
        </div>

        <div>
          <span className="text-xs text-muted block mb-2">Industries</span>
          <div className="flex flex-wrap gap-2">
            {data.industries.map((industry, idx) => (
              <Badge key={idx} variant="neutral" size="sm">{industry}</Badge>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-muted">Availability</span>
          <p className="text-sm text-ink mt-1">{data.availability}</p>
        </div>

        <div>
          <span className="text-xs text-muted">Open to Relocation</span>
          <p className="text-sm text-ink mt-1">{data.relocationOpen ? 'Yes' : 'No'}</p>
        </div>
      </div>
    </Card>
  )
}
