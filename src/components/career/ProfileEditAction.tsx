import { useState } from 'react'
import { useAppData } from '../../store/AppDataContext'
import type { Profile } from '../../types'
import { useToast } from '../states/Toast'
import { Button } from '../ui/Button'
import { CareerEditModal } from './CareerEditModal'
import type { CareerField } from './careerForms'

type Section = 'personalInfo' | 'preferences'

export function ProfileEditAction<K extends Section>({ section, title, fields, validate }: {
  section: K
  title: string
  fields: CareerField<Profile[K]>[]
  validate?: (value: Profile[K]) => string | undefined
}) {
  const { profile, updateCareer } = useAppData()
  const { showToast } = useToast()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>Edit</Button>
      {open && <CareerEditModal title={`Edit ${title.toLowerCase()}`} initial={profile[section]} fields={fields}
        validate={validate} onClose={() => setOpen(false)} onSave={(value) => {
          updateCareer((current) => ({ ...current, profile: { ...current.profile, [section]: value } }))
          setOpen(false)
          showToast('success', `${title} updated.`)
        }} />}
    </>
  )
}
