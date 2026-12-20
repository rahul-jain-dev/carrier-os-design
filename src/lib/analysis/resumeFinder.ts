import type { Resume, ResumeVersion, UploadedResume } from '../../types'
import { loadDraft, type Draft } from '../../components/resumes/editor/draft'
import { defaultTemplateId, getActiveVersion } from '../../components/resumes/resumeModel'
import { sectionsFromText, visibleEntries } from '../../components/resumes/render/sections'
import { mentions, type Analysis } from './extract'
import { evidenceTerms } from './match'

export type EditableChoice = { kind: 'editable'; resume: Resume; version: ResumeVersion; draft: Draft }
type Source = EditableChoice | { kind: 'upload'; file: UploadedResume; draft?: Draft }
export type ResumeChoice = Source & {
  id: string
  title: string
  label: string
  note: string
}

const skip = new Set('about after also applicant applications applying based before build candidate company description engineering experience have into looking more must need nice plus preferred qualifications required requirements responsibilities should skills team that their this using want what when will with work years your'.split(' '))

export function jobTerms(analysis: Analysis) {
  const job = analysis.extraction
  const description = [...job.coreResponsibilities, ...job.requiredQualifications, ...job.preferredQualifications,
    job.experienceRange, job.educationRequirement].join(' ').trim() || analysis.rawDescription
  const words = (description.match(/[a-z][a-z0-9.-]{3,}/gi) ?? []).map(word => word.replace(/[.-]+$/, ''))
  const skills = [...job.requiredSkills, ...job.preferredSkills]
  const seen = new Set(skills.map(skill => skill.toLowerCase()))
  const keywords = words.filter(word => {
    const key = word.toLowerCase()
    if (skip.has(key) || seen.has(key)) return false
    seen.add(key)
    return true
  })
  return { skills, keywords }
}

function uploadDraft(file: UploadedResume): Draft | undefined {
  const text = file.originalText || [file.extractedTextPreview, file.parsedSkills.join(', ')].filter(Boolean).join('\n')
  if (!text) return
  return {
    sections: sectionsFromText(text), templateId: defaultTemplateId,
    style: { fontFamily: 'var(--font-sans)', fontSize: 10.5, accentColor: 'navy',
      margins: 16, spacing: 9, pageSize: 'A4', pageMode: 'multi' },
  }
}

export function findResumes(analysis: Analysis, resumes: Resume[], uploads: UploadedResume[]): ResumeChoice[] {
  const sources: Source[] = []
  for (const resume of resumes) {
    const version = getActiveVersion(resume)
    if (version) sources.push({ kind: 'editable', resume, version, draft: loadDraft(version) })
  }
  for (const file of uploads) sources.push({ kind: 'upload', file, draft: uploadDraft(file) })

  const { skills, keywords } = jobTerms(analysis)
  const format = new Intl.ListFormat('en', { type: 'conjunction' })
  const list = (terms: string[]) => format.format([...new Set(terms)].slice(0, 3))
  const ranked = sources.map(source => {
    const entries = visibleEntries(source.draft?.sections ?? [])
    const text = entries.map(item => item.text).join('\n')
    const body = source.kind === 'upload' ? [text, source.file.parsedSkills.join('\n')].join('\n').trim() : text
    const work = entries.filter(item => /experience|projects|employment|internship|work history/i.test(item.heading))
    const terms = skills.map(skill => ({ skill, evidence: evidenceTerms(skill).find(term => mentions(body, term)) }))
    const matched = [...new Set(terms.flatMap(term => term.evidence ?? []))]
    const required = terms.filter(term => term.evidence && analysis.extraction.requiredSkills.includes(term.skill))
    const related = keywords.filter(term => mentions(body, term))
    const demonstrated = [...matched, ...related].filter(term => work.some(item => mentions(item.text, term)))
    const focus = entries.filter(entry => /^(summary|skills|technical skills)$/i.test(entry.heading))
    const highlighted = matched.filter(term => focus.some(entry => mentions(entry.text, term)))
    const note = !body.trim() ? 'No extracted text available for comparison.'
      : highlighted.length ? 'Highlights ' + list(highlighted) + ' in the summary or skills list.'
      : matched.length ? 'Mentions ' + list(matched) + '.'
      : related.length ? 'Shares job terms including ' + list(related) + '.'
      : 'No direct overlap found in the available text.'
    const choice: ResumeChoice = source.kind === 'editable'
      ? { ...source, title: source.resume.title, label: 'Version ' + source.version.versionNumber, id: source.resume.id, note }
      : { ...source, title: source.file.fileName, label: 'Uploaded original', id: source.file.id, note }
    return { choice, required, demonstrated, matched, related, work, readable: !!body.trim() }
  })
  // Compare actual sets in priority order. A tie retains the original library order.
  ranked.sort((a, b) => b.required.length - a.required.length || b.demonstrated.length - a.demonstrated.length ||
    b.matched.length - a.matched.length || b.related.length - a.related.length || Number(b.readable) - Number(a.readable))
  return ranked.map(({ choice, demonstrated, work, matched, related }, index) => {
    if (index) return choice
    const distinct = demonstrated.filter(term => !ranked[1]?.demonstrated.includes(term))
    const term = distinct.find(word => matched.includes(word)) ?? demonstrated.find(word => matched.includes(word)) ?? distinct[0] ?? demonstrated[0]
    const example = term && work.find(item => mentions(item.text, term))
    const heading = example && example.text.split('\n')[0].split(/ · | \| /)[0]
    const reason = heading && heading.length < 85 && !heading.includes('%')
      ? 'The ' + heading + ' entry also mentions ' + list([term, ...matched.filter(word => mentions(example.text, word))]) + '.'
      : matched.length && related.length ? 'It also mentions ' + list(related) + '.'
      : !matched.length && !related.length ? 'No resume has a clear lead. Review this first option manually.' : ''
    return { ...choice, note: [choice.note, reason].filter(Boolean).join(' ') }
  })
}
