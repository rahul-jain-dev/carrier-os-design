import { useEffect } from 'react'
import { CheckDetails } from '../components/analysis/journey/CheckDetails'
import { JourneyHeader } from '../components/analysis/journey/JourneyHeader'
import { MatchSummary } from '../components/analysis/journey/MatchSummary'
import { NextSteps } from '../components/analysis/journey/NextSteps'
import { PasteJob } from '../components/analysis/journey/PasteJob'
import { ResumeMatch } from '../components/analysis/journey/ResumeMatch'
import { useUnsavedChanges } from '../hooks/useUnsavedChanges'
import { useAppData } from '../store/AppDataContext'

export function JobAnalysisPage() {
  const { jobJourney, analysis, findings } = useAppData()
  const { step, input, detailEdits, suggestions } = jobJourney
  const unsaved = Object.values(input).some(Boolean) || Object.keys(detailEdits).length > 0 ||
    Object.values(suggestions).some(items => items.some(item => item.editing))
  useUnsavedChanges(unsaved)
  useEffect(() => { window.scrollTo(0, 0) }, [step])

  return (
    <div className="mx-auto max-w-4xl space-y-5 [overflow-wrap:anywhere] lg:py-5">
      <JourneyHeader />
      {step === 'Paste job' && <PasteJob />}
      {step === 'Check details' && <CheckDetails />}
      {step === 'Your match' && analysis && findings && <>
        <MatchSummary findings={findings} job={analysis.extraction} />
        <ResumeMatch job={analysis} />
      </>}
      {['Review resume', 'Download', 'Track'].includes(step) && <NextSteps />}
    </div>
  )
}
