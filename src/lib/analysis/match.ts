import type { Profile, Resume, Skill } from '../../types'
import { getActiveVersion } from '../../components/resumes/resumeModel'
import { sectionsFromText, visibleEntries } from '../../components/resumes/render/sections'
import { mentions, skillName, splitQualification, type Extraction } from './extract'

export const groupTitles = {
  matches: 'Matching qualifications',
  gaps: 'Qualification gaps',
  content: 'Resume content gaps',
  evidence: 'Missing supporting evidence',
  presentation: 'Presentation gaps',
  eligibility: 'Eligibility mismatches',
  preferences: 'Career preference mismatches',
}

type Evidence = { title: string; to: string; entryTitle?: string }
type Finding = { title: string; explanation: string; sources: Evidence[] }
export type Findings = Record<keyof typeof groupTitles, Finding[]>

function career(section: string, title: string, entryTitle?: string): Evidence {
  return { title, to: '/app/career#' + section, entryTitle }
}

function entries(profile: Profile) {
  return [
    ...profile.experiences.map(item => ({
      id: item.id,
      source: career(item.type === 'internship' ? 'internships' : 'experience', item.role + ' at ' + item.company, item.role),
      text: [item.summary, ...item.bullets, ...item.techStack],
    })),
    ...profile.projects.map(item => ({
      id: item.id,
      source: career('projects', item.name, item.name),
      text: [item.summary, ...item.highlights, ...item.techStack],
    })),
    ...profile.hackathons.map(item => ({
      id: item.id,
      source: career('hackathons', item.name, item.name), text: [item.summary, ...item.techStack],
    })),
    ...profile.certifications.map(item => ({
      id: item.id,
      source: career('certifications', item.name, item.name), text: [item.name],
    })),
    ...profile.education.map(item => ({
      id: item.id,
      source: career('education', item.institution, item.institution),
      text: [item.degree, item.fieldOfStudy, ...item.coursework ?? []],
    })),
    ...profile.achievements.map(item => ({
      id: item.id,
      source: career('achievements', item.title, item.title), text: [item.title, item.description],
    })),
    ...profile.leadership.map(item => ({
      id: item.id,
      source: career('leadership', item.role, item.role), text: [item.role, item.summary, ...item.highlights],
    })),
  ]
}

// Specific tools can demonstrate a broader requirement. The reverse is not sufficient.
const examples = new Map([
  ['relational databases', ['PostgreSQL', 'SQLite', 'MySQL']],
  ['automated browser testing', ['Playwright', 'Selenium', 'Cypress']],
  ['distributed tracing', ['distributed request tracer', 'OpenTelemetry']],
  ['websocket', ['WebSockets']],
])

export function evidenceTerms(name: string) {
  return [name, ...examples.get(name.toLowerCase()) ?? []]
}

function findProof(name: string, skill: Skill | undefined, records: ReturnType<typeof entries>) {
  const terms = evidenceTerms(name)
  for (const term of terms) {
    const proof = records.filter(record => record.text.some(text => mentions(text, term)))
    if (!proof.length) continue
    const excerpt = proof[0].text.find(text => text.length > term.length && !text.includes('%') && mentions(text, term))
    const explanation = excerpt ? '“' + excerpt + '”' : 'Your career history explicitly lists ' + term + '.'
    return { explanation, sources: proof.slice(0, 2).map(record => record.source) }
  }
  const linked = records.filter(record => skill?.evidenceIds.includes(record.id))
  return { explanation: 'You linked this skill to these entries in My Career.',
    sources: linked.slice(0, 2).map(record => record.source) }
}

