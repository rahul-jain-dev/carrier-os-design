import { useState } from 'react'
import { profileData } from '../../data/profile'
import { profileSelection, resumeFromProfile } from '../../data/resumeContent'
import { skillsData } from '../../data/skills'
import { templatesData } from '../../data/templates'
import type { ResumeTemplate } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Modal } from '../ui/Modal'
import { ResumeDocument } from './ResumeDocument'

const sampleSelection = profileSelection(profileData, skillsData)
const sampleContent = resumeFromProfile(profileData, skillsData, {
  ...sampleSelection,
  includedExperienceIds: sampleSelection.includedExperienceIds.slice(0, 1),
  includedProjectIds: sampleSelection.includedProjectIds.slice(0, 2),
  includedSkillIds: sampleSelection.includedSkillIds.slice(0, 6),
}, true)

export function TemplatesTab({ onUse }: { onUse: (templateId: string) => void }) {
  const [preview, setPreview] = useState<ResumeTemplate>()

  function useTemplate(template: ResumeTemplate) {
    setPreview(undefined)
    onUse(template.id)
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {templatesData.map((template) => (
          <Card key={template.id} className="flex flex-col gap-3">
            <ResumeDocument title={template.name} content={sampleContent} template={template} thumbnail />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">{template.name}</h2>
                {template.status === 'retired' && <Badge>Retired</Badge>}
              </div>
              <p className="mt-1 font-mono text-xs text-ink-muted">v{template.version} · {template.supportsColumns} {template.supportsColumns === 1 ? 'column' : 'columns'}</p>
            </div>
            <p className="text-sm text-ink-secondary">{template.description}</p>
            {template.status === 'retired' && <p className="text-sm text-ink-secondary">Existing resumes using this template keep working</p>}
            <div className="mt-auto flex flex-wrap gap-2">
              <Button size="sm" variant="ghost" onClick={() => setPreview(template)} aria-label={`Preview ${template.name}`}>Preview</Button>
              {template.status === 'active' && (
                <Button size="sm" onClick={() => useTemplate(template)}>Use this template</Button>
              )}
            </div>
          </Card>
        ))}
      </div>
      {preview && (
        <Modal open title={preview.name} onClose={() => setPreview(undefined)}>
          <div className="space-y-4">
            <p className="font-mono text-xs text-ink-muted">Template v{preview.version}</p>
            <ResumeDocument title={preview.name} content={sampleContent} template={preview} />
            {preview.status === 'active' ? (
              <Button onClick={() => useTemplate(preview)}>Use this template</Button>
            ) : <p className="text-sm text-ink-secondary">Existing resumes using this template keep working</p>}
          </div>
        </Modal>
      )}
    </>
  )
}
