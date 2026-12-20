import type { Profile, Resume, Skill } from '../../types'
import { visibleText, type Draft } from '../../components/resumes/editor/draft'
import { appendVersion, createResume } from '../../components/resumes/resumeModel'
import { mentions, skillName, type Analysis } from './extract'
import { jobTerms, type EditableChoice } from './resumeFinder'
import { evidenceTerms } from './match'

export interface Suggestion {
  section: string
  sectionIndex: number
  entryIndex: number
  original: string
  proposed: string
  reason: string
  evidence: string[]
  status: 'Pending' | 'Accepted' | 'Rejected'
  skills?: boolean
}

export function suggestChanges(job: Analysis, draft: Draft, profile: Profile, skills: Skill[]) {
  const suggestions: Suggestion[] = []
  const { skills: requested, keywords } = jobTerms(job)
  const terms = [...requested, ...keywords]
  const { sections } = draft
  const history = [
    ...profile.experiences.map(item => ({
      title: item.role + ' at ' + item.company, heading: 'Experience', key: item.company,
      header: [item.role, item.company, item.startDate, item.isCurrent ? 'Present' : item.endDate].filter(Boolean).join(' · '),
      summary: item.summary, lines: item.bullets, stack: item.techStack,
    })),
    ...profile.projects.map(item => ({
      title: item.name, heading: 'Projects', key: item.name, header: item.name + ' · ' + item.role,
      summary: item.summary, lines: item.highlights, stack: item.techStack,
    })),
  ]

  // Use skill names verbatim, with a real project or role for each new item.
  const skillIndex = sections.findIndex(section => /^skills$/i.test(section.heading))
  const skillSection = sections[skillIndex]
  if (skillSection?.visible !== false) {
    const original = skillSection?.entries[0] ?? ''
    const additions: string[] = []
    const sources = new Set<string>()
    for (const term of terms) {
      if (mentions(skillSection?.entries.join('\n') ?? '', term)) continue
      const skill = skills.find(item => [item.name, skillName(item)].some(name => name.toLowerCase() === term.toLowerCase()))
      if (skill?.status === 'learning') continue
      const example = history.find(item => item.stack.some(name => name.toLowerCase() === term.toLowerCase()))
      const name = example?.stack.find(value => value.toLowerCase() === term.toLowerCase())
      if (example && name && !additions.includes(name)) {
        sources.add(example.title)
        additions.push(name)
      }
      if (additions.length === 4) break
    }
    if (additions.length) suggestions.push({
      section: 'Skills', sectionIndex: skillIndex, entryIndex: 0, skills: true, original,
      proposed: [...additions, original].filter(Boolean).join(', '),
      reason: 'The posting mentions ' + additions.join(', ') + '. Bring these documented skills into the skills list.',
      evidence: [...sources], status: 'Pending',
    })
  }

  for (const heading of ['Experience', 'Projects']) {
    const sectionIndex = sections.findIndex(section => section.heading.toLowerCase() === heading.toLowerCase())
    const section = sections[sectionIndex]
    if (section?.visible === false) continue
    const candidates: Suggestion[] = []
    for (const record of history.filter(item => item.heading === heading)) {
      const entryIndex = section?.entries.findIndex(entry => entry.split('\n')[0] === record.header) ?? -1
      const original = section?.entries[entryIndex] ?? ''
      const lines = original.split('\n')
      const firstBullet = lines.findIndex(line => /^[-•] /.test(line))
      const otherLines = record.lines.filter(line => line && lines[firstBullet] !== '- ' + line)
      const term = terms.find(word => otherLines.some(line => mentions(line, word)))
      if (!term) continue
      const bullet = '- ' + otherLines.find(line => mentions(line, term))
      const existing = lines.indexOf(bullet)
      const next = [...lines]
      if (entryIndex < 0) {
        // Avoid duplicating a renamed, edited or hidden entry.
        if (sections.some(group => group.entries.some(entry => mentions(entry, record.key)))) continue
        next.splice(0, 1, record.header, record.summary, bullet)
      } else {
        if (existing !== -1) next.splice(existing, 1)
        next.splice(firstBullet < 0 ? next.length : firstBullet, 0, bullet)
      }
      candidates.push({
        section: heading, sectionIndex, entryIndex: entryIndex < 0 ? section?.entries.length ?? 0 : entryIndex,
        original, proposed: next.join('\n'), evidence: [record.title], status: 'Pending',
        reason: (existing !== -1 ? 'Lead with' : 'Include') + ' a specific example of ' + term + ' from your profile because the posting mentions it.',
      })
    }
    const best = candidates.find(item => !item.original) ?? candidates[0]
    if (best) suggestions.push(best)
  }

  const content = visibleText(sections)
  const missing = requested.find(name => evidenceTerms(name).every(term => !mentions(content, term) &&
    !history.some(item => mentions([item.summary, ...item.lines, ...item.stack].join('\n'), term)) &&
    !skills.some(item => item.status === 'acquired' && mentions(item.name, term))))
  if (missing) suggestions.push({
    section: 'Skills · ' + missing, sectionIndex: skillIndex, entryIndex: 0, skills: true,
    original: '', proposed: '', evidence: [], status: 'Pending',
    reason: 'The posting mentions ' + missing + '. Verify an example in My Career before including it.',
  })
  return suggestions
}

// Keep facts together. Recombining isolated words or numbers could change a claim.
export function supportedEdit(item: Suggestion, value: string) {
  if (!item.evidence.length || !value.trim() || value.trim() === item.original.trim()) return false
  const parts = (text: string) => text.split(item.skills ? /[,;\n](?![^()]*\))/ : /\n/).map(line => line.trim()).filter(Boolean)
  const allowed = parts(item.proposed)
  const edited = parts(value)
  if (!edited.length || (!item.skills && (edited.length < 2 || edited[0] !== allowed[0]))) return false
  return edited.every(line => {
    const index = allowed.indexOf(line)
    if (index < 0) return false
    allowed.splice(index, 1)
    return true
  })
}

export function revisedDraft(base: Draft, accepted: Suggestion[]): Draft {
  const sections = base.sections.map(section => ({ ...section, entries: [...section.entries] }))
  for (const change of accepted) {
    if (!change.evidence.length || change.status !== 'Accepted') continue
    if (change.sectionIndex < 0) sections.push({ heading: change.section, entries: [change.proposed] })
    else sections[change.sectionIndex].entries[change.entryIndex] = change.proposed
  }
  return { ...base, sections }
}

export function saveRevision(source: EditableChoice, draft: Draft, accepted: Suggestion[], job: Analysis, copyTitle?: string): Resume {
  const notes = accepted.map(item => {
    const action = item.original ? 'Updated' : 'Added'
    const detail = item.skills ? item.proposed : item.evidence.join(', ')
    return action + ' ' + item.section + ' — ' + detail
  }).join('\n')
  const label = ['Tailored', job.jobTitle, job.company].filter(Boolean).join(' · ')
  const updated = appendVersion(source.resume, source.version, {
    ...draft, id: crypto.randomUUID(), createdAt: new Date().toISOString(), content: visibleText(draft.sections), notes,
  }, label)
  if (!copyTitle) return updated
  const version = updated.versions[updated.versions.length - 1]
  const copy = createResume(copyTitle, version.templateId, { kind: 'duplicate', version })
  return { ...copy, versions: [{ ...copy.versions[0], notes }] }
}
