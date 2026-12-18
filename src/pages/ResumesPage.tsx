import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs'
import { MyResumesTab } from '../components/resumes/MyResumesTab'
import { NewResumeModal, type NewResumeOptions } from '../components/resumes/NewResumeModal'
import { UploadedTab } from '../components/resumes/UploadedTab'
import { TemplatesTab } from '../components/resumes/TemplatesTab'

export function ResumesPage() {
  const [activeTab, setActiveTab] = useState('my-resumes')
  const [newResume, setNewResume] = useState<NewResumeOptions>()
  const closeNewResume = () => setNewResume(undefined)

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-surface px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-[1280px]">
          <h1 className="text-2xl font-semibold tracking-tight">Resumes</h1>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
        <Tabs defaultValue="my-resumes" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="max-w-full">
            <TabsTrigger value="my-resumes">My Resumes</TabsTrigger>
            <TabsTrigger value="uploaded">Uploaded</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="my-resumes" className="mt-6"><MyResumesTab onNew={setNewResume} /></TabsContent>
          <TabsContent value="uploaded" className="mt-6"><UploadedTab onCreate={setNewResume} /></TabsContent>
          <TabsContent value="templates" className="mt-6">
            <TemplatesTab onUse={(templateId) => {
              setNewResume({ kind: 'template', templateId })
            }} />
          </TabsContent>
        </Tabs>
      </div>

      {newResume && <NewResumeModal key={JSON.stringify(newResume)} initial={newResume} onClose={closeNewResume} onCreated={() => {
        setNewResume(undefined)
        setActiveTab('my-resumes')
      }} />}
    </div>
  )
}
