import { useState } from 'react'
import { useAppData } from '../../store/AppDataContext'
import { ConfirmDialog } from '../states/ConfirmDialog'
import { useToast } from '../states/Toast'
import { CareerEditModal } from './CareerEditModal'
import { careerForms, type ProfileEntry, type ProfileList } from './careerForms'

const evidenceSections = new Set<ProfileList>([
  'experiences', 'projects', 'education', 'hackathons', 'certifications', 'achievements', 'leadership',
])

export function useCareerList<K extends ProfileList>(section: K, defaults?: Partial<ProfileEntry<K>>) {
  const { profile, updateCareer } = useAppData()
  const { showToast } = useToast()
  const [editor, setEditor] = useState<{ entry: ProfileEntry<K>; isNew: boolean }>()
  const [deleting, setDeleting] = useState<ProfileEntry<K>>()
  const form = careerForms[section]
  const data: ProfileEntry<K>[] = profile[section]

  function add() {
    setEditor({ entry: { ...form.blank, ...defaults, id: crypto.randomUUID() } as ProfileEntry<K>, isNew: true })
  }

  function edit(entry: ProfileEntry<K>) {
    setEditor({ entry, isNew: false })
  }

  function save(entry: ProfileEntry<K>, isNew: boolean) {
    updateCareer((current) => {
      const rows: ProfileEntry<K>[] = current.profile[section]
      return {
        ...current,
        profile: {
          ...current.profile,
          [section]: isNew ? [...rows, entry] : rows.map((row) => row.id === entry.id ? entry : row),
        },
      }
    })
    setEditor(undefined)
    showToast('success', `${form.label} ${isNew ? 'added' : 'updated'}.`)
  }

  function remove(entry: ProfileEntry<K>) {
    updateCareer((current) => ({
      profile: { ...current.profile, [section]: current.profile[section].filter((row) => row.id !== entry.id) },
      skills: evidenceSections.has(section)
        ? current.skills.map((skill) => skill.evidenceIds.includes(entry.id)
          ? { ...skill, evidenceIds: skill.evidenceIds.filter((id) => id !== entry.id) }
          : skill)
        : current.skills,
    }))
    showToast('success', `${form.label} deleted.`)
  }

  const dialogs = (
    <>
      {editor && <CareerEditModal initial={editor.entry} fields={form.fields}
        title={`${editor.isNew ? 'Add' : 'Edit'} ${form.label.toLowerCase()}`}
        onClose={() => setEditor(undefined)} onSave={(entry) => save(entry, editor.isNew)} />}
      {deleting && (
        <ConfirmDialog open title={`Delete ${form.label.toLowerCase()}?`}
          description={`“${String(deleting[form.identity[0]])}” will be removed from your career profile.`}
          confirmLabel="Delete" variant="danger" onClose={() => setDeleting(undefined)} onConfirm={() => remove(deleting)} />
      )}
    </>
  )

  return { data, add, edit, setDeleting, dialogs }
}
