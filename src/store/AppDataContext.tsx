import { createContext, useCallback, useContext, useMemo, useReducer, useState, type ReactNode } from 'react'
import { compareJob, type Findings } from '../lib/analysis/match'
import { initialJourney, type JobJourney } from '../components/analysis/journey/journey'
import { extractJob, type Analysis } from '../lib/analysis/extract'
import { applicationsData, type ApplicationStatusEvent, type TrackedApplication } from '../data/applications'
import { profileData } from '../data/profile'
import { jobAnalysesData } from '../data/jobAnalysis'
import { resumesData, uploadedResumesData } from '../data/resumes'
import { skillsData } from '../data/skills'
import type { Profile, Resume, Skill, UploadedResume } from '../types'

export interface CareerData {
  profile: Profile
  skills: Skill[]
}

interface AppData extends CareerData {
  jobJourney: JobJourney
  analysis?: Analysis
  applications: TrackedApplication[]
  resumes: Resume[]
  uploads: UploadedResume[]
}

type CareerUpdate = (current: CareerData) => CareerData
type ResumeUpdate = (current: Resume[]) => Resume[]
type UploadUpdate = (current: UploadedResume[]) => UploadedResume[]
type Action =
  | { type: 'journey'; changes: Partial<JobJourney> }
  | { type: 'application'; application: TrackedApplication }
  | { type: 'updateApplication'; id: string; changes: Partial<Omit<TrackedApplication, 'id' | 'statusHistory'>>; timestamp: string }
  | { type: 'deleteApplication'; id: string }
  | { type: 'correctHistory'; id: string; index: number; entry?: ApplicationStatusEvent; timestamp: string }
  | { type: 'analysis'; analysis: Analysis }
  | { type: 'career'; update: CareerUpdate; timestamp: string }
  | { type: 'resumes'; update: ResumeUpdate }
  | { type: 'uploads'; update: UploadUpdate }

const initialData: AppData = {
  jobJourney: initialJourney,
  applications: applicationsData.map(app => {
    const report = jobAnalysesData.find(item => item.id === app.jobAnalysisId)
    if (!report) return app
    const { id, company, jobTitle, jobUrl, rawDescription, analyzedAt } = report
    const extraction = extractJob(rawDescription, skillsData)
    return { ...app, rawDescription, analysis: { id, company, jobTitle, jobUrl, rawDescription, analyzedAt, extraction,
      findings: compareJob(extraction, profileData, skillsData, resumesData) } }
  }),
  profile: profileData, skills: skillsData, resumes: resumesData, uploads: uploadedResumesData,
}
const AppDataContext = createContext<(AppData & {
  updateJourney: (changes: Partial<JobJourney>) => void
  findings?: Findings
  saveAnalysis: (analysis: Analysis) => void
  addApplication: (application: TrackedApplication) => void
  updateApplication: (id: string, changes: Partial<Omit<TrackedApplication, 'id' | 'statusHistory'>>) => void
  deleteApplication: (id: string) => void
  correctApplicationHistory: (id: string, index: number, entry?: ApplicationStatusEvent) => void
  applicationsView: 'table' | 'board'
  setApplicationsView: (view: 'table' | 'board') => void
  updateCareer: (update: CareerUpdate) => void
  updateResumes: (update: ResumeUpdate) => void
  updateUploads: (update: UploadUpdate) => void
}) | null>(null)

function reducer(state: AppData, action: Action): AppData {
  if (action.type === 'journey') return { ...state, jobJourney: { ...state.jobJourney, ...action.changes } }
  if (action.type === 'correctHistory') {
    return { ...state, applications: state.applications.map(app => {
      if (app.id !== action.id || !app.statusHistory[action.index]) return app
      const history = app.statusHistory.flatMap((entry, index) => index === action.index ? action.entry ?? [] : entry)
      const latest = [...history].reverse().sort((a, b) => Date.parse(b.date) - Date.parse(a.date))[0]
      return { ...app, statusHistory: history, status: latest?.status ?? 'Saved', lastUpdated: action.timestamp }
    }) }
  }
  if (action.type === 'application') {
    const { application } = action
    const resumes = application.resumeId ? state.resumes.map(resume => resume.id === application.resumeId
      ? { ...resume, linkedApplicationIds: [...resume.linkedApplicationIds ?? [], application.id] }
      : resume) : state.resumes
    return { ...state, resumes, applications: [application, ...state.applications] }
  }
  if (action.type === 'updateApplication' || action.type === 'deleteApplication') {
    const previous = state.applications.find(item => item.id === action.id)
    if (!previous) return state
    const next = action.type === 'updateApplication' ? {
      ...previous,
      ...action.changes,
      lastUpdated: action.timestamp,
      statusHistory: action.changes.status && action.changes.status !== previous.status
        ? [...previous.statusHistory, { status: action.changes.status, date: action.timestamp }]
        : previous.statusHistory,
    } : undefined
    const applications = next
      ? state.applications.map(item => item.id === action.id ? next : item)
      : state.applications.filter(item => item.id !== action.id)
    const resumes = state.resumes.map(resume => {
      const ids = resume.linkedApplicationIds ?? []
      if (resume.id === next?.resumeId && !ids.includes(action.id)) {
        return { ...resume, linkedApplicationIds: [...ids, action.id] }
      }
      if (resume.id !== next?.resumeId && ids.includes(action.id)) {
        return { ...resume, linkedApplicationIds: ids.filter(id => id !== action.id) }
      }
      return resume
    })
    return { ...state, applications, resumes }
  }
  if (action.type === 'analysis') return { ...state, analysis: action.analysis }
  if (action.type === 'resumes') return { ...state, resumes: action.update(state.resumes) }
  if (action.type === 'uploads') return { ...state, uploads: action.update(state.uploads) }
  const { profile, skills } = action.update(state)
  if (profile === state.profile && skills === state.skills) return state

  return { ...state, profile: { ...profile, updatedAt: action.timestamp }, skills }
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, initialData)
  const updateJourney = useCallback((changes: Partial<JobJourney>) => dispatch({ type: 'journey', changes }), [])
  const [applicationsView, setApplicationsView] = useState<'table' | 'board'>('table')
  const { analysis, profile, skills, resumes } = data
  const findings = useMemo(() => analysis && compareJob(analysis.extraction, profile, skills, resumes),
    [analysis, profile, skills, resumes])
  const saveAnalysis = (analysis: Analysis) => dispatch({ type: 'analysis', analysis })
  const addApplication = (application: TrackedApplication) => dispatch({ type: 'application', application })
  const updateApplication = (id: string, changes: Partial<Omit<TrackedApplication, 'id' | 'statusHistory'>>) =>
    dispatch({ type: 'updateApplication', id, changes, timestamp: new Date().toISOString() })
  const deleteApplication = (id: string) => dispatch({ type: 'deleteApplication', id })
  const correctApplicationHistory = (id: string, index: number, entry?: ApplicationStatusEvent) =>
    dispatch({ type: 'correctHistory', id, index, entry, timestamp: new Date().toISOString() })
  const updateCareer = (update: CareerUpdate) => dispatch({ type: 'career', update, timestamp: new Date().toISOString() })
  const updateResumes = (update: ResumeUpdate) => dispatch({ type: 'resumes', update })
  const updateUploads = (update: UploadUpdate) => dispatch({ type: 'uploads', update })

  return <AppDataContext.Provider value={{ ...data, updateJourney, findings, saveAnalysis, addApplication, updateApplication, deleteApplication,
    correctApplicationHistory, applicationsView, setApplicationsView, updateCareer, updateResumes, updateUploads }}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData requires AppDataProvider')
  return context
}
