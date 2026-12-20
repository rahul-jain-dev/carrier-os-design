import type { SavedApplicationAnalysis, TrackedApplication } from '../../data/applications'
import { unspecified } from './extract'
import type { ResumeChoice } from './resumeFinder'

export function createApplicationFromAnalysis(
  analysis: SavedApplicationAnalysis,
  status: 'Saved' | 'Applied',
  choice?: ResumeChoice,
  id = crypto.randomUUID(),
  now = new Date(),
): TrackedApplication {
  const { company, jobTitle, jobUrl, rawDescription, extraction } = analysis
  const { location, workMode, salaryRange, applicationDeadline } = extraction
  const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)

  return {
    id, company: company || unspecified, role: jobTitle || unspecified,
    jobUrl, location: location || unspecified, workMode, salaryRange, deadline: applicationDeadline,
    rawDescription, analysis, jobAnalysisId: analysis.id,
    ...(choice?.kind === 'editable' ? { resumeId: choice.id, resumeVersionId: choice.version.id }
      : { uploadedResumeId: choice?.id }),
    status, priority: 'medium', source: 'Job Analysis', statusHistory: [{ status, date }],
    lastUpdated: now.toISOString(), appliedDate: status === 'Applied' ? date : undefined,
    rounds: [], reflections: [], notes: '',
  }
}
