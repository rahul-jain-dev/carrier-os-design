import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { CareerImportInput, type ParsedCareerImport } from '../components/shared/CareerImportInput';
import { CareerImportReview } from '../components/shared/CareerImportReview';
import { importPrompt, parseCareerImport } from '../components/shared/careerImport';
import { useAppData } from '../store/AppDataContext';
import { useToast } from '../components/states/Toast';
import { Upload, Sparkles, Edit3, ArrowRight, FileText } from 'lucide-react';

type OnboardingMode = 'choose' | 'ai-import' | 'resume-upload' | 'manual' | 'review';
type ImportMode = 'ai-import' | 'resume-upload';

export function OnboardingPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { updateCareer } = useAppData();
  const [mode, setMode] = useState<OnboardingMode>('choose');
  const [pastedData, setPastedData] = useState('');
  const [parsed, setParsed] = useState<ParsedCareerImport>();
  const [importMode, setImportMode] = useState<ImportMode>('ai-import');
  const [currentStep, setCurrentStep] = useState(0);
  const [manualData, setManualData] = useState({ name: '', email: '', headline: '', summary: '' });

  function review(items: ParsedCareerImport, from: ImportMode) {
    setParsed(items);
    setImportMode(from);
    setMode('review');
  }

  async function handleResumeUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.txt')) {
      showToast('error', 'Choose a plain text file or paste the text from your resume.');
      return;
    }
    try {
      const text = await file.text();
      setPastedData(text);
      const items = parseCareerImport(text);
      if (items.items.length) review(items, 'resume-upload');
      else showToast('info', 'Add section labels to your resume text before reviewing.');
    } catch {
      showToast('error', 'The file could not be read. Paste your resume text to continue.');
    }
  }

  function handleManualNext() {
    const fullName = manualData.name.trim();
    const email = manualData.email.trim();
    if (!fullName || !email) {
      showToast('error', 'Please fill in required fields');
      return;
    }
    if (currentStep === 0) {
      setCurrentStep(1);
      return;
    }
    updateCareer((current) => ({
      ...current,
      profile: {
        ...current.profile,
        personalInfo: {
          ...current.profile.personalInfo,
          fullName,
          email,
          headline: manualData.headline.trim() || current.profile.personalInfo.headline,
        },
        summary: manualData.summary.trim() || current.profile.summary,
      },
    }));
    showToast('success', 'Career profile saved.');
    navigate('/app');
  }

  const handleSkip = () => navigate('/app');

  const renderChooseMode = () => (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-semibold text-[var(--color-ink)] mb-3">Welcome to your Career OS</h1>
        <p className="text-lg text-[var(--color-ink-muted)]">Choose how you want to get started</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="cursor-pointer hover:border-[var(--color-primary)] transition-colors" onClick={() => setMode('ai-import')}>
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center mb-4">
              <Sparkles className="text-[var(--color-primary)]" size={24} />
            </div>
            <h2 className="text-xl font-semibold text-[var(--color-ink)] mb-2">AI-assisted import</h2>
            <p className="text-[var(--color-ink-muted)] mb-4">
              Copy a prompt, paste into ChatGPT/Claude/Gemini, then paste the result back here
            </p>
            <span className="text-sm font-mono text-[var(--color-secondary)]">Recommended</span>
          </div>
        </Card>

        <Card className="cursor-pointer hover:border-[var(--color-primary)] transition-colors" onClick={() => setMode('resume-upload')}>
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center mb-4">
              <Upload className="text-[var(--color-primary)]" size={24} />
            </div>
            <h2 className="text-xl font-semibold text-[var(--color-ink)] mb-2">Resume import</h2>
            <p className="text-[var(--color-ink-muted)] mb-4">
              Choose a plain text resume or paste text from your existing resume
            </p>
            <span className="text-sm text-ink-muted">Plain text</span>
          </div>
        </Card>

        <Card className="cursor-pointer hover:border-[var(--color-primary)] transition-colors" onClick={() => setMode('manual')}>
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center mb-4">
              <Edit3 className="text-[var(--color-primary)]" size={24} />
            </div>
            <h2 className="text-xl font-semibold text-[var(--color-ink)] mb-2">Manual setup</h2>
            <p className="text-[var(--color-ink-muted)] mb-4">
              Fill out a short form to create your career profile from scratch
            </p>
            <span className="text-sm font-mono text-[var(--color-ink-muted)]">3-5 minutes</span>
          </div>
        </Card>

        <Card className="cursor-pointer hover:border-[var(--color-primary)] transition-colors" onClick={handleSkip}>
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center mb-4">
              <ArrowRight className="text-[var(--color-primary)]" size={24} />
            </div>
            <h2 className="text-xl font-semibold text-[var(--color-ink)] mb-2">Skip for now</h2>
            <p className="text-[var(--color-ink-muted)] mb-4">
              Go straight to your dashboard and set up your profile later
            </p>
            <span className="text-sm font-mono text-[var(--color-ink-muted)]">Start exploring</span>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderAIImport = () => (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => setMode('choose')}
        className="text-sm text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-6"
      >
        ← Back to options
      </button>

      <h1 className="text-3xl font-semibold text-[var(--color-ink)] mb-3">AI-assisted import</h1>
      <p className="text-[var(--color-ink-muted)] mb-8">Follow these steps to import your career information</p>

      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-[var(--color-ink)] mb-3">Step 1: Copy this prompt</h2>
        <div className="bg-[var(--color-subtle)] p-4 rounded font-mono text-sm text-[var(--color-ink)] mb-3 whitespace-pre-wrap">
          {importPrompt}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(importPrompt);
              showToast('success', 'Prompt copied to clipboard');
            } catch {
              showToast('error', 'Select and copy the prompt above.');
            }
          }}
        >
          Copy prompt
        </Button>
      </Card>

      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-[var(--color-ink)] mb-3">Step 2: Get AI response</h2>
        <p className="text-sm text-[var(--color-ink-muted)] mb-3">
          Paste the prompt into ChatGPT, Claude, or Gemini, and copy the response
        </p>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-[var(--color-ink)] mb-3">Step 3: Paste response here</h2>
        <CareerImportInput text={pastedData} onTextChange={setPastedData}
          onReview={(items) => review(items, 'ai-import')} onCancel={() => setMode('choose')} />
      </Card>
    </div>
  );

  const renderResumeUpload = () => (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-3 text-3xl font-semibold text-ink">Import resume text</h1>
      <p className="mb-6 text-ink-secondary">Open your resume and copy its text, or choose a plain text file.</p>
      <Card className="space-y-4">
        <label className="flex items-center gap-2 text-sm font-medium">
          <FileText size={20} />
          Resume text file
          <Input type="file" accept=".txt,text/plain" onChange={handleResumeUpload} />
        </label>
        <CareerImportInput text={pastedData} onTextChange={setPastedData}
          onReview={(items) => review(items, 'resume-upload')} onCancel={() => setMode('choose')} />
      </Card>
    </div>
  );

  const renderManual = () => (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => setMode('choose')}
        className="text-sm text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-6"
      >
        ← Back to options
      </button>

      <h1 className="text-3xl font-semibold text-[var(--color-ink)] mb-3">Manual setup</h1>
      <p className="text-[var(--color-ink-muted)] mb-2">Step {currentStep + 1} of 2</p>
      <div className="flex gap-2 mb-8">
        <div className={`flex-1 h-1 rounded ${currentStep >= 0 ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'}`}></div>
        <div className={`flex-1 h-1 rounded ${currentStep >= 1 ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'}`}></div>
      </div>

      <Card>
        {currentStep === 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-[var(--color-ink)] mb-4">Basic information</h2>
            <div>
              <label className="block text-sm font-medium text-[var(--color-ink)] mb-1">
                Full name <span className="text-[var(--color-status-rejected)]">*</span>
              </label>
              <Input
                value={manualData.name}
                onChange={(e) => setManualData({ ...manualData, name: e.target.value })}
                placeholder="Maya Lin"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-ink)] mb-1">
                Email <span className="text-[var(--color-status-rejected)]">*</span>
              </label>
              <Input
                type="email"
                value={manualData.email}
                onChange={(e) => setManualData({ ...manualData, email: e.target.value })}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-ink)] mb-1">Professional headline</label>
              <Input
                value={manualData.headline}
                onChange={(e) => setManualData({ ...manualData, headline: e.target.value })}
                placeholder="Software Engineer specializing in TypeScript and React"
              />
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-[var(--color-ink)] mb-4">Professional summary</h2>
            <div>
              <label className="block text-sm font-medium text-[var(--color-ink)] mb-1">Summary (optional)</label>
              <Textarea
                value={manualData.summary}
                onChange={(e) => setManualData({ ...manualData, summary: e.target.value })}
                placeholder="A brief overview of your experience and goals..."
                rows={6}
              />
              <p className="text-sm text-[var(--color-ink-muted)] mt-2">
                Education, experience and skills can be added later in My Career
              </p>
            </div>
          </div>
        )}

        <div className="flex gap-3 mt-6">
          {currentStep === 0 && (
            <>
              <Button onClick={handleManualNext}>Next</Button>
              <Button variant="ghost" onClick={() => setMode('choose')}>
                Cancel
              </Button>
            </>
          )}
          {currentStep === 1 && (
            <>
              <Button onClick={handleManualNext}>
                Complete setup
              </Button>
              <Button variant="ghost" onClick={() => setCurrentStep(0)}>
                Back
              </Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen p-6 py-12">
      {mode === 'choose' && renderChooseMode()}
      {mode === 'ai-import' && renderAIImport()}
      {mode === 'resume-upload' && renderResumeUpload()}
      {mode === 'manual' && renderManual()}
      {mode === 'review' && parsed && (
        <CareerImportReview initialItems={parsed.items} skippedLines={parsed.skippedLines}
          onCancel={() => setMode(importMode)} onComplete={() => navigate('/app')} />
      )}
    </div>
  );
}
