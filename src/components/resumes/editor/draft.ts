import type { ResumeVersion } from '../../../types'
import type { ResumeStyle } from '../render/ResumeRenderer'
import { sectionsFromText, type ResumeSection } from '../render/sections'

export const headings = ['', 'Summary', 'Experience', 'Education', 'Projects', 'Skills', 'Certifications',
  'Achievements', 'Hackathons', 'Leadership', 'Volunteering', 'Publications and Research', 'Languages', 'Links']

export interface Draft {
  sections: ResumeSection[]
  style: ResumeStyle
  templateId: string
}

export function loadDraft(version: ResumeVersion): Draft {
  const sections = version.sections ?? sectionsFromText(version.content)
  return {
    sections: sections.map((section, index) => ({ ...section, order: section.order ?? index }))
      .sort((a, b) => a.order - b.order)
      .map(({ heading, entries, visible }) => ({ heading, entries, visible })),
    templateId: version.templateId,
    style: version.style ?? {
      fontFamily: 'var(--font-sans)', fontSize: 10.5, accentColor: 'navy',
      margins: 16, spacing: 9, pageSize: 'A4', pageMode: 'multi',
    },
  }
}

export function visibleText(sections: ResumeSection[]) {
  return sections.filter((section) => section.visible !== false).map(({ heading, entries }) => {
    const prefix = heading ? '## ' + heading + '\n' : ''
    return prefix + entries.join('\n\n')
  }).join('\n\n')
}

export function updateSection(sections: ResumeSection[], index: number, changes: Partial<ResumeSection>) {
  return sections.map((section, i) => i === index ? { ...section, ...changes } : section)
}