function checkEligibility(job: Extraction, profile: Profile, groups: Findings) {
  const years = profile.personalInfo.yearsOfExperience
  const range = job.experienceRange.match(/(\d+(?:\.\d+)?)\+?(?:\s*(?:-|–|to)\s*(\d+(?:\.\d+)?))?\s*(?:years?|yrs?)\b/i)
  if (range) {
    const upperOnly = /up to|maximum|at most/i.test(job.experienceRange)
    const min = upperOnly ? 0 : Number(range[1])
    const max = upperOnly ? Number(range[1]) : Number(range[2] ?? Infinity)
    const meets = years >= min && years <= max
    groups[meets ? 'matches' : 'eligibility'].push({
      title: 'Overall experience · ' + (upperOnly ? 'up to ' : '') + range[0],
      explanation: 'Your profile lists ' + years + ' years in total. Check any role-specific requirements separately.',
      sources: [career('personal', 'Personal information')],
    })
  }

  const education = profile.education
  const sources = education.map(item => career('education',
    [item.degree, item.institution, item.endDate.slice(0, 4)].filter(Boolean).join(' · '), item.institution))
  const batch = job.graduationBatch
  const yearsListed: string[] = batch.match(/\b(?:19|20)\d{2}\b/g) ?? []
  if (yearsListed.length) {
    const index = education.findIndex(item => {
      const year = item.endDate.slice(0, 4)
      if (!year) return false
      if (yearsListed.length === 2 && /[-–]| to /i.test(batch)) return year >= yearsListed[0] && year <= yearsListed[1]
      if (/later|onward|\+|or after/i.test(batch)) return year >= yearsListed[0]
      if (/earlier|or before/i.test(batch)) return year <= yearsListed[0]
      if (/after/i.test(batch)) return year > yearsListed[0]
      if (/before/i.test(batch)) return year < yearsListed[0]
      return yearsListed.includes(year)
    })
    const found = index >= 0
    groups[found ? 'matches' : sources.length ? 'eligibility' : 'evidence'].push({
      title: 'Graduation batch · ' + batch,
      explanation: found ? 'Your graduation year is in the listed batch.' : 'No recorded graduation year falls in the listed batch.',
      sources: found ? [sources[index]] : sources,
    })
  }
  const degree = job.educationRequirement
  if (degree) {
    const normalize = (text: string) => text.toLowerCase().replace(/['’]s\b|\bdegree\b|[.]/g, '').trim()
    const requirement = normalize(degree)
    const index = education.findIndex(item => {
      const name = normalize(item.degree)
      const field = normalize(item.fieldOfStudy)
      return [name, name.split(' of ')[0]].some(level => level && (requirement === level ||
        (field && requirement === level + ' in ' + field)))
    })
    const missingLevel = /\b(master|phd|doctorate|bachelor)\b/.exec(requirement)
    const mismatch = missingLevel && sources.length && !education.some(item =>
      normalize(item.degree).includes(missingLevel[0])) && !/\bor\b/.test(requirement)
    groups[index >= 0 ? 'matches' : mismatch ? 'eligibility' : 'evidence'].push({
      title: degree,
      explanation: index >= 0 ? 'Your education lists this qualification.' : 'Your education does not confirm this requirement. Check accepted equivalents.',
      sources: index >= 0 ? [sources[index]] : sources,
    })
  }
}

function checkPreferences(job: Extraction, prefs: Profile['preferences'], groups: Findings) {
  const sources = [career('preferences', 'Career preferences')]
  if (job.workMode && prefs.workModes.length && !prefs.workModes.includes(job.workMode)) {
    groups.preferences.push({ title: 'Work mode · ' + job.workMode,
      explanation: 'Your preferred work modes are ' + prefs.workModes.join(', ') + '.', sources })
  }
  if (job.workMode !== 'remote' && job.location && prefs.preferredLocations.length &&
    !prefs.preferredLocations.some(place => mentions(place, job.location) || mentions(job.location, place))) {
    groups.preferences.push({ title: job.location,
      explanation: 'Your preferred locations are ' + prefs.preferredLocations.join(', ') + '.', sources })
  }
  const pay = job.salaryRange
  if (/\$|\bUSD\b/i.test(pay) && !/hour|month|week|\/hr|\/mo|CAD|AUD|\+/i.test(pay)) {
    const amounts = Array.from(pay.replaceAll(',', '').matchAll(/(\d+(?:\.\d+)?)\s*(k)?/gi),
      match => Number(match[1]) * (match[2] ? 1000 : 1))
    const top = Math.max(...amounts)
    if (top >= 10000 && top < prefs.minBaseSalaryUsd) {
      groups.preferences.push({ title: pay,
        explanation: 'The listed pay falls below your minimum annual base of $' + prefs.minBaseSalaryUsd.toLocaleString('en-US') + '.', sources })
    }
  }
}

export function compareJob(job: Extraction, profile: Profile, skills: Skill[], resumes: Resume[]): Findings {
  const groups: Findings = { matches: [], gaps: [], content: [], evidence: [], presentation: [], eligibility: [], preferences: [] }
  const records = entries(profile)
  const supported = new Map<string, Evidence>()
  const checked = new Set<string>()

  for (const kind of ['Required', 'Preferred']) {
    const names = kind === 'Required' ? job.requiredSkills : job.preferredSkills
    const qualifications = kind === 'Required' ? job.requiredQualifications : job.preferredQualifications
    for (const name of [...names, ...qualifications]) {
      const key = name.toLowerCase()
      if (checked.has(key)) continue
      checked.add(key)
      const title = kind + ' · ' + name
      const skill = skills.find(item => [item.name, skillName(item)].some(label => label.toLowerCase() === key))
      const { explanation, sources } = findProof(name, skill, records)
      if (skill?.status === 'learning') {
        groups.gaps.push({ title, explanation: 'This skill is still marked as learning in My Career.',
          sources: [career('skills', skill.name, skill.name)] })
      } else if (sources.length) {
        groups.matches.push({ title, explanation, sources })
        supported.set(name, sources[0])
      } else if (skill) {
        groups.evidence.push({ title, explanation: 'Listed in Skills without a supporting example in My Career.',
          sources: [career('skills', skill.name, skill.name)] })
      } else if (qualifications.includes(name) && names.some(term => supported.has(term) && mentions(name, term))) {
        // Individual skill mentions cannot establish an entire compound qualification.
        const related = names.filter(term => mentions(name, term) && supported.has(term))
        if (splitQualification(key).every(part => names.some(term => term.toLowerCase() === part))) continue
        groups.evidence.push({ title, explanation: 'Evidence covers ' + related.join(', ') + '. Review the full wording for any additional conditions.',
          sources: [...new Set(related.map(term => supported.get(term)!))].slice(0, 2) })
      } else {
        groups.gaps.push({ title, explanation: 'No direct mention in My Career. Check for equivalent wording before adding anything.', sources: [] })
      }
    }
  }

  for (const resume of resumes) {
    const version = getActiveVersion(resume)
    if (!version) continue
    const content = visibleEntries(version.sections ?? sectionsFromText(version.content))
    const resumeLink = { title: resume.title, to: '/app/resumes/' + resume.id }
    const absent: string[] = []
    const listed: string[] = []
    for (const name of supported.keys()) {
      const terms = evidenceTerms(name)
      const locations = content.filter(entry => terms.some(term => mentions(entry.text, term)))
      if (!locations.length) absent.push(name)
      else if (locations.every(entry => /^(skills|summary|technical skills)$/i.test(entry.heading))) listed.push(name)
    }
    for (const terms of [absent, listed]) {
      if (!terms.length) continue
      const missing = terms === absent
      groups[missing ? 'content' : 'presentation'].push({
        title: terms.join(', '),
        explanation: missing ? 'Your profile supports these terms, but they are absent from this resume.'
          : 'Only the summary or skills section mentions these terms. Consider showing how you used them.',
        sources: [resumeLink, ...new Set(terms.map(name => supported.get(name)!))],
      })
    }
  }
  checkEligibility(job, profile, groups)
  checkPreferences(job, profile.preferences, groups)
  return groups
}
