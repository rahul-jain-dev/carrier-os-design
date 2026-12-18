import type { CareerData } from '../../store/AppDataContext'
import { careerForms, isWebUrl, parseField, skillForm, type CareerField, type ProfileList } from '../career/careerForms'

type Section = ProfileList | 'skills'
export type ImportValues = Record<string, unknown>
export type ReviewDecision = 'pending' | 'approved' | 'rejected'
export interface ImportItem {
  id: string
  section: Section
  values: ImportValues
  decision: ReviewDecision
}

const sections: { section: Section; headings: string[]; detail?: string }[] = [
  { section: 'experiences', headings: ['experience', 'work experience', 'employment', 'internship', 'internships'], detail: 'summary' },
  { section: 'education', headings: ['education'], detail: 'highlights' },
  { section: 'projects', headings: ['project', 'projects'], detail: 'summary' },
  { section: 'skills', headings: ['skill', 'skills', 'technical skills'], detail: 'notes' },
  { section: 'certifications', headings: ['certification', 'certifications'] },
  { section: 'achievements', headings: ['achievement', 'achievements', 'awards'], detail: 'description' },
  { section: 'hackathons', headings: ['hackathon', 'hackathons'], detail: 'summary' },
  { section: 'leadership', headings: ['leadership', 'leadership role'], detail: 'summary' },
  { section: 'volunteering', headings: ['volunteer role', 'volunteering'], detail: 'summary' },
  { section: 'publications', headings: ['publication', 'publications', 'research', 'publications and research'], detail: 'description' },
  { section: 'languages', headings: ['language', 'languages'] },
  { section: 'links', headings: ['link', 'links'] },
  { section: 'customSections', headings: ['custom section', 'custom sections'], detail: 'content' },
]

export const importExample = [
  'Experience: Role | Company',
  'Summary: Describe the work in your own words.',
  '',
  'Project: Project name',
  'Summary: Describe what you built.',
  '',
  'Skill: Skill name',
].join('\n')

export const importPrompt = `Extract only information stated in the career history I provide. Use one entry per heading and blank lines between entries. Use "Experience: Role | Company", "Internship: Role | Company", "Education: Degree | Institution", "Project: Name", "Skill: Name", or another matching section heading. Put details on separate labeled lines, such as "Summary:", "Start date:", or "Location:". Leave missing details blank. Preserve my wording and do not guess skills, dates, or metrics.\n\n${importExample}`

export function importForm(section: Section) {
  const form = section === 'skills' ? skillForm : careerForms[section]
  const fields: CareerField<ImportValues>[] = form.fields.map((field) => ({
    ...field, required: field.key === 'status' ? false : field.required,
  }))
  return { ...form, fields }
}

