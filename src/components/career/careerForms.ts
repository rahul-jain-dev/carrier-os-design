import type {
  Achievement, CareerPreferences, Certification, CustomCareerSection, Education, Experience,
  Hackathon, LanguageProficiency, LeadershipRole, PersonalInfo, Profile, ProfileLink, Project,
  Publication, Skill,
} from '../../types'

type Key<T> = Extract<keyof T, string>
type Option = { value: string; label: string }

export interface CareerField<T> {
  key: Key<T>
  label: string
  kind?: 'textarea' | 'list' | 'number' | 'checkbox' | 'select' | 'multiselect' | 'email' | 'url'
  options?: readonly Option[]
  required?: boolean
}

interface ListForm<T> {
  label: string
  blank: Omit<T, 'id'>
  fields: CareerField<T>[]
  identity: readonly Key<T>[]
}

export type ProfileList = {
  [K in keyof Profile]: Profile[K] extends { id: string }[] ? K : never
}[keyof Profile]

export type ProfileEntry<K extends ProfileList> = Profile[K][number]

function options(values: readonly string[]): Option[] {
  return values.map((value) => ({
    value,
    label: value.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' '),
  }))
}

const workModes = options(['onsite', 'hybrid', 'remote'])
const employmentTypes = options(['full-time', 'part-time', 'contract', 'freelance', 'internship'])
const leadershipFields: CareerField<LeadershipRole>[] = [
  { key: 'role', label: 'Role', required: true },
  { key: 'organization', label: 'Organization', required: true },
  { key: 'location', label: 'Location' },
  { key: 'startDate', label: 'Start date' },
  { key: 'endDate', label: 'End date' },
  { key: 'summary', label: 'Summary', kind: 'textarea' },
  { key: 'highlights', label: 'Highlights', kind: 'list' },
]
const leadershipBlank = { role: '', organization: '', location: '', startDate: '', endDate: '', summary: '', highlights: [] }

