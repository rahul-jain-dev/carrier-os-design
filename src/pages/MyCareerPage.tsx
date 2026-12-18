import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { SectionNav } from '../components/career/SectionNav'
import { PersonalInfoSection } from '../components/career/PersonalInfoSection'
import { SummarySection } from '../components/career/SummarySection'
import { LinksSection } from '../components/career/LinksSection'
import { EducationSection } from '../components/career/EducationSection'
import { ExperiencesSection } from '../components/career/ExperiencesSection'
import { SkillsSection } from '../components/career/SkillsSection'
import { ProjectsSection } from '../components/career/ProjectsSection'
import { CertificationsSection } from '../components/career/CertificationsSection'
import { AchievementsSection } from '../components/career/AchievementsSection'
import { HackathonsSection } from '../components/career/HackathonsSection'
import { LeadershipSection } from '../components/career/LeadershipSection'
import { LanguagesSection } from '../components/career/LanguagesSection'
import { PreferencesSection } from '../components/career/PreferencesSection'
import { CustomSections, PublicationsSection } from '../components/career/AdditionalSections'
import { CareerImportModal } from '../components/career/CareerImportModal'

const sections = [
  { id: 'personal', label: 'Personal Info', content: <PersonalInfoSection /> },
  { id: 'summary', label: 'Summary', content: <SummarySection /> },
  { id: 'links', label: 'Links', content: <LinksSection /> },
  { id: 'education', label: 'Education', content: <EducationSection /> },
  { id: 'experience', label: 'Work Experience', content: <ExperiencesSection /> },
  { id: 'internships', label: 'Internships', content: <ExperiencesSection internship /> },
  { id: 'skills', label: 'Skills', content: <SkillsSection /> },
  { id: 'projects', label: 'Projects', content: <ProjectsSection /> },
  { id: 'certifications', label: 'Certifications', content: <CertificationsSection /> },
  { id: 'achievements', label: 'Achievements', content: <AchievementsSection /> },
  { id: 'hackathons', label: 'Hackathons', content: <HackathonsSection /> },
  { id: 'leadership', label: 'Leadership', content: <LeadershipSection /> },
  { id: 'volunteering', label: 'Volunteering', content: <LeadershipSection volunteering /> },
  { id: 'publications', label: 'Publications and Research', content: <PublicationsSection /> },
  { id: 'languages', label: 'Languages', content: <LanguagesSection /> },
  { id: 'custom-sections', label: 'Custom Sections', content: <CustomSections /> },
  { id: 'preferences', label: 'Career Preferences', content: <PreferencesSection /> },
]

export function MyCareerPage() {
  const [activeSection, setActiveSection] = useState('personal')
  const [importing, setImporting] = useState(false)

  function selectSection(id: string) {
    setActiveSection(id)
    document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-10 border-b border-border bg-surface px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">My Career</h1>
            <p className="mt-1 text-sm text-ink-muted">Updating your career profile does not change existing resumes.</p>
          </div>
          <Button variant="primary" onClick={() => setImporting(true)}>Import</Button>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-8">
          <SectionNav sections={sections} activeSection={activeSection} onSectionChange={selectSection} />
          <div className="min-w-0 space-y-6 [&_[id]]:scroll-mt-44 sm:[&_[id]]:scroll-mt-28">
            {sections.map(({ id, content }) => <div key={id}>{content}</div>)}
          </div>
        </div>
      </div>

      {importing && <CareerImportModal onClose={() => setImporting(false)} />}
    </div>
  )
}
