import { sampleJobAnalysis } from '../../data/jobAnalysis'
import type { Skill, WorkMode } from '../../types'

export type JobInput = Pick<typeof sampleJobAnalysis, 'company' | 'jobTitle' | 'jobUrl' | 'rawDescription'>

export const emptyInput: JobInput = { company: '', jobTitle: '', jobUrl: '', rawDescription: '' }
export const unspecified = 'Not specified in JD'

export const listFields = {
  coreResponsibilities: 'Responsibilities',
  requiredQualifications: 'Required qualifications',
  preferredQualifications: 'Preferred qualifications',
  requiredSkills: 'Required skills',
  preferredSkills: 'Preferred skills',
}
export const detailFields = {
  experienceRange: 'Experience requirements',
  educationRequirement: 'Educational eligibility',
  graduationBatch: 'Graduation batch eligibility',
  location: 'Location',
  workMode: 'Work mode',
  salaryRange: 'Compensation',
  applicationDeadline: 'Application deadline',
}

type ListField = keyof typeof listFields
type DetailField = keyof typeof detailFields
export type Extraction = Record<ListField, string[]> & Record<DetailField, string> & { workMode: WorkMode | '' }
export type Analysis = JobInput & { id: string; analyzedAt: string; extraction: Extraction }

export function blankFields(): Extraction {
  return {
    coreResponsibilities: [], requiredQualifications: [], preferredQualifications: [],
    requiredSkills: [], preferredSkills: [], experienceRange: '', educationRequirement: '',
    graduationBatch: '', location: '', workMode: '', salaryRange: '', applicationDeadline: '',
  }
}

export function splitItems(value: string, skills = false) {
  const lines = value.split(skills ? /[,;\n]/ : /\n/).map(line => line.trim().replace(/^[-*•]\s*/, ''))
  return [...new Set(lines.filter(line => line && line !== unspecified))]
}

export function splitQualification(value: string) {
  return splitItems(value.replace(/\s+and\s+/gi, ',').replace(/\.$/, ''), true)
}

const sample = sampleJobAnalysis
export const sampleInput: JobInput = {
  company: sample.company, jobTitle: sample.jobTitle, jobUrl: sample.jobUrl, rawDescription: sample.rawDescription,
}

function sampleFields(): Extraction {
  const job = sample.structuredExtraction
  return {
    ...blankFields(),
    coreResponsibilities: job.coreResponsibilities,
    requiredQualifications: sample.requiredQualifications.map(item => item.text),
    preferredQualifications: sample.preferredQualifications.map(item => item.text),
    requiredSkills: job.requiredSkills ?? [],
    preferredSkills: job.preferredSkills ?? [],
    experienceRange: job.experienceRange ?? '',
    educationRequirement: job.educationRequirement ?? '',
    location: job.location,
    workMode: job.workMode,
    salaryRange: job.salaryRange ?? '',
    applicationDeadline: job.applicationDeadline ?? '',
  }
}

// Keep names such as Go, Java, C++ and Node.js distinct from longer words.
export function mentions(text: string, term: string) {
  if (!term || term.length > text.length) return false
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp('(?:^|[^\\w+#])' + escaped + '(?![\\w+#])', 'i').test(text)
}