export const careerForms: { [K in ProfileList]: ListForm<ProfileEntry<K>> } = {
  education: {
    label: 'Education',
    identity: ['degree', 'institution'],
    blank: { institution: '', degree: '', fieldOfStudy: '', location: '', startDate: '', endDate: '' },
    fields: [
      { key: 'degree', label: 'Degree', required: true },
      { key: 'institution', label: 'Institution', required: true },
      { key: 'fieldOfStudy', label: 'Field of study' },
      { key: 'location', label: 'Location' },
      { key: 'startDate', label: 'Start date' },
      { key: 'endDate', label: 'End date' },
      { key: 'gpa', label: 'GPA' },
      { key: 'honors', label: 'Honors', kind: 'list' },
      { key: 'coursework', label: 'Coursework', kind: 'list' },
      { key: 'highlights', label: 'Highlights', kind: 'list' },
    ] satisfies CareerField<Education>[],
  },
  experiences: {
    label: 'Experience',
    identity: ['role', 'company'],
    blank: { role: '', company: '', location: '', startDate: '', endDate: null, isCurrent: false, summary: '', bullets: [], techStack: [] },
    fields: [
      { key: 'role', label: 'Role', required: true },
      { key: 'company', label: 'Company', required: true },
      { key: 'type', label: 'Employment type', kind: 'select', options: employmentTypes },
      { key: 'location', label: 'Location' },
      { key: 'workMode', label: 'Work mode', kind: 'select', options: workModes },
      { key: 'startDate', label: 'Start date' },
      { key: 'endDate', label: 'End date' },
      { key: 'isCurrent', label: 'Current role', kind: 'checkbox' },
      { key: 'summary', label: 'Summary', kind: 'textarea' },
      { key: 'bullets', label: 'Accomplishments', kind: 'list' },
      { key: 'techStack', label: 'Tech stack', kind: 'list' },
      { key: 'metrics', label: 'Metrics', kind: 'list' },
    ] satisfies CareerField<Experience>[],
  },
  projects: {
    label: 'Project',
    identity: ['name'],
    blank: { name: '', tagline: '', role: '', startDate: '', endDate: '', summary: '', highlights: [], techStack: [] },
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'tagline', label: 'Tagline' },
      { key: 'role', label: 'Role' },
      { key: 'status', label: 'Status', kind: 'select', options: options(['active', 'completed', 'archived']) },
      { key: 'startDate', label: 'Start date' },
      { key: 'endDate', label: 'End date' },
      { key: 'summary', label: 'Summary', kind: 'textarea' },
      { key: 'highlights', label: 'Highlights', kind: 'list' },
      { key: 'techStack', label: 'Tech stack', kind: 'list' },
      { key: 'metrics', label: 'Metrics', kind: 'list' },
      { key: 'repoUrl', label: 'Repository URL', kind: 'url' },
      { key: 'liveUrl', label: 'Live URL', kind: 'url' },
      { key: 'featured', label: 'Featured project', kind: 'checkbox' },
    ] satisfies CareerField<Project>[],
  },
  certifications: {
    label: 'Certification',
    identity: ['name', 'issuer'],
    blank: { name: '', issuer: '', issueDate: '' },
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'issuer', label: 'Issuer', required: true },
      { key: 'issueDate', label: 'Issue date' },
      { key: 'expiryDate', label: 'Expiry date' },
      { key: 'credentialId', label: 'Credential ID' },
      { key: 'credentialUrl', label: 'Credential URL', kind: 'url' },
    ] satisfies CareerField<Certification>[],
  },
  achievements: {
    label: 'Achievement',
    identity: ['title', 'issuer'],
    blank: { title: '', issuer: '', date: '', description: '' },
    fields: [
      { key: 'title', label: 'Title', required: true },
      { key: 'issuer', label: 'Issuer' },
      { key: 'category', label: 'Category', kind: 'select', options: options(['academic', 'engineering', 'competition', 'community']) },
      { key: 'date', label: 'Date' },
      { key: 'description', label: 'Description', kind: 'textarea' },
      { key: 'url', label: 'URL', kind: 'url' },
    ] satisfies CareerField<Achievement>[],
  },
  hackathons: {
    label: 'Hackathon',
    identity: ['name', 'organizer'],
    blank: { name: '', organizer: '', date: '', placement: '', projectName: '', summary: '', techStack: [] },
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'organizer', label: 'Organizer' },
      { key: 'date', label: 'Date' },
      { key: 'placement', label: 'Placement' },
      { key: 'projectName', label: 'Project name' },
      { key: 'teamSize', label: 'Team size', kind: 'number' },
      { key: 'summary', label: 'Summary', kind: 'textarea' },
      { key: 'techStack', label: 'Tech stack', kind: 'list' },
      { key: 'demoUrl', label: 'Demo URL', kind: 'url' },
    ] satisfies CareerField<Hackathon>[],
  },
  leadership: { label: 'Leadership role', identity: ['role', 'organization'], blank: leadershipBlank, fields: leadershipFields },
  volunteering: { label: 'Volunteer role', identity: ['role', 'organization'], blank: leadershipBlank, fields: leadershipFields },
  publications: {
    label: 'Publication or research',
    identity: ['title', 'publisher'],
    blank: { title: '', publisher: '', authors: [], date: '', description: '' },
    fields: [
      { key: 'title', label: 'Title', required: true },
      { key: 'publisher', label: 'Publisher or organization' },
      { key: 'authors', label: 'Authors', kind: 'list' },
      { key: 'date', label: 'Date' },
      { key: 'description', label: 'Description', kind: 'textarea' },
      { key: 'url', label: 'URL', kind: 'url' },
    ] satisfies CareerField<Publication>[],
  },
  languages: {
    label: 'Language',
    identity: ['language'],
    blank: { language: '' },
    fields: [
      { key: 'language', label: 'Language', required: true },
      { key: 'proficiency', label: 'Proficiency', kind: 'select', options: options(['Native', 'Fluent', 'Professional', 'Conversational', 'Basic']) },
    ] satisfies CareerField<LanguageProficiency>[],
  },
  links: {
    label: 'Link',
    identity: ['label'],
    blank: { label: '', url: '', platform: 'other' },
    fields: [
      { key: 'label', label: 'Label', required: true },
      { key: 'url', label: 'URL', kind: 'url', required: true },
      { key: 'platform', label: 'Platform', kind: 'select', options: [
        { value: 'github', label: 'GitHub' }, { value: 'linkedin', label: 'LinkedIn' },
        ...options(['portfolio', 'x', 'other']),
      ] },
    ] satisfies CareerField<ProfileLink>[],
  },
  customSections: {
    label: 'Custom section',
    identity: ['title'],
    blank: { title: '', content: '' },
    fields: [
      { key: 'title', label: 'Section title', required: true },
      { key: 'content', label: 'Content', kind: 'textarea' },
    ] satisfies CareerField<CustomCareerSection>[],
  },
}

