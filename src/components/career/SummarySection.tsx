import { useState } from 'react'
import { useAppData } from '../../store/AppDataContext'
import { useToast } from '../states/Toast'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { Button } from '../ui/Button'
import { CareerEditModal } from './CareerEditModal'

export function SummarySection() {
  const { profile, updateCareer } = useAppData()
  const { showToast } = useToast()
  const [editing, setEditing] = useState(false)

  return (
    <Card id="summary">
      <SectionHeader className="flex-wrap gap-2" title="Professional Summary"
        action={<Button variant="ghost" size="sm" onClick={() => setEditing(true)}>Edit</Button>} />
      <p className="mt-4 whitespace-pre-line text-sm text-ink-secondary leading-relaxed">{profile.summary || 'No summary added'}</p>
      {editing && <CareerEditModal title="Edit professional summary" initial={{ summary: profile.summary }}
        fields={[{ key: 'summary', label: 'Summary', kind: 'textarea' }]} onClose={() => setEditing(false)}
        onSave={({ summary }) => {
          updateCareer((current) => ({ ...current, profile: { ...current.profile, summary } }))
          setEditing(false)
          showToast('success', 'Professional summary updated.')
        }} />}
    </Card>
  )
}
