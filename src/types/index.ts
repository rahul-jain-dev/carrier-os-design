/**
 * Core domain types for Personal Job Assistant.
 */

export type WorkMode = 'onsite' | 'hybrid' | 'remote'

export interface ProfileLink {
  id: string
  label: string
  url: string
  platform: 'github' | 'linkedin' | 'portfolio' | 'x' | 'other'
}

export interface Education {
  id: string
  institution: string
  degree: string
  fieldOfStudy: string
  location: string
  startDate: string
  endDate: string
  gpa?: string
  honors?: string[]
  coursework?: string[]
  highlights?: string[]
}

export type ExperienceType =
  | 'internship'
  | 'full-time'
  | 'part-time'
  | 'contract'
  | 'freelance'

export interface Experience {
  id: string
  type?: ExperienceType
  role: string
  company: string
  location: string
  workMode?: WorkMode
  startDate: string
  endDate: string | null
  isCurrent: boolean
  summary: string
  bullets: string[]
  techStack: string[]
  metrics?: string[]
}

export type ProjectStatus = 'completed' | 'active' | 'archived'

export interface Project {
  id: string
  name: string
  tagline: string
  role: string
  startDate: string
  endDate: string
  status?: ProjectStatus
  summary: string
  highlights: string[]
  techStack: string[]
  repoUrl?: string
  liveUrl?: string
  metrics?: string[]
  featured?: boolean
}

export interface Certification {
  id: string
  name: string
  issuer: string
  issueDate: string
  expiryDate?: string
  credentialId?: string
  credentialUrl?: string
  skillIds?: string[]
}

export interface Achievement {
  id: string
  title: string
  issuer: string
  date: string
  category?: 'academic' | 'engineering' | 'competition' | 'community'
  description: string
  url?: string
}

export interface Hackathon {
  id: string
  name: string
  organizer: string
  date: string
  placement: string
  projectName: string
  teamSize?: number
  summary: string
  techStack: string[]
  projectId?: string
  demoUrl?: string
}

export interface LeadershipRole {
  id: string
  role: string
  organization: string
  location?: string
  startDate: string
  endDate: string
  summary: string
  highlights: string[]
}

export interface Publication {
  id: string
  title: string
  publisher: string
  authors: string[]
  date: string
  description: string
  url?: string
}

export interface CustomCareerSection {
  id: string
  title: string
  content: string
}

export type LanguageLevel =
  | 'Native'
  | 'Fluent'
  | 'Professional'
  | 'Conversational'
  | 'Basic'

export interface LanguageProficiency {
  id: string
  language: string
  proficiency?: LanguageLevel
}

export interface CareerPreferences {
  targetRoles: string[]
  targetLevels: string[]
  preferredLocations: string[]
  workModes: WorkMode[]
  minBaseSalaryUsd: number
  targetBaseSalaryUsd: number
  companySizes: string[]
  industries: string[]
  employmentTypes: ExperienceType[]
  workAuthorization: string
  availability: string
  relocationOpen: boolean
}

export interface PersonalInfo {
  fullName: string
  preferredName?: string
  headline: string
  email: string
  phone: string
  location: string
  yearsOfExperience: number
  availabilityStatus: string
}

export interface Profile {
  id: string
  personalInfo: PersonalInfo
  summary: string
  links: ProfileLink[]
  education: Education[]
  experiences: Experience[]
  projects: Project[]
  certifications: Certification[]
  achievements: Achievement[]
  hackathons: Hackathon[]
  leadership: LeadershipRole[]
  volunteering: LeadershipRole[]
  publications: Publication[]
  customSections: CustomCareerSection[]
  languages: LanguageProficiency[]
  preferences: CareerPreferences
  updatedAt: string
}

export type SkillStatus = 'acquired' | 'learning'

export type SkillCategory =
  | 'Languages'
  | 'Frontend'
  | 'Backend'
  | 'Databases & Caching'
  | 'Cloud & DevOps'
  | 'Testing & Tooling'
  | 'Architecture & Practices'

export type SkillProficiency = 'beginner' | 'intermediate' | 'advanced' | 'expert'

export interface Skill {
  id: string
  name: string
  category?: SkillCategory
  status: SkillStatus
  proficiency?: SkillProficiency
  yearsUsed?: number
  lastUsed?: string
  evidenceIds: string[]
  targetRoleRelevance?: 'core' | 'supporting' | 'nice-to-have'
  notes?: string
}

