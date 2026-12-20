import type { Analysis, Extraction } from '../../../lib/analysis/extract'
import type { ResumeChoice } from '../../../lib/analysis/resumeFinder'
import { suggestChanges, supportedEdit, type Suggestion } from '../../../lib/analysis/suggestions'
import type { Profile, Skill } from '../../../types'

export const steps = ['Paste job', 'Check details', 'Your match', 'Review resume', 'Download', 'Track'] as const
export type Step = typeof steps[number]
export type JobInput = Pick<Analysis, 'jobTitle' | 'company' | 'jobUrl' | 'rawDescription'>
type Field = keyof Extraction | 'company' | 'jobTitle'

export interface ReviewedChange extends Suggestion {
  initialProposal: string
  editing: boolean
}

export interface JobJourney {
  step: Step
  input: JobInput
  processing: 'idle' | 'running' | 'failed' | 'manual'
  simulateFailure: boolean
  processedDescription?: string
  extraction?: Extraction
  detailEdits: Partial<Record<Field, string>>
  chosenResumeId?: string
  sourceVersions: Record<string, string>
  uploadText: Record<string, string>
  suggestions: Record<string, ReviewedChange[]>
  draftResumeId?: string
  draftVersionId?: string
  downloaded: boolean
}

export const initialJourney: JobJourney = {
  step: 'Paste job',
  input: { rawDescription: '', company: '', jobTitle: '', jobUrl: '' },
  processing: 'idle',
  simulateFailure: false,
  detailEdits: {},
  sourceVersions: {},
  uploadText: {},
  suggestions: {},
  downloaded: false,
}

export function reviewChanges(job: Analysis, choice: ResumeChoice, profile: Profile, skills: Skill[], previous: ReviewedChange[] = []) {
  if (!choice.draft) return []
  // Only offer comparisons we can display in full without percentage metrics.
  const proposals = suggestChanges(job, choice.draft, profile, skills)
    .filter(item => !/\d\s*%/.test(item.original + item.proposed))
  return proposals.map(source => {
    // Keep a decision only while the target, proposal and supporting profile entries still agree.
    const saved = previous.find(item => item.section === source.section &&
      item.original === source.original && item.initialProposal === source.proposed &&
      item.reason === source.reason && JSON.stringify(item.evidence) === JSON.stringify(source.evidence))
    return {
      ...source, initialProposal: source.proposed,
      proposed: saved?.proposed ?? source.proposed,
      status: saved?.status ?? source.status,
      editing: saved?.editing ?? false,
    }
  })
}

export function canAccept(item: ReviewedChange) {
  return supportedEdit({ ...item, proposed: item.initialProposal }, item.proposed)
}
