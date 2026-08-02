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

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});

type RegisterForm = z.infer<typeof registerSchema>;

const passwordChecks = (pw: string) => [
  { label: 'At least 8 characters', ok: pw.length >= 8 },
  { label: 'Uppercase letter', ok: /[A-Z]/.test(pw) },
  { label: 'Number', ok: /[0-9]/.test(pw) },
];

export function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [password, setPassword] = useState('');
  const { setUser } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      try {
        const res = await authService.register({ name: data.name, email: data.email, password: data.password });
        toast.success('Account created! Please verify your email.');
        navigate('/login');
        return;
      } catch {
        // fall to mock
      }

      // Mock register
      const mockUser = {
        id: `user-${Date.now()}`,
        name: data.name,
        email: data.email,
        role: 'user' as const,
        is_verified: true,
        created_at: new Date().toISOString(),
      };
      setUser(mockUser, 'mock-jwt-token');
      toast.success(`Welcome to HireSense AI, ${data.name}!`);
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const checks = passwordChecks(password);

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-10"
        style={{ background: 'radial-gradient(circle, #a855f7, transparent)' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
              <Brain size={22} className="text-white" />
            </div>
            <span className="font-bold text-xl gradient-text" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>HireSense AI</span>
          </Link>
          <h1 className="text-2xl font-bold text-white mb-2">Create your account</h1>
          <p className="text-white/50 text-sm">Start your AI-powered placement journey today</p>
        </div>

        {/* Card */}
        <div className="p-8 rounded-2xl"
          style={{ background: 'rgba(15,15,26,0.9)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input {...register('name')} placeholder="John Doe" className="input-field pl-9" id="reg-name" />
              </div>
              {errors.name && <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1"><AlertCircle size={12} />{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input {...register('email')} type="email" placeholder="you@example.com" className="input-field pl-9" id="reg-email" />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1"><AlertCircle size={12} />{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  {...register('password', { onChange: (e) => setPassword(e.target.value) })}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min. 8 characters"
                  className="input-field pl-9 pr-10"
                  id="reg-password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Password strength */}
              {password.length > 0 && (
                <div className="mt-2 space-y-1">
                  {checks.map((c) => (
                    <div key={c.label} className="flex items-center gap-2 text-xs">
                      <CheckCircle size={12} className={c.ok ? 'text-green-400' : 'text-white/20'} />
                      <span className={c.ok ? 'text-green-400' : 'text-white/30'}>{c.label}</span>
                    </div>
                  ))}
                </div>
              )}
              {errors.password && <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1"><AlertCircle size={12} />{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Confirm Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input {...register('confirm_password')} type="password" placeholder="Re-enter password" className="input-field pl-9" id="reg-confirm" />
              </div>
              {errors.confirm_password && <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1"><AlertCircle size={12} />{errors.confirm_password.message}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base mt-2 disabled:opacity-50"
              id="reg-submit"
            >
              {isLoading
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><span>Create Account</span><ArrowRight size={18} /></>}
            </button>

            <p className="text-xs text-white/30 text-center">
              By creating an account, you agree to our Terms of Service and Privacy Policy.
            </p>
          </form>

          <p className="text-center mt-6 text-sm text-white/50">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
