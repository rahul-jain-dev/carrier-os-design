import { useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { CompatibilityPanel } from '../components/analysis/CompatibilityPanel'
import { ExtractionEditor, ExtractionPanel } from '../components/analysis/ExtractionPanel'
import { JobInputPanel } from '../components/analysis/JobInputPanel'
import { ResumeWorkflow } from '../components/analysis/ResumeWorkflow'
import { blankFields, emptyInput, extractJob, type Extraction, type JobInput } from '../components/analysis/extraction'
import { useToast } from '../components/states/Toast'
import { Button } from '../components/ui/Button'
import { useAppData } from '../store/AppDataContext'

export function JobAnalysisPage() {
  const { analysis, findings, saveAnalysis, skills, resumes } = useAppData()
  const { showToast } = useToast()
  const [view, setView] = useState<'input' | 'manual' | 'edit' | 'results'>(analysis ? 'results' : 'input')
  const [input, setInput] = useState<JobInput>(emptyInput)

  function open(next: typeof view) {
    setView(next)
    window.scrollTo(0, 0)
  }

  function save(extraction: Extraction) {
    const source = view === 'edit' && analysis ? analysis : { ...input, id: crypto.randomUUID() }
    saveAnalysis({ ...source, extraction, analyzedAt: new Date().toISOString() })
    open('results')
    if (view !== 'input') showToast('success', 'Job details saved and comparison updated.')
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 [overflow-wrap:anywhere] lg:py-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Job Analysis</h1>
          <p className="mt-2 text-sm leading-6 text-ink-secondary">
            {view === 'input' ? 'Compare a job posting with your career profile, preferences and resumes.'
              : [view === 'manual' ? input.jobTitle : analysis?.jobTitle, view === 'manual' ? input.company : analysis?.company]
                .filter(Boolean).join(' · ') || 'Review the requirements in the posting.'}
          </p>
        </div>
        {view === 'results' && (
          <a href="#resume-finder" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white">
            Best Resume Finder <ArrowDown size={16} aria-hidden="true" />
          </a>
        )}
      </header>
      {view === 'input' && (
        <JobInputPanel input={input} onChange={setInput}
          onAnalyze={() => save(extractJob(input.rawDescription, skills))}
          onManual={() => open('manual')} onCancel={analysis ? () => open('results') : undefined} />
      )}
      {(view === 'manual' || view === 'edit') && (
        <>
          <details className="text-sm" open={view === 'manual'}>
            <summary className="cursor-pointer font-medium text-primary">Job description</summary>
            <p className="mt-3 max-h-56 overflow-y-auto whitespace-pre-line leading-6 text-ink-secondary">
              {view === 'manual' ? input.rawDescription : analysis?.rawDescription}
            </p>
          </details>
          <ExtractionEditor fields={view === 'edit' && analysis ? analysis.extraction : blankFields()}
            onSave={save} onCancel={() => open(view === 'edit' ? 'results' : 'input')} />
        </>
      )}
      {view === 'results' && analysis && findings && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <a href="#comparison" className="mr-auto inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline max-sm:w-full">
              View comparison <ArrowDown aria-hidden="true" size={15} />
            </a>
            <Button variant="ghost" size="sm" className="rounded-md" onClick={() => {
              const { jobTitle, company, jobUrl, rawDescription } = analysis
              setInput({ jobTitle, company, jobUrl, rawDescription })
              open('input')
            }}>Edit input</Button>
            <Button variant="ghost" size="sm" className="rounded-md" onClick={() => {
              setInput(emptyInput)
              open('input')
            }}>New analysis</Button>
          </div>
          <ExtractionPanel fields={analysis.extraction} onEdit={() => open('edit')} />
          <CompatibilityPanel findings={findings} resumeCount={resumes.length} />
          <ResumeWorkflow key={analysis.analyzedAt} analysis={analysis} />
        </>
      )}
    </div>
  )
}
