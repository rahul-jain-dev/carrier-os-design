import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { ErrorBanner } from '../components/states/ErrorBanner';
import { useToast } from '../components/states/Toast';

type AuthMode = 'signin' | 'signup' | 'verify-email' | 'forgot-password' | 'reset-password';

interface FormErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
  name?: string;
  code?: string;
}

export function AuthPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [isReturningUser] = useState(false); // Mock: would check localStorage/session

  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (mode === 'signin' || mode === 'signup' || mode === 'reset-password') {
      if (!password) {
        newErrors.password = 'Password is required';
      } else if (password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
      }
    }

    if (mode === 'signup') {
      if (!name) {
        newErrors.name = 'Name is required';
      }
      if (password !== confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    if (mode === 'verify-email' && !verificationCode) {
      newErrors.code = 'Verification code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');

    if (!validateForm()) return;

    setLoading(true);

    // Mock authentication logic
    setTimeout(() => {
      setLoading(false);

      if (mode === 'signin') {
        showToast('success', 'Welcome back!');
        navigate(isReturningUser ? '/app' : '/onboarding');
      } else if (mode === 'signup') {
        setMode('verify-email');
        showToast('info', `Verification code sent to ${email}`);
      } else if (mode === 'verify-email') {
        showToast('success', 'Email verified successfully!');
        navigate('/onboarding');
      } else if (mode === 'forgot-password') {
        showToast('success', `Password reset link sent to ${email}`);
        setMode('signin');
      } else if (mode === 'reset-password') {
        showToast('success', 'Password reset successfully!');
        setMode('signin');
      }
    }, 1200);
  };

  const handleGoogleSignIn = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      showToast('success', 'Signed in with Google');
      navigate(isReturningUser ? '/app' : '/onboarding');
    }, 800);
  };

  const renderSignIn = () => (
    <>
      <h1 className="text-3xl font-semibold text-[var(--color-ink)] mb-2">Welcome back</h1>
      <p className="text-[var(--color-ink-muted)] mb-8">Sign in to continue to your career dashboard</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            Email
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            placeholder="you@example.com"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            Password
          </label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            placeholder="••••••••"
            disabled={loading}
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setMode('forgot-password')}
            className="text-sm text-[var(--color-primary)] hover:underline"
            disabled={loading}
          >
            Forgot password?
          </button>
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--color-border)]"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-[var(--color-surface)] text-[var(--color-ink-muted)]">Or</span>
          </div>
        </div>

        <Button type="button" variant="ghost" className="w-full" onClick={handleGoogleSignIn} disabled={loading}>
          Continue with Google
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-ink-muted)]">
        {"Don't have an account? "}
        <button
          onClick={() => setMode('signup')}
          className="text-[var(--color-primary)] hover:underline font-medium"
          disabled={loading}
        >
          Sign up
        </button>
      </p>
    </>
  );

  const renderSignUp = () => (
    <>
      <h1 className="text-3xl font-semibold text-[var(--color-ink)] mb-2">Create your account</h1>
      <p className="text-[var(--color-ink-muted)] mb-8">Start building your career operating system</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            Full name
          </label>
          <Input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            placeholder="Maya Lin"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            Email
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            placeholder="you@example.com"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            Password
          </label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            placeholder="At least 8 characters"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            Confirm password
          </label>
          <Input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
            placeholder="••••••••"
            disabled={loading}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </Button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--color-border)]"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-[var(--color-surface)] text-[var(--color-ink-muted)]">Or</span>
          </div>
        </div>

        <Button type="button" variant="ghost" className="w-full" onClick={handleGoogleSignIn} disabled={loading}>
          Continue with Google
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-ink-muted)]">
        Already have an account?{' '}
        <button
          onClick={() => setMode('signin')}
          className="text-[var(--color-primary)] hover:underline font-medium"
          disabled={loading}
        >
          Sign in
        </button>
      </p>
    </>
  );

  const renderVerifyEmail = () => (
    <>
      <h1 className="text-3xl font-semibold text-[var(--color-ink)] mb-2">Verify your email</h1>
      <p className="text-[var(--color-ink-muted)] mb-8">
        {`We've sent a verification code to ${email}`}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="code" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            Verification code
          </label>
          <Input
            id="code"
            type="text"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            error={errors.code}
            placeholder="Enter 6-digit code"
            disabled={loading}
            maxLength={6}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Verifying...' : 'Verify email'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-ink-muted)]">
        {"Didn't receive the code? "}
        <button className="text-[var(--color-primary)] hover:underline font-medium" disabled={loading}>
          Resend
        </button>
      </p>
    </>
  );

  const renderForgotPassword = () => (
    <>
      <h1 className="text-3xl font-semibold text-[var(--color-ink)] mb-2">Reset your password</h1>
      <p className="text-[var(--color-ink-muted)] mb-8">
        {`Enter your email address and we'll send you a password reset link`}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            Email
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            placeholder="you@example.com"
            disabled={loading}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Sending...' : 'Send reset link'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--color-ink-muted)]">
        Remember your password?{' '}
        <button
          onClick={() => setMode('signin')}
          className="text-[var(--color-primary)] hover:underline font-medium"
          disabled={loading}
        >
          Sign in
        </button>
      </p>
    </>
  );

  const renderResetPassword = () => (
    <>
      <h1 className="text-3xl font-semibold text-[var(--color-ink)] mb-2">Create new password</h1>
      <p className="text-[var(--color-ink-muted)] mb-8">Enter a new password for your account</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            New password
          </label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            placeholder="At least 8 characters"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            Confirm new password
          </label>
          <Input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
            placeholder="••••••••"
            disabled={loading}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Resetting...' : 'Reset password'}
        </Button>
      </form>
    </>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="absolute top-6 left-6">
        <Link to="/" className="flex items-center gap-2 text-[var(--color-ink)] hover:text-[var(--color-primary)]">
          <div className="w-8 h-8 bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-sm">
            P
          </div>
          <span className="font-heading font-semibold">Personal Job Assistant</span>
        </Link>
      </div>

      <Card className="w-full max-w-md">
        {generalError && <ErrorBanner message={generalError} onDismiss={() => setGeneralError('')} className="mb-6" />}

        {mode === 'signin' && renderSignIn()}
        {mode === 'signup' && renderSignUp()}
        {mode === 'verify-email' && renderVerifyEmail()}
        {mode === 'forgot-password' && renderForgotPassword()}
        {mode === 'reset-password' && renderResetPassword()}
      </Card>
    </div>
  );
}
