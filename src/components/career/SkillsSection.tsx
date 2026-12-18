import { useState } from 'react'
import { useAppData } from '../../store/AppDataContext'
import type { Skill, SkillStatus } from '../../types'
import { ConfirmDialog } from '../states/ConfirmDialog'
import { EmptyState } from '../states/EmptyState'
import { useToast } from '../states/Toast'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { SectionHeader } from '../ui/SectionHeader'
import { CareerEditModal } from './CareerEditModal'
import { skillForm } from './careerForms'

const groups: { status: SkillStatus; title: string; moveLabel: string; destination: SkillStatus }[] = [
  { status: 'acquired', title: 'Acquired', moveLabel: 'Move to Learning', destination: 'learning' },
  { status: 'learning', title: 'Learning', moveLabel: 'Move to Acquired', destination: 'acquired' },
]

export function SkillsSection() {
  const { profile, skills, updateCareer } = useAppData()
  const { showToast } = useToast()
  const [editor, setEditor] = useState<{ skill: Skill; isNew: boolean }>()
  const [deleting, setDeleting] = useState<Skill>()
  const evidence = [
    ...profile.projects.map((item) => ({ id: item.id, label: item.name, type: 'Project' })),
    ...profile.experiences.map((item) => ({ id: item.id, label: `${item.role} at ${item.company}`, type: 'Experience' })),
    ...profile.education.map((item) => ({ id: item.id, label: `${item.degree}, ${item.institution}`, type: 'Education' })),
    ...profile.hackathons.map((item) => ({ id: item.id, label: item.name, type: 'Hackathon' })),
    ...profile.certifications.map((item) => ({ id: item.id, label: item.name, type: 'Certification' })),
    ...profile.achievements.map((item) => ({ id: item.id, label: item.title, type: 'Achievement' })),
    ...profile.leadership.map((item) => ({ id: item.id, label: `${item.role} at ${item.organization}`, type: 'Leadership' })),
  ]
  const evidenceLabels = new Map(evidence.map(({ id, label }) => [id, label]))

  function add() {
    setEditor({ skill: { ...skillForm.blank, id: crypto.randomUUID() }, isNew: true })
  }

  function move(skill: Skill, status: SkillStatus) {
    updateCareer((current) => ({
      ...current, skills: current.skills.map((item) => item.id === skill.id ? { ...item, status } : item),
    }))
    showToast('success', `${skill.name} moved to ${status === 'learning' ? 'Learning' : 'Acquired'}.`)
  }

  const addAction = <Button variant="ghost" size="sm" onClick={add}>Add skill</Button>

  return (
    <Card id="skills">
      <SectionHeader className="flex-wrap gap-2" title="Skills" action={skills.length ? addAction : undefined} />
      {!skills.length && <EmptyState title="No skills added" action={addAction} />}
      {skills.length > 0 && groups.map(({ status, title, moveLabel, destination }) => {
        const group = skills.filter((skill) => skill.status === status)
        return (
          <div key={status} className="mt-6 first:mt-0">
            <h3 className="mb-3 text-sm font-semibold">{title}</h3>
            {!group.length && <p className="text-sm text-ink-muted">No skills in this group</p>}
            <div className="space-y-3">
              {group.map((skill) => (
                <div key={skill.id} className="rounded border border-border bg-subtle p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{skill.name}</span>
                      {skill.proficiency && <Badge variant="default">{skill.proficiency}</Badge>}
                      <span className="text-xs text-ink-muted">{skill.category}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setEditor({ skill, isNew: false })}>Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => move(skill, destination)}>{moveLabel}</Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleting(skill)}>Delete</Button>
                    </div>
                  </div>
                  {skill.evidenceIds.length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-1" aria-label={`Evidence for ${skill.name}`}>
                      {skill.evidenceIds.map((id) => (
                        <li key={id}><Badge variant="default">{evidenceLabels.get(id) ?? 'Unavailable evidence'}</Badge></li>
                      ))}
                    </ul>
                  )}
                  {skill.notes && <p className="mt-2 whitespace-pre-line text-sm text-ink-secondary">{skill.notes}</p>}
                </div>
              ))}
            </div>
          </div>
        )
      })}
      {editor && <CareerEditModal initial={editor.skill} fields={skillForm.fields}
        title={editor.isNew ? 'Add skill' : 'Edit skill'} onClose={() => setEditor(undefined)}
        onSave={(skill) => {
          updateCareer((current) => ({
            ...current, skills: editor.isNew ? [...current.skills, skill]
              : current.skills.map((item) => item.id === skill.id ? skill : item),
          }))
          setEditor(undefined)
          showToast('success', editor.isNew ? 'Skill added.' : 'Skill updated.')
        }}
        renderExtra={(skill, change) => (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Evidence</legend>
            {!evidence.length && <p className="text-sm text-ink-muted">Add career entries to link them as evidence.</p>}
            <div className="max-h-48 space-y-2 overflow-y-auto">
              {[...evidence, ...skill.evidenceIds.filter((id) => !evidenceLabels.has(id))
                .map((id) => ({ id, label: 'Unavailable evidence', type: 'Missing entry' }))].map(({ id, label, type }) => (
                <label className="flex items-start gap-2 text-sm" key={id}>
                  <input className="mt-1" type="checkbox" checked={skill.evidenceIds.includes(id)}
                    onChange={(event) => change({
                      ...skill,
                      evidenceIds: event.target.checked ? [...skill.evidenceIds, id] : skill.evidenceIds.filter((item) => item !== id),
                    })} />
                  <span>{label} <span className="text-ink-muted">· {type}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
        )} />}
      {deleting && <ConfirmDialog open title="Delete skill?" description={`“${deleting.name}” will be removed from your career profile.`}
        confirmLabel="Delete" variant="danger" onClose={() => setDeleting(undefined)} onConfirm={() => {
          updateCareer((current) => ({ ...current, skills: current.skills.filter((skill) => skill.id !== deleting.id) }))
          showToast('success', 'Skill deleted.')
        }} />}
    </Card>
  )
}