export const skillForm: ListForm<Skill> = {
  label: 'Skill',
  identity: ['name'],
  blank: { name: '', status: 'acquired', evidenceIds: [] },
  fields: [
    { key: 'name', label: 'Name', required: true },
    { key: 'category', label: 'Category', kind: 'select', options: options([
      'Languages', 'Frontend', 'Backend', 'Databases & Caching', 'Cloud & DevOps',
      'Testing & Tooling', 'Architecture & Practices',
    ]) },
    { key: 'status', label: 'Status', kind: 'select', required: true, options: options(['acquired', 'learning']) },
    { key: 'proficiency', label: 'Proficiency', kind: 'select', options: options(['beginner', 'intermediate', 'advanced', 'expert']) },
    { key: 'yearsUsed', label: 'Years used', kind: 'number' },
    { key: 'lastUsed', label: 'Last used' },
    { key: 'targetRoleRelevance', label: 'Target role relevance', kind: 'select', options: options(['core', 'supporting', 'nice-to-have']) },
    { key: 'notes', label: 'Notes', kind: 'textarea' },
  ],
}

export const personalFields: CareerField<PersonalInfo>[] = [
  { key: 'fullName', label: 'Full name', required: true },
  { key: 'preferredName', label: 'Preferred name' },
  { key: 'email', label: 'Email', kind: 'email' },
  { key: 'phone', label: 'Phone' },
  { key: 'location', label: 'Location' },
  { key: 'yearsOfExperience', label: 'Years of experience', kind: 'number', required: true },
  { key: 'headline', label: 'Headline' },
  { key: 'availabilityStatus', label: 'Availability' },
]

export const preferenceFields: CareerField<CareerPreferences>[] = [
  { key: 'targetRoles', label: 'Target roles', kind: 'list' },
  { key: 'targetLevels', label: 'Target levels', kind: 'list' },
  { key: 'industries', label: 'Industries', kind: 'list' },
  { key: 'preferredLocations', label: 'Preferred locations', kind: 'list' },
  { key: 'minBaseSalaryUsd', label: 'Minimum base salary (USD)', kind: 'number', required: true },
  { key: 'targetBaseSalaryUsd', label: 'Target base salary (USD)', kind: 'number', required: true },
  { key: 'employmentTypes', label: 'Employment types', kind: 'multiselect', options: employmentTypes },
  { key: 'workModes', label: 'Work modes', kind: 'multiselect', options: workModes },
  { key: 'relocationOpen', label: 'Open to relocation', kind: 'checkbox' },
  { key: 'companySizes', label: 'Company sizes', kind: 'list' },
  { key: 'workAuthorization', label: 'Work authorization' },
  { key: 'availability', label: 'Availability' },
]

export type CareerFieldValue = string | boolean | string[]

export function parseField<T>(field: CareerField<T>, raw: CareerFieldValue) {
  if (field.kind === 'checkbox') return raw === true || /^(yes|true)$/i.test(String(raw))
  if (field.kind === 'multiselect') return raw
  const value = String(raw).trim()
  if (field.kind === 'list') return [...new Set(value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean))]
  if (field.kind === 'number') return value ? Number(value) : undefined
  if (field.kind === 'select') return field.options?.find((option) => option.value.toLowerCase() === value.toLowerCase())?.value
  return value
}

export function isWebUrl(value: string) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}
