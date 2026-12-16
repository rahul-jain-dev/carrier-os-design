import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { ToastProvider } from './components/states/Toast'
import { ApplicationWorkspacePage } from './pages/ApplicationWorkspacePage'
import { ApplicationsPage } from './pages/ApplicationsPage'
import { AuthPage } from './pages/AuthPage'
import { HelpFeedbackPage } from './pages/HelpFeedbackPage'
import { HomeDashboard } from './pages/HomeDashboard'
import { JobAnalysisPage } from './pages/JobAnalysisPage'
import { LandingPage } from './pages/LandingPage'
import { MyCareerPage } from './pages/MyCareerPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { ResumeEditorPage } from './pages/ResumeEditorPage'
import { ResumesPage } from './pages/ResumesPage'
import { SettingsPage } from './pages/SettingsPage'

export function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />

          {/* Onboarding */}
          <Route path="/onboarding" element={<OnboardingPage />} />

          {/* Authenticated app routes under shared layout */}
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<HomeDashboard />} />
            <Route path="career" element={<MyCareerPage />} />
            <Route path="resumes" element={<ResumesPage />} />
            <Route path="resumes/:id" element={<ResumeEditorPage />} />
            <Route path="analysis" element={<JobAnalysisPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="applications/:id" element={<ApplicationWorkspacePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="help" element={<HelpFeedbackPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}

export default App
