import { useState } from 'react'
import { profileData } from '../data/profile'
import { skillsData } from '../data/skills'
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

export function MyCareerPage() {
  const [profile, setProfile] = useState(profileData)
  const [skills, setSkills] = useState(skillsData)
  const [activeSection, setActiveSection] = useState('personal')

  const sections = [
    { id: 'personal', label: 'Personal Info' },
    { id: 'summary', label: 'Summary' },
    { id: 'links', label: 'Links' },
    { id: 'education', label: 'Education' },
    { id: 'experience', label: 'Work Experience' },
    { id: 'internships', label: 'Internships' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'hackathons', label: 'Hackathons' },
    { id: 'leadership', label: 'Leadership' },
    { id: 'languages', label: 'Languages' },
    { id: 'preferences', label: 'Career Preferences' },
  ]

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-10 bg-surface border-b border-line px-6 py-4">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-ink tracking-tight">My Career</h1>
            <p className="text-sm text-muted mt-1">Master career profile — changes do not affect existing resumes</p>
          </div>
          <Button variant="secondary" size="md">
            Import Resume
          </Button>
        </div>
      </header>

      <div className="max-w-[1280px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
          <SectionNav sections={sections} activeSection={activeSection} onSectionChange={setActiveSection} />

          <div className="space-y-8">
            <PersonalInfoSection data={profile.personalInfo} />
            <SummarySection data={profile.summary} />
            <LinksSection data={profile.links} />
            <EducationSection data={profile.education} />
            <ExperiencesSection data={profile.experiences} type="full-time" />
            <ExperiencesSection data={profile.experiences} type="internship" />
            <SkillsSection skills={skills} />
            <ProjectsSection data={profile.projects} />
            <CertificationsSection data={profile.certifications} />
            <AchievementsSection data={profile.achievements} />
            <HackathonsSection data={profile.hackathons} />
            <LeadershipSection data={profile.leadership} />
            <LanguagesSection data={profile.languages} />
            <PreferencesSection data={profile.preferences} />
          </div>
        </div>
      </div>
    </div>
  )
}
