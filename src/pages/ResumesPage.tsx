import { useState } from 'react'
import { Tabs, TabsList, TabsTrigger } from '../components/ui/Tabs'
import { MyResumesTab } from '../components/resumes/MyResumesTab'
import { UploadedTab } from '../components/resumes/UploadedTab'
import { TemplatesTab } from '../components/resumes/TemplatesTab'

export function ResumesPage() {
  const [activeTab, setActiveTab] = useState('my-resumes')

  const tabs = [
    { id: 'my-resumes', label: 'My Resumes' },
    { id: 'uploaded', label: 'Uploaded' },
    { id: 'templates', label: 'Templates' },
  ]

  return (
    <div className="min-h-screen bg-canvas">
      <header className="bg-surface border-b border-line px-6 py-6">
        <div className="max-w-[1280px] mx-auto">
          <h1 className="text-2xl font-semibold text-ink tracking-tight">Resumes</h1>
          <p className="text-sm text-muted mt-1">Create, edit, and manage your resume versions and templates</p>
        </div>
      </header>

      <div className="max-w-[1280px] mx-auto px-6 py-6">
        <Tabs defaultValue="my-resumes" value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            {tabs.map(({ id, label }) => (
              <TabsTrigger key={id} value={id}>{label}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="mt-6">
          {activeTab === 'my-resumes' && <MyResumesTab />}
          {activeTab === 'uploaded' && <UploadedTab />}
          {activeTab === 'templates' && <TemplatesTab />}
        </div>
      </div>
    </div>
  )
}
