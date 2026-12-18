import { readResumeContent } from '../ResumeDocument'

export interface ResumeSection {
  heading: string
  entries: string[]
  visible?: boolean
  order?: number
}

export interface Entry {
  heading: string
  text: string
  index: number
}

export function sectionsFromText(text: string): ResumeSection[] {
  const { header, sections } = readResumeContent(text)
  const result: ResumeSection[] = []
  if (header.length) {
    const intro = text.split(/^##\s/m, 1)[0].trim()
    result.push({ heading: '', entries: intro.split(/\r?\n\s*\r?\n/) })
  }
  for (const { heading, lines } of sections) {
    result.push({ heading, entries: lines.join('\n').trim().split(/\n\s*\n/) })
  }
  return result
}

export function visibleEntries(content: ResumeSection[]): Entry[] {
  return content.map((section, index) => ({ ...section, order: section.order ?? index }))
    .filter((section) => section.visible !== false)
    .sort((a, b) => a.order - b.order)
    .flatMap(({ heading, entries }) => (entries.length ? entries : ['']).map((text, index) => ({
      heading, text, index,
    })))
}
