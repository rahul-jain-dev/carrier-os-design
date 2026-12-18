import { profileSelection, resumeFromProfile } from '../../data/resumeContent'
import { templatesData } from '../../data/templates'
import type { Profile, Resume, ResumeVersion, Skill } from '../../types'

export const activeTemplates = templatesData.filter(({ status }) => status === 'active')
export const defaultTemplateId = activeTemplates[0].id
export const getTemplate = (id: string) => templatesData.find((template) => template.id === id)
export const getActiveVersion = (resume: Resume) => resume.versions.find(({ id }) => id === resume.activeVersionId)

export type ResumeSource =
  | { kind: 'master'; profile: Profile; skills: Skill[] }
  | { kind: 'upload'; text: string }
  | { kind: 'duplicate'; version: ResumeVersion }
  | { kind: 'template' | 'blank' }

function contentSummary(text: string) {
  const summary = /^## Summary\s*\n([^\n]+)/im.exec(text)?.[1]
  return summary ?? text.split('\n').find((line) => line.trim() && !line.startsWith('## ')) ?? ''
}

export function createResume(title: string, templateId: string, source: ResumeSource): Resume {
  const createdAt = new Date().toISOString()
  const emptyContent = {
    summary: '', targetRole: '', includedExperienceIds: [], includedProjectIds: [], includedSkillIds: [], content: '',
  }
  let content: Pick<ResumeVersion, keyof typeof emptyContent | 'customBullets'> = emptyContent

  if (source.kind === 'master') {
    const selection = profileSelection(source.profile, source.skills)
    content = { ...selection, content: resumeFromProfile(source.profile, source.skills, selection, true) }
  } else if (source.kind === 'upload') {
    content = { ...emptyContent, content: source.text, summary: contentSummary(source.text) }
  } else if (source.kind === 'duplicate') {
    const { summary, targetRole, includedExperienceIds, includedProjectIds, includedSkillIds, customBullets } = source.version
    content = { summary, targetRole, includedExperienceIds, includedProjectIds, includedSkillIds, customBullets, content: source.version.content }
  } else if (source.kind === 'template') {
    content = { ...emptyContent, content: ['## Summary', '## Experience', '## Education', '## Skills'].join('\n\n') }
  }

  const version: ResumeVersion = {
    ...(source.kind === 'duplicate' && { sections: source.version.sections, style: source.version.style }),
    ...content, id: crypto.randomUUID(), createdAt, versionNumber: 1, label: 'v1 — Initial version', templateId,
  }
  return {
    id: crypto.randomUUID(), title, templateId, createdAt, updatedAt: createdAt,
    isMaster: false, targetRole: version.targetRole, activeVersionId: version.id, versions: [version],
  }
}

export function selectVersion(resume: Resume, versionId: string, updatedAt: string) {
  const version = resume.versions.find(({ id }) => id === versionId)
  if (!version || resume.activeVersionId === version.id) return resume
  return { ...resume, activeVersionId: version.id, templateId: version.templateId, targetRole: version.targetRole, updatedAt }
}

export function appendVersion(
  resume: Resume, base: ResumeVersion, change: Pick<ResumeVersion, 'id' | 'createdAt' | 'content' | 'templateId' | 'style' | 'sections' | 'notes'>,
  reason: string,
) {
  const versionNumber = Math.max(0, ...resume.versions.map((version) => version.versionNumber)) + 1
  const version: ResumeVersion = {
    ...base, ...change, versionNumber, label: `v${versionNumber} — ${reason}`,
    summary: change.content === base.content ? base.summary : contentSummary(change.content),
    notes: change.notes,
  }
  return selectVersion({ ...resume, versions: [...resume.versions, version] }, version.id, version.createdAt)
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadResume(resume: Resume, version: ResumeVersion) {
  const safeName = resume.title.replace(/[<>:"/\\|?*]/g, '-').trim() || 'resume'
  const text = version.content.replace(/^##\s+/gm, '')
  downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${safeName}.txt`)
}
