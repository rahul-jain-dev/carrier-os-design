import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/states/Toast';
import { Upload, Sparkles, Edit3, ArrowRight, FileText, Check } from 'lucide-react';

type OnboardingMode = 'choose' | 'ai-import' | 'resume-upload' | 'manual' | 'review';
type ConflictAction = 'keep' | 'replace' | 'both';

interface ExtractedItem {
  id: string;
  type: 'experience' | 'project' | 'education' | 'skill';
  title: string;
  content: string;
  approved: boolean;
  edited?: boolean;
}

interface ConflictItem {
  existing: { title: string; content: string };
  incoming: { title: string; content: string };
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [mode, setMode] = useState<OnboardingMode>('choose');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [pastedData, setPastedData] = useState('');
  const [extractedItems, setExtractedItems] = useState<ExtractedItem[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [manualData, setManualData] = useState({ name: '', email: '', headline: '', summary: '' });
  const [showConflictModal, setShowConflictModal] = useState(false);
  const [conflictItem, setConflictItem] = useState<ConflictItem | null>(null);

  const aiPrompt = `Please extract the following information from your resume or career history and format as structured text with clear section labels:

**Personal Info**
- Full name
- Email
- Phone
- Location

**Summary**
- Brief professional overview (2-3 sentences)

**Education**
For each: Degree, Field of Study, Institution, Location, Graduation Date, GPA (if strong)

**Experience**
For each: Role, Company, Location, Dates, 3-5 key achievement bullets with metrics

**Projects** (if applicable)
For each: Project name, Role, Dates, Brief description, Tech stack, Impact/metrics

**Skills**
Group by category (e.g., Languages, Frameworks, Tools, etc.)

**Links**
GitHub, LinkedIn, Portfolio (if applicable)`;

  const handleAIImport = () => {
    if (!pastedData.trim()) {
      showToast('error', 'Please paste your career information');
      return;
    }

    setLoading(true);
    // Simulate extraction
    setTimeout(() => {
      setExtractedItems([
        {
          id: '1',
          type: 'experience',
          title: 'Software Engineer I at Northstar Freight Tech',
          content: 'Full-stack engineer on Shipment Visibility team. Optimized PostgreSQL queries, reducing p95 API response time by 58%.',
          approved: false,
        },
        {
          id: '2',
          type: 'project',
          title: 'TracePulse - Distributed request tracer',
          content: 'Built OpenTelemetry-compatible trace collector in Go with React flamegraph UI. 190+ GitHub stars.',
          approved: false,
        },
        {
          id: '3',
          type: 'education',
          title: 'BS Computer Science - University of Washington',
          content: 'GPA: 3.82/4.00, Magna Cum Laude, Dean\'s List (6 Quarters)',
          approved: false,
        },
        {
          id: '4',
          type: 'skill',
          title: 'Core Skills',
          content: 'TypeScript, React, Node.js, Go, PostgreSQL, Redis, Tailwind CSS, Docker, AWS',
          approved: false,
        },
      ]);
      setMode('review');
      setLoading(false);
    }, 1500);
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
      showToast('error', 'Please upload a PDF or DOCX file');
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 150);

    setTimeout(() => {
      clearInterval(interval);
      setExtractedItems([
        {
          id: '1',
          type: 'experience',
          title: 'Software Engineer I at Northstar Freight Tech',
          content: 'Full-stack engineer on Shipment Visibility team. Built idempotent webhook worker processing 95K daily events.',
          approved: false,
        },
        {
          id: '2',
          type: 'education',
          title: 'BS Computer Science - University of Washington',
          content: 'GPA: 3.82/4.00, Graduated June 2024',
          approved: false,
        },
      ]);
      setMode('review');
      setLoading(false);
      showToast('success', 'Resume parsed successfully');
    }, 2000);
  };

