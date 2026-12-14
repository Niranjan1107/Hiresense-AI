import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Mail, Lock, User, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../stores';
import toast from 'react-hot-toast';
import { authService } from '../services/api';
import { signInWithGooglePopup } from '../lib/firebase';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain an uppercase letter')
      .regex(/[0-9]/, 'Must contain a number'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

const passwordChecks = (pw: string) => [
  { label: 'At least 8 characters', ok: pw.length >= 8 },
  { label: 'Uppercase letter', ok: /[A-Z]/.test(pw) },
  { label: 'Number', ok: /[0-9]/.test(pw) },
];

function getGoogleErrorMessage(err: any): string {
  const code = err?.code || '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in was cancelled.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not authorized for Google Sign-In in Firebase.';
  }
  return err?.response?.data?.message || err?.message || 'Unable to continue with Google right now.';
}

export function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const { setUser } = useAuthStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setServerError(null);
    try {
      const res = await authService.register({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      const { user, access_token } = res.data.data;
      setUser(user, access_token);
      toast.success(`Welcome to HireSense AI, ${user.name}!`);
      navigate('/dashboard');
    } catch (err: any) {
      const message =
        err?.response?.data?.message || 'Registration failed. Please check your details and try again.';
      setServerError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setServerError(null);
    try {
      const { idToken } = await signInWithGooglePopup();
      const res = await authService.googleLogin(idToken);
      const { user, access_token } = res.data.data;
      setUser(user, access_token);
      toast.success(`Welcome to HireSense AI, ${user.name}!`);
      navigate('/dashboard');
    } catch (err: any) {
      const message = getGoogleErrorMessage(err);
      setServerError(message);
      toast.error(message);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const checks = passwordChecks(password);
  const busy = isLoading || isGoogleLoading;

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-7">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
            >
              <Brain size={21} className="text-white" />
            </div>
            <span
              className="font-bold text-xl tracking-tight"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
            >
              HireSense AI
            </span>
          </Link>
          <h1
            className="text-2xl font-bold mb-1.5"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}
          >
            Create your account
          </h1>
          <p className="text-sm" style={{ color: 'var(--hs-text-muted)' }}>
            Start analyzing resumes, job descriptions, and skill gaps
          </p>
        </div>

        <div className="saas-card p-7">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={busy}
            id="reg-google"
            className="w-full mb-5 px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50"
            style={{
              backgroundColor: 'var(--hs-surface-muted)',
              border: '1px solid var(--hs-border-strong)',
              color: 'var(--hs-text)',
            }}
          >
            {isGoogleLoading ? (
              <div className="w-4 h-4 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
            )}
            <span>Continue with Google</span>
          </button>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full" style={{ borderTop: '1px solid var(--hs-border)' }} />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span
                className="px-2.5"
                style={{ backgroundColor: 'var(--hs-surface)', color: 'var(--hs-text-subtle)' }}
              >
                or register with email
              </span>
            </div>
          </div>

          {serverError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-500 flex items-center gap-2">
              <AlertCircle size={14} className="flex-shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
                Full Name
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--hs-text-subtle)' }} />
                <input {...register('name')} placeholder="Priya Sharma" className="input-field pl-10" id="reg-name" />
              </div>
              {errors.name && (
                <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--hs-text-subtle)' }} />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  className="input-field pl-10"
                  id="reg-email"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--hs-text-subtle)' }} />
                <input
                  {...register('password', { onChange: (e) => setPassword(e.target.value) })}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min. 8 characters"
                  className="input-field pl-10 pr-10"
                  id="reg-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--hs-text-subtle)' }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {password.length > 0 && (
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {checks.map((c) => (
                    <div key={c.label} className="flex items-center gap-1 text-[11px]">
                      <CheckCircle size={11} className={c.ok ? 'text-emerald-500' : 'text-slate-400'} />
                      <span className={c.ok ? 'text-emerald-500' : 'text-slate-400'}>{c.label}</span>
                    </div>
                  ))}
                </div>
              )}
              {errors.password && (
                <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
                Confirm Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--hs-text-subtle)' }} />
                <input
                  {...register('confirm_password')}
                  type="password"
                  placeholder="Re-enter password"
                  className="input-field pl-10"
                  id="reg-confirm"
                />
              </div>
              {errors.confirm_password && (
                <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.confirm_password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="btn-primary w-full flex items-center justify-center gap-2 py-2.5 disabled:opacity-50"
              id="reg-submit"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Create Account <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="text-center mt-5 text-xs" style={{ color: 'var(--hs-text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-500 hover:underline font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