const normalize = (value: unknown) => String(value ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase()

export function itemTitle(section: Section, entry: ImportValues) {
  return importForm(section).identity.map((key) => String(entry[key] ?? '').trim()).filter(Boolean).join(' · ')
}

export function itemDetails(section: Section, entry: ImportValues) {
  return importForm(section).fields
    .map(({ key, label }) => ({
      label,
      value: Array.isArray(entry[key]) ? entry[key].join('\n')
        : typeof entry[key] === 'boolean' ? (entry[key] ? 'Yes' : 'No') : String(entry[key] ?? ''),
    }))
    .filter(({ value }) => value !== '')
}

export function validateImportItem(item: ImportItem) {
  for (const field of importForm(item.section).fields) {
    const value = item.values[field.key]
    if (field.required && !String(value ?? '').trim()) return `Enter ${field.label.toLowerCase()} before approving.`
    if (field.kind === 'url' && typeof value === 'string' && value && !isWebUrl(value)) {
      return `${field.label} must start with http:// or https://.`
    }
  }
}

export function parseCareerImport(text: string) {
  const items: ImportItem[] = []
  let active: (typeof sections)[number] | undefined
  let current: ImportItem | undefined
  let isInternship = false
  let skippedLines = 0

  function add(title: string) {
    if (!active || !title.trim()) return
    const form = importForm(active.section)
    const values: ImportValues = {}
    if (isInternship) values.type = 'internship'
    const separators = active.section === 'experiences' ? /\s*\|\s*|\s+(?:at|[–—-])\s+/i : /\s*\|\s*|\s+[–—-]\s+/
    const delimiter = (active.section === 'links' ? /\s*\|\s*/ : separators).exec(title)
    const columns = delimiter && (form.identity.length > 1 || active.section === 'links')
      ? [title.slice(0, delimiter.index), title.slice(delimiter.index + delimiter[0].length)]
      : [title]
    form.identity.forEach((key, index) => {
      if (columns[index]) values[key] = columns[index].trim()
    })
    if (active.section === 'links' && columns[1]) values.url = columns[1].trim()
    current = { id: crypto.randomUUID(), section: active.section, values, decision: 'pending' }
    items.push(current)
  }

  for (const sourceLine of text.split(/\r?\n/)) {
    const line = sourceLine.trim().replace(/^#{1,6}\s+/, '').replace(/\*\*/g, '').trim()
    if (!line) {
      current = undefined
      continue
    }

    const colon = line.indexOf(':')
    const label = (colon < 0 ? line : line.slice(0, colon)).trim()
    const content = colon < 0 ? '' : line.slice(colon + 1).trim()
    const heading = sections.find(({ headings }) => headings.includes(normalize(label)))
    if (heading) {
      active = heading
      current = undefined
      isInternship = normalize(label).startsWith('internship')
      if (active.section === 'skills' && content) content.split(',').forEach(add)
      else add(content)
      continue
    }

    const plain = line.replace(/^[-*•]\s+/, '')
    if (!active) {
      skippedLines++
      continue
    }

    const field = colon >= 0 && importForm(active.section).fields.find((entry) => normalize(entry.label) === normalize(label))
    if (field) {
      if (!current) {
        const values: ImportValues = {}
        if (isInternship) values.type = 'internship'
        current = { id: crypto.randomUUID(), section: active.section, values, decision: 'pending' }
        items.push(current)
      }
      const parsed = parseField(field, content)
      if (parsed !== undefined && !(typeof parsed === 'number' && (!Number.isFinite(parsed) || parsed < 0))) {
        current.values[field.key] = parsed
      } else {
        skippedLines++
      }
    } else if (!current || active.section === 'skills') {
      if (active.section === 'skills') plain.split(',').forEach(add)
      else add(plain)
    } else if (active.detail) {
      const prior = current.values[active.detail]
      const detailField = importForm(active.section).fields.find(({ key }) => key === active?.detail)
      current.values[active.detail] = detailField?.kind === 'list'
        ? [...(Array.isArray(prior) ? prior : []), plain]
        : [prior, plain].filter(Boolean).join('\n')
    } else {
      skippedLines++
    }
  }

  return { items, skippedLines }
}

type Entry = ImportValues & { id: string }
export type ConflictAction = 'keep' | 'replace' | 'both'
export interface ImportConflict {
  incoming: ImportItem
  matches: Entry[]
}

export type Resolution = {
  action: ConflictAction
  existingId: string
  signature: string
}

export function conflictSignature(conflict: ImportConflict) {
  return JSON.stringify(conflict.matches)
}

function matchingEntries(current: CareerData, item: ImportItem) {
  const entries = item.section === 'skills' ? current.skills : current.profile[item.section]
  const keys: readonly string[] = importForm(item.section).identity
  return entries.filter((entry) => keys.every((key) => normalize(Reflect.get(entry, key)) === normalize(item.values[key])))
    .map((entry) => ({ ...entry }))
}

function applyEntry(current: CareerData, item: ImportItem, existingId?: string): CareerData {
  const section = item.section
  const existing = section === 'skills' ? current.skills : current.profile[section]
  if (existingId) {
    const entries = existing.map((entry) => entry.id === existingId ? { ...entry, ...item.values, id: existingId } : entry)
    if (section === 'skills') return { ...current, skills: entries as CareerData['skills'] }
    return { ...current, profile: { ...current.profile, [section]: entries } }
  }

  const entry = { ...importForm(section).blank, ...item.values, id: item.id }
  if (section === 'skills') return { ...current, skills: [...current.skills, entry as CareerData['skills'][number]] }
  return { ...current, profile: { ...current.profile, [section]: [...existing, entry] } }
}

export function planCareerImport(base: CareerData, items: ImportItem[], resolutions: Record<string, Resolution>) {
  let career = base
  let saved = 0
  for (const item of items) {
    if (item.decision !== 'approved') continue
    const matches = matchingEntries(career, item)
    if (matches.length) {
      const conflict = { incoming: item, matches }
      const resolution = resolutions[item.id]
      if (!resolution || resolution.signature !== conflictSignature(conflict)
        || !matches.some(({ id }) => id === resolution.existingId)) return { conflict, career, saved }
      if (resolution.action === 'keep') continue
      career = applyEntry(career, item, resolution.action === 'replace' ? resolution.existingId : undefined)
    } else {
      career = applyEntry(career, item)
    }
    saved++
  }
  return { conflict: undefined, career, saved }
}