export function skillName(skill: Skill) {
  return skill.name.split(/ & | \(/)[0].trim()
}

const labels = { ...listFields, ...detailFields }
const headings: [keyof Extraction, RegExp][] = [
  ['coreResponsibilities', /^(?:key responsibilities|what you(?: will|'ll) do|duties)$/i],
  ['requiredQualifications', /^(?:required|(?:(?:minimum|required|basic) )?(?:requirements|qualifications|must[- ]haves?))$/i],
  ['preferredQualifications', /^(?:preferred|nice[- ]to[- ]haves?|bonus|preferred requirements)$/i],
  ['requiredSkills', /^(?:skills|technical skills|tech stack|skills required)$/i],
  ['preferredSkills', /^(?:optional skills|skills preferred)$/i],
  ['experienceRange', /^(?:experience|years of experience|experience required)$/i],
  ['educationRequirement', /^(?:education|degree|education(?:al)? requirements?)$/i],
  ['graduationBatch', /^(?:(?:graduation )?(?:batch|year of graduation)|graduation year|class of)$/i],
  ['location', /^job location$/i],
  ['workMode', /^(?:work arrangement|work model|work type)$/i],
  ['salaryRange', /^(?:base )?(?:salary(?: range)?|pay)$/i],
  ['applicationDeadline', /^(?:deadline|apply by|last date to apply)$/i],
]

export function extractJob(description: string, skills: Skill[]): Extraction {
  if (description.trim() === sample.rawDescription.trim()) return sampleFields()

  const fields = blankFields()
  let section: keyof Extraction | undefined
  for (const raw of description.split(/\r?\n/)) {
    const line = raw.trim().replace(/^(?:#+|[-*•])\s+/, '').replaceAll('**', '')
    if (!line) continue
    const [label, ...rest] = line.split(':')
    const name = label.trim().toLowerCase()
    const heading = headings.find(([key, pattern]) =>
      labels[key].toLowerCase() === name || pattern.test(name))
    if (heading) section = heading[0]
    else if (rest.length || /^(about|benefits|how to apply)\b/i.test(line)) section = undefined
    const value = heading ? rest.join(':').trim() : line
    if (!value || value === unspecified) continue

    if (section && section in listFields) {
      const key = section as ListField
      const items = splitItems(value, key.endsWith('Skills'))
      for (const item of items) if (!fields[key].includes(item)) fields[key].push(item)
    } else if (section && section !== 'workMode') {
      fields[section as Exclude<DetailField, 'workMode'>] = value
      section = undefined
    } else if (/\b(?:preferred|nice to have)\b/i.test(value)) {
      fields.preferredQualifications.push(value)
    } else if (/\b(?:must|requires?|required|experience with|proficient in|knowledge of|looking for|seeking)\b/i.test(value)) {
      fields.requiredQualifications.push(value)
    }
    if (section === 'workMode') section = undefined
  }

  const mode = (description.match(/\bwork (?:mode|model|arrangement|type):\s*(remote|hybrid|on[- ]?site)\b/i)?.[1]
    ?? description.match(/\b(remote|hybrid|on[- ]?site)\b/i)?.[0])?.toLowerCase()
  fields.workMode = mode === 'hybrid' || mode === 'remote' ? mode : mode ? 'onsite' : ''
  fields.experienceRange ||= description.match(/\b(?:(?:up to|at most|maximum)\s+)?\d+(?:\.\d+)?(?:\s*(?:[-–]|to)\s*\d+)?\+?\s*(?:years?|yrs?)\b[^\n.]*/i)?.[0] ?? ''
  fields.educationRequirement ||= description.match(/\b(?:bachelor(?:['’]s)?|master['’]s|master of|phd|b\.tech)\b[^\n,;]*/i)?.[0] ?? ''
  fields.graduationBatch ||= description.match(/(?:class of|batch of|graduating in)\s+(?:19|20)\d{2}/i)?.[0] ?? ''
  fields.applicationDeadline ||= description.match(/\bapply by\s+([^\n]+)/i)?.[1] ?? ''

  // Only infer named skills from requirement text, never from the candidate alone.
  const names = new Set([...sample.structuredExtraction.techStack, ...skills.map(skillName)])
  for (const kind of ['required', 'preferred'] as const) {
    const list = fields[kind === 'required' ? 'requiredSkills' : 'preferredSkills']
    if (list.length) continue
    const requirements = fields[kind === 'required' ? 'requiredQualifications' : 'preferredQualifications']
    const text = requirements.join('\n')
    for (const requirement of requirements) {
      const terms = splitQualification(requirement)
      if (terms.length > 1 && terms.every(term => /^[\w+#.-]+$/.test(term))) {
        for (const term of terms) if (!list.includes(term)) list.push(term)
      }
    }
    for (const name of names) {
      if (mentions(text, name) && !list.some(term => term.toLowerCase() === name.toLowerCase())) list.push(name)
    }
  }
  return fields
}