  const handleManualNext = () => {
    if (currentStep === 0) {
      if (!manualData.name || !manualData.email) {
        showToast('error', 'Please fill in required fields');
        return;
      }
      setCurrentStep(1);
    } else if (currentStep === 1) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        showToast('success', 'Profile created successfully');
        navigate('/app');
      }, 800);
    }
  };

  const handleSkip = () => {
    navigate('/app');
  };

  const toggleItemApproval = (id: string) => {
    setExtractedItems((items) =>
      items.map((item) => (item.id === id ? { ...item, approved: !item.approved } : item))
    );
  };

  const handleEditItem = (id: string, newContent: string) => {
    setExtractedItems((items) =>
      items.map((item) => (item.id === id ? { ...item, content: newContent, edited: true } : item))
    );
  };

  const handleReviewComplete = () => {
    const approvedCount = extractedItems.filter((item) => item.approved).length;

    if (approvedCount === 0) {
      showToast('error', 'Please approve at least one item');
      return;
    }

    // Simulate conflict detection
    if (approvedCount > 0 && Math.random() > 0.7) {
      setConflictItem({
        existing: {
          title: 'Software Engineer I at Northstar Freight Tech',
          content: 'Jul 2024 - Present · Full-stack engineer working on dispatch APIs',
        },
        incoming: {
          title: 'Software Engineer I at Northstar Freight Tech',
          content: 'Jul 2024 - Present · Full-stack engineer on Shipment Visibility team',
        },
      });
      setShowConflictModal(true);
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      showToast('success', `${approvedCount} items added to your career profile`);
      navigate('/app');
    }, 1000);
  };

  const handleConflictResolve = (action: ConflictAction) => {
    setShowConflictModal(false);
    setConflictItem(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const message =
        action === 'keep'
          ? 'Kept existing item'
          : action === 'replace'
            ? 'Replaced with new item'
            : 'Both items saved';
      showToast('success', message);
      navigate('/app');
    }, 800);
  };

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
              Upload your existing resume (PDF or DOCX) and we will extract your information
            </p>
            <span className="text-sm font-mono text-[var(--color-ink-muted)]">PDF/DOCX</span>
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
          {aiPrompt}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            navigator.clipboard.writeText(aiPrompt);
            showToast('success', 'Prompt copied to clipboard');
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
        <Textarea
          value={pastedData}
          onChange={(e) => setPastedData(e.target.value)}
          placeholder="Paste the AI-generated career information here..."
          rows={12}
          disabled={loading}
        />
        <div className="flex gap-3 mt-4">
          <Button onClick={handleAIImport} disabled={loading || !pastedData.trim()}>
            {loading ? 'Processing...' : 'Import and review'}
          </Button>
          <Button variant="ghost" onClick={() => setMode('choose')} disabled={loading}>
            Cancel
          </Button>
        </div>
      </Card>
    </div>
  );

  const renderResumeUpload = () => (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => setMode('choose')}
        className="text-sm text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] mb-6"
      >
        ← Back to options
      </button>

      <h1 className="text-3xl font-semibold text-[var(--color-ink)] mb-3">Resume import</h1>
      <p className="text-[var(--color-ink-muted)] mb-8">Upload your resume and we will extract your information</p>

      <Card>
        <div className="border-2 border-dashed border-[var(--color-border)] rounded p-12 text-center">
          <FileText className="mx-auto mb-4 text-[var(--color-ink-muted)]" size={48} />
          <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-2">
            {loading ? 'Processing your resume...' : 'Upload your resume'}
          </h3>
          <p className="text-sm text-[var(--color-ink-muted)] mb-4">PDF or DOCX, up to 5MB</p>

          {loading && uploadProgress > 0 && (
            <div className="max-w-xs mx-auto mb-4">
              <div className="w-full bg-[var(--color-subtle)] rounded-full h-2">
                <div
                  className="bg-[var(--color-primary)] h-2 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-[var(--color-ink-muted)] mt-2">{uploadProgress}%</p>
            </div>
          )}

          {!loading && (
            <label className="inline-block cursor-pointer">
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={handleResumeUpload}
                className="hidden"
              />
              <span className="inline-flex items-center justify-center font-medium transition-colors px-4 py-2 text-base bg-[var(--color-primary)] text-white hover:opacity-90">
                Choose file
              </span>
            </label>
          )}
        </div>

        <div className="mt-6">
          <Button variant="ghost" onClick={() => setMode('choose')} disabled={loading}>
            Cancel
          </Button>
        </div>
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
              <Button onClick={handleManualNext} disabled={loading}>
                {loading ? 'Creating profile...' : 'Complete setup'}
              </Button>
              <Button variant="ghost" onClick={() => setCurrentStep(0)} disabled={loading}>
                Back
              </Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );

  const renderReview = () => (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold text-[var(--color-ink)] mb-3">Review and approve</h1>
      <p className="text-[var(--color-ink-muted)] mb-8">
        Review extracted items. Edit if needed, then approve the ones you want to add.
      </p>

      <div className="space-y-4 mb-6">
        {extractedItems.map((item) => (
          <Card key={item.id} className={item.approved ? 'border-[var(--color-match)]' : ''}>
            <div className="flex items-start gap-3">
              <button
                onClick={() => toggleItemApproval(item.id)}
                className={`mt-1 w-6 h-6 rounded border flex items-center justify-center flex-shrink-0 ${
                  item.approved
                    ? 'bg-[var(--color-match)] border-[var(--color-match)] text-white'
                    : 'border-[var(--color-border)] hover:border-[var(--color-primary)]'
                }`}
              >
                {item.approved && <Check size={16} />}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="text-xs font-mono text-[var(--color-ink-muted)] uppercase">{item.type}</span>
                    <h3 className="text-base font-semibold text-[var(--color-ink)]">{item.title}</h3>
                  </div>
                  {item.edited && (
                    <span className="text-xs font-mono text-[var(--color-secondary)]">Edited</span>
                  )}
                </div>
                <Textarea
                  value={item.content}
                  onChange={(e) => handleEditItem(item.id, e.target.value)}
                  rows={2}
                  className="text-sm"
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex gap-3">
        <Button onClick={handleReviewComplete} disabled={loading || extractedItems.filter((i) => i.approved).length === 0}>
          {loading ? 'Saving...' : `Add ${extractedItems.filter((i) => i.approved).length} items`}
        </Button>
        <Button variant="ghost" onClick={() => setMode('choose')} disabled={loading}>
          Cancel
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <div className="min-h-screen p-6 py-12">
        {mode === 'choose' && renderChooseMode()}
        {mode === 'ai-import' && renderAIImport()}
        {mode === 'resume-upload' && renderResumeUpload()}
        {mode === 'manual' && renderManual()}
        {mode === 'review' && renderReview()}
      </div>

      <Modal open={showConflictModal} onClose={() => setShowConflictModal(false)} title="Duplicate detected">
        <div className="space-y-6">
          <p className="text-sm text-[var(--color-ink-muted)]">
            We found a similar item in your profile. How would you like to handle this?
          </p>

          {conflictItem && (
            <div className="space-y-4">
              <div className="border border-[var(--color-border)] p-4">
                <h4 className="text-sm font-semibold text-[var(--color-ink)] mb-2">Existing</h4>
                <p className="text-sm font-semibold text-[var(--color-ink)]">{conflictItem.existing.title}</p>
                <p className="text-sm text-[var(--color-ink-muted)] mt-1">{conflictItem.existing.content}</p>
              </div>

              <div className="border border-[var(--color-border)] p-4">
                <h4 className="text-sm font-semibold text-[var(--color-ink)] mb-2">Incoming</h4>
                <p className="text-sm font-semibold text-[var(--color-ink)]">{conflictItem.incoming.title}</p>
                <p className="text-sm text-[var(--color-ink-muted)] mt-1">{conflictItem.incoming.content}</p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Button onClick={() => handleConflictResolve('keep')} variant="ghost">
              Keep existing
            </Button>
            <Button onClick={() => handleConflictResolve('replace')}>Replace with new</Button>
            <Button onClick={() => handleConflictResolve('both')} variant="ghost">
              Keep both
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