export type ResumeTemplateStatus = 'active' | 'retired'

export interface ResumeTemplate {
  id: string
  name: string
  description: string
  version: string
  status: ResumeTemplateStatus
  category: 'ATS Classic' | 'Modern Tech' | 'Compact One-Page' | 'Executive'
  accentColor: string
  supportsColumns: 1 | 2
  recommendedFor: string[]
}

export interface ResumeVersion {
  sections?: import('../components/resumes/render/sections').ResumeSection[]
  style?: import('../components/resumes/render/ResumeRenderer').ResumeStyle
  id: string
  versionNumber: number
  label: string
  createdAt: string
  summary: string
  content: string
  targetRole: string
  templateId: string
  includedExperienceIds: string[]
  includedProjectIds: string[]
  includedSkillIds: string[]
  customBullets?: Record<string, string[]>
  atsScore?: number
  notes?: string
}

export interface Resume {
  id: string
  title: string
  targetRole: string
  isMaster: boolean
  activeVersionId: string
  templateId: string
  versions: ResumeVersion[]
  linkedApplicationIds?: string[]
  createdAt: string
  updatedAt: string
}

export interface UploadedResume {
  id: string
  fileName: string
  fileSizeBytes: number
  mimeType:
    | 'application/pdf'
    | 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    | 'text/plain'
  uploadedAt: string
  original: Blob
  originalText?: string
  parsedTitle?: string
  parsedSkills: string[]
  extractedTextPreview?: string
  parseStatus: 'pending' | 'parsed' | 'failed'
  linkedResumeId?: string
}

export interface QualificationCheck {
  id: string
  text: string
  met: boolean
  evidenceId?: string
}

export interface JobAnalysis {
  id: string
  jobTitle: string
  company: string
  location: string
  workMode: WorkMode
  jobUrl?: string
  rawDescription: string
  analyzedAt: string
  fitScore: number
  matchedSkillIds: string[]
  missingKeywords: string[]
  requiredQualifications: QualificationCheck[]
  preferredQualifications: QualificationCheck[]
  tailoringSuggestions: string[]
  recommendedResumeId?: string
  linkedApplicationId?: string
}

export type ApplicationStatus =
  | 'Saved'
  | 'Applied'
  | 'Assessment'
  | 'Interview'
  | 'Offer'
  | 'Rejected'
  | 'Withdrawn'

export type InterviewRoundType =
  | 'Recruiter Screen'
  | 'Technical Phone'
  | 'Online Assessment'
  | 'Coding'
  | 'System Design'
  | 'Behavioral'
  | 'Hiring Manager'
  | 'Final Loop'

export interface InterviewRound {
  id: string
  applicationId: string
  roundNumber: number
  title: string
  type: InterviewRoundType
  scheduledAt: string
  durationMinutes: number
  interviewers?: string[]
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled'
  outcome?: 'pending' | 'passed' | 'mixed' | 'rejected'
  prepNotes: string
  questionsAsked?: string[]
}

export interface Reflection {
  id: string
  applicationId: string
  roundId?: string
  createdAt: string
  mood: 'confident' | 'neutral' | 'unsure' | 'frustrated'
  wentWell: string[]
  toImprove: string[]
  actionItems: string[]
  notes: string
}

export interface Application {
  id: string
  company: string
  role: string
  jobId?: string
  jobType?: ExperienceType
  eligibility?: string
  recruiterFeedback?: string
  location: string
  workMode: WorkMode | ''
  status: ApplicationStatus
  priority: 'high' | 'medium' | 'low'
  source: string
  jobUrl?: string
  salaryRange?: string
  resumeId?: string
  resumeVersionId?: string
  uploadedResumeId?: string
  rawDescription?: string
  jobAnalysisId?: string
  appliedDate?: string
  lastUpdated: string
  nextFollowUpDate?: string
  contactName?: string
  contactEmail?: string
  notes: string
  rounds: InterviewRound[]
  reflections: Reflection[]
}

export type ActivityItemType =
  | 'application_created'
  | 'status_changed'
  | 'interview_scheduled'
  | 'resume_updated'
  | 'analysis_completed'
  | 'skill_updated'
  | 'reflection_added'
  | 'follow_up_due'

export interface ActivityItem {
  id: string
  type: ActivityItemType
  title: string
  description: string
  timestamp: string
  entityType?: 'application' | 'resume' | 'analysis' | 'skill' | 'profile'
  entityId?: string
  route?: string
}
