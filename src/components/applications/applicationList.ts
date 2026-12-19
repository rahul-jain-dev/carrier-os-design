import type { TrackedApplication } from '../../data/applications'
import type { ApplicationStatus, ExperienceType, Resume, UploadedResume } from '../../types'

export const statuses: ApplicationStatus[] = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn']
export const workModes = { onsite: 'On-site', hybrid: 'Hybrid', remote: 'Remote' }
export const jobTypes: Record<ExperienceType, string> = {
  'full-time': 'Full-time', 'part-time': 'Part-time', internship: 'Internship', contract: 'Contract', freelance: 'Freelance',
}

export const columns = {
  company: 'Company', role: 'Job title', status: 'Status', location: 'Location', workMode: 'Work mode',
  appliedDate: 'Application date', next: 'Next date', resume: 'Submitted resume',
}

export type SortKey = keyof typeof columns
export type Sort = { key: SortKey; direction: 'asc' | 'desc' }

export const emptyFilters = { search: '', status: '', jobType: '', workMode: '', location: '', deadline: false }
export type Filters = typeof emptyFilters

export function localDate(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export function dateTime(value?: string) {
  if (!value) return NaN
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value + 'T00:00:00' : value).getTime()
}

export function dateLabel(value?: string) {
  const time = dateTime(value)
  return Number.isFinite(time) ? new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : value || '—'
}

function nextDate(app: TrackedApplication, now: Date) {
  const today = dateTime(localDate(now))
  const candidates = [
    ...(app.assessments?.length ? [] : [{ date: app.assessmentDate, label: 'Assessment' }]),
    ...(app.assessments ?? []).flatMap(item => [
      { date: item.date, label: item.name }, { date: item.dueDate, label: item.name + ' due' },
    ]),
    ...app.rounds.filter(round => round.status === 'scheduled' || round.status === 'rescheduled')
      .map(round => ({ date: round.scheduledAt, label: 'Interview' })),
    { date: app.deadline, label: 'Deadline' },
  ]
  return candidates.filter(item => dateTime(item.date) >= today).sort((a, b) => dateTime(a.date) - dateTime(b.date))[0]
}

export function resumeName(app: TrackedApplication, resumes: Resume[], uploads: UploadedResume[]) {
  if (app.uploadedResumeId) return uploads.find(file => file.id === app.uploadedResumeId)?.fileName ?? 'Unavailable upload'
  if (!app.resumeId) return ''
  const resume = resumes.find(item => item.id === app.resumeId)
  const version = resume?.versions.find(item => item.id === app.resumeVersionId)
  return resume ? resume.title + (version ? ' · v' + version.versionNumber : '') : 'Unavailable resume'
}

export function listApplications(apps: TrackedApplication[], resumes: Resume[], uploads: UploadedResume[], filters: Filters, sort: Sort) {
  const search = filters.search.trim().toLowerCase()
  const now = new Date()
  const today = dateTime(localDate(now))
  const rows = apps.filter(app =>
    [app.company, app.role, app.notes].some(value => value.toLowerCase().includes(search)) &&
    (!filters.status || app.status === filters.status) &&
    (!filters.jobType || (app.jobType ?? 'unknown') === filters.jobType) &&
    (!filters.workMode || (app.workMode || 'unknown') === filters.workMode) &&
    (!filters.location || app.location === filters.location) &&
    (!filters.deadline || dateTime(app.deadline) >= today))
    .map(app => ({ app, next: nextDate(app, now), resume: resumeName(app, resumes, uploads) }))

  return rows.sort((a, b) => {
    const value = (row: Row) => {
      switch (sort.key) {
        case 'next': return dateTime(row.next?.date) || ''
        case 'appliedDate': return dateTime(row.app.appliedDate) || ''
        case 'status': return statuses.indexOf(row.app.status)
        case 'resume': return row.resume
        default: return row.app[sort.key]
      }
    }
    const left = value(a)
    const right = value(b)
    if (left === '' || right === '') return Number(left === '') - Number(right === '')
    const order = typeof left === 'number' && typeof right === 'number'
      ? left - right : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' })
    return sort.direction === 'asc' ? order : -order
  })
}

export interface Row {
  app: TrackedApplication
  next?: { date?: string; label: string }
  resume: string
}
