import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react'
import { compareJob, type Findings } from '../components/analysis/comparison'
import type { Analysis } from '../components/analysis/extraction'
import { applicationsData, type TrackedApplication } from '../data/applications'
import { profileData } from '../data/profile'
import { resumesData, uploadedResumesData } from '../data/resumes'
import { skillsData } from '../data/skills'
import type { Profile, Resume, Skill, UploadedResume } from '../types'

export interface CareerData {
  profile: Profile
  skills: Skill[]
}

interface AppData extends CareerData {
  analysis?: Analysis
  applications: TrackedApplication[]
  resumes: Resume[]
  uploads: UploadedResume[]
}

type CareerUpdate = (current: CareerData) => CareerData
type ResumeUpdate = (current: Resume[]) => Resume[]
type UploadUpdate = (current: UploadedResume[]) => UploadedResume[]
type Action =
  | { type: 'application'; application: TrackedApplication }
  | { type: 'analysis'; analysis: Analysis }
  | { type: 'career'; update: CareerUpdate; timestamp: string }
  | { type: 'resumes'; update: ResumeUpdate }
  | { type: 'uploads'; update: UploadUpdate }

const initialData: AppData = {
  applications: applicationsData,
  profile: profileData, skills: skillsData, resumes: resumesData, uploads: uploadedResumesData,
}
const AppDataContext = createContext<(AppData & {
  findings?: Findings
  saveAnalysis: (analysis: Analysis) => void
  addApplication: (application: TrackedApplication) => void
  updateCareer: (update: CareerUpdate) => void
  updateResumes: (update: ResumeUpdate) => void
  updateUploads: (update: UploadUpdate) => void
}) | null>(null)

function reducer(state: AppData, action: Action): AppData {
  if (action.type === 'application') {
    const { application } = action
    const resumes = application.resumeId ? state.resumes.map(resume => resume.id === application.resumeId
      ? { ...resume, linkedApplicationIds: [...resume.linkedApplicationIds ?? [], application.id] }
      : resume) : state.resumes
    return { ...state, resumes, applications: [application, ...state.applications] }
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
  const { analysis, profile, skills, resumes } = data
  const findings = useMemo(() => analysis && compareJob(analysis.extraction, profile, skills, resumes),
    [analysis, profile, skills, resumes])
  const saveAnalysis = (analysis: Analysis) => dispatch({ type: 'analysis', analysis })
  const addApplication = (application: TrackedApplication) => dispatch({ type: 'application', application })
  const updateCareer = (update: CareerUpdate) => dispatch({ type: 'career', update, timestamp: new Date().toISOString() })
  const updateResumes = (update: ResumeUpdate) => dispatch({ type: 'resumes', update })
  const updateUploads = (update: UploadUpdate) => dispatch({ type: 'uploads', update })

  return <AppDataContext.Provider value={{ ...data, findings, saveAnalysis, addApplication, updateCareer, updateResumes, updateUploads }}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData requires AppDataProvider')
  return context
}
