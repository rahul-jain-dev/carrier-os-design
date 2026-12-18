import { createContext, useContext, useReducer, type ReactNode } from 'react'
import { profileData } from '../data/profile'
import { resumesData } from '../data/resumes'
import { skillsData } from '../data/skills'
import type { Profile, Resume, Skill } from '../types'

export interface CareerData {
  profile: Profile
  skills: Skill[]
}

interface AppData extends CareerData {
  resumes: Resume[]
}

type CareerUpdate = (current: CareerData) => CareerData
type Action = { update: CareerUpdate; timestamp: string }

const initialData: AppData = { profile: profileData, skills: skillsData, resumes: resumesData }
const AppDataContext = createContext<(AppData & { updateCareer: (update: CareerUpdate) => void }) | null>(null)

function reducer(state: AppData, { update, timestamp }: Action): AppData {
  const { profile, skills } = update(state)
  if (profile === state.profile && skills === state.skills) return state

  return { ...state, profile: { ...profile, updatedAt: timestamp }, skills }
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, initialData)
  const updateCareer = (update: CareerUpdate) => dispatch({ update, timestamp: new Date().toISOString() })

  return <AppDataContext.Provider value={{ ...data, updateCareer }}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData requires AppDataProvider')
  return context
}
