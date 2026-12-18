import type { Profile, ResumeVersion, Skill } from '../types'

type Selection = Pick<ResumeVersion, 'summary' | 'targetRole' | 'includedExperienceIds' | 'includedProjectIds' | 'includedSkillIds' | 'customBullets'>

function section(title: string, items: string[]) {
  return items.length ? `## ${title}\n${items.join('\n\n')}` : ''
}

const join = (parts: (string | undefined | null)[]) => parts.filter(Boolean).join(' · ')
const bullet = (text: string) => `- ${text}`

export function resumeFromProfile(profile: Profile, skills: Skill[], selection: Selection, includeProfileDetails = false): string {
  const { personalInfo } = profile
  const experiences = selection.includedExperienceIds.flatMap((id) => profile.experiences.filter((entry) => entry.id === id))
  const projects = selection.includedProjectIds.flatMap((id) => profile.projects.filter((entry) => entry.id === id))
  const skillNames = selection.includedSkillIds.flatMap((id) => skills.filter((skill) => skill.id === id).map((skill) => skill.name))
  const roleText = (role: Profile['leadership'][number]) => [
    join([role.role, role.organization, role.startDate, role.endDate]), role.summary, ...role.highlights.map(bullet),
  ].filter(Boolean).join('\n')

  return [
    personalInfo.fullName,
    selection.targetRole || personalInfo.headline,
    join([personalInfo.location, personalInfo.email, personalInfo.phone]),
    section('Summary', selection.summary ? [selection.summary] : []),
    section('Experience', experiences.map((entry) => [
      join([entry.role, entry.company, entry.startDate, entry.isCurrent ? 'Present' : entry.endDate]),
      entry.summary,
      ...(selection.customBullets?.[entry.id] ?? entry.bullets).map(bullet),
    ].filter(Boolean).join('\n'))),
    section('Projects', projects.map((entry) => [
      join([entry.name, entry.role]), entry.summary, ...entry.highlights.map(bullet),
    ].filter(Boolean).join('\n'))),
    section('Skills', skillNames.length ? [skillNames.join(', ')] : []),
    ...(includeProfileDetails ? [
      section('Education', profile.education.map((entry) =>
        join([entry.degree, entry.fieldOfStudy, entry.institution, entry.endDate]))),
      section('Certifications', profile.certifications.map((entry) => join([entry.name, entry.issuer]))),
      section('Achievements', profile.achievements.map((entry) => join([entry.title, entry.issuer, entry.description]))),
      section('Hackathons', profile.hackathons.map((entry) => join([entry.name, entry.placement, entry.summary]))),
      section('Leadership', profile.leadership.map(roleText)),
      section('Volunteering', profile.volunteering.map(roleText)),
      section('Publications and Research', profile.publications.map((entry) =>
        join([entry.title, entry.authors.join(', '), entry.publisher, entry.date, entry.url]))),
      section('Languages', profile.languages.map((entry) => join([entry.language, entry.proficiency]))),
      section('Links', profile.links.map((entry) => `${entry.label}: ${entry.url}`)),
      ...profile.customSections.map((entry) => section(entry.title, entry.content ? [entry.content] : [])),
    ] : []),
  ].filter(Boolean).join('\n\n')
}

export function profileSelection(profile: Profile, skills: Skill[]): Selection {
  return {
    summary: profile.summary,
    targetRole: profile.preferences.targetRoles[0] || profile.personalInfo.headline,
    includedExperienceIds: profile.experiences.map(({ id }) => id),
    includedProjectIds: profile.projects.map(({ id }) => id),
    includedSkillIds: skills.filter(({ status }) => status === 'acquired').map(({ id }) => id),
  }
}
