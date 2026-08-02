import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Brain, Zap, Target, TrendingUp, Shield, Award,
  ArrowRight, Play, CheckCircle, Star, Users, BarChart3,
  Code2, Mic, FileText, Map, MessageSquare, Briefcase
} from 'lucide-react';

const features = [
  { icon: FileText, title: 'Smart Resume Analysis', desc: 'AI-powered ATS scoring with detailed improvement suggestions', color: '#6366f1' },
  { icon: Briefcase, title: 'JD Match Engine', desc: 'Compare your resume against job descriptions — see exact skill gaps', color: '#a855f7' },
  { icon: Mic, title: 'AI Mock Interviews', desc: 'Adaptive questions from Gemini AI based on your profile and role', color: '#22d3ee' },
  { icon: Code2, title: 'Coding Challenges', desc: 'Monaco editor with real test cases and AI code review', color: '#f59e0b' },
  { icon: TrendingUp, title: 'Progress Analytics', desc: 'Track interview scores, confidence, and skill growth over time', color: '#10b981' },
  { icon: Map, title: 'Personalized Roadmap', desc: 'AI-generated weekly learning plan tailored to your target role', color: '#ef4444' },
  { icon: MessageSquare, title: 'AI Chat Mentor', desc: 'Ask anything — DSA, DBMS, HR tips, coding help, 24/7', color: '#8b5cf6' },
  { icon: Shield, title: 'Company Mode', desc: 'Practice in the style of Google, Amazon, TCS, Zoho, and more', color: '#0ea5e9' },
];

const stats = [
  { value: '50K+', label: 'Students Placed' },
  { value: '94%', label: 'Success Rate' },
  { value: '200+', label: 'Companies' },
  { value: '1M+', label: 'Interviews Conducted' },
];

const testimonials = [
  { name: 'Priya Sharma', role: 'SDE @ Google', avatar: 'P', quote: 'HireSense AI helped me crack Google in just 6 weeks. The adaptive mock interviews were spot-on!', rating: 5 },
  { name: 'Arjun Nair', role: 'Frontend Dev @ Freshworks', avatar: 'A', quote: 'The resume analyzer boosted my ATS score from 52% to 89%. Got 3 interview calls the next week!', rating: 5 },
  { name: 'Divya Rajan', role: 'Data Analyst @ Amazon', avatar: 'D', quote: 'The personalized roadmap kept me on track. The AI mentor answered all my doubts instantly.', rating: 5 },
];



// Floating particle component
const Particle = ({ delay, size }: { delay: number; size: number }) => (
  <motion.div
    className="absolute rounded-full opacity-20"
    style={{
      width: size,
      height: size,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      background: 'linear-gradient(135deg, #6366f1, #a855f7)',
    }}
    animate={{
      y: [0, -30, 0],
      opacity: [0.1, 0.3, 0.1],
      scale: [1, 1.2, 1],
    }}
    transition={{
      duration: 4 + Math.random() * 3,
      delay,
      repeat: Infinity,
      ease: 'easeInOut',
    }}
  />
);

export function LandingPage() {
  return (
    <div className="min-h-screen mesh-bg overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4"
        style={{ background: 'rgba(10,10,15,0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
            <Brain size={20} className="text-white" />
          </div>
          <span className="font-bold text-lg gradient-text" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>HireSense AI</span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm text-white/60">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
          <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary text-sm py-2 px-4">Sign In</Link>
          <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started Free</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-24 overflow-hidden">
        {/* Background particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 15 }, (_, i) => (
            <Particle key={i} delay={i * 0.3} size={4 + Math.random() * 8} />
          ))}
          {/* Big glow orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
            style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
            style={{ background: 'radial-gradient(circle, #a855f7, transparent)' }} />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full opacity-5 blur-3xl"
            style={{ background: 'radial-gradient(circle, #22d3ee, transparent)' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-center max-w-5xl relative z-10"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
            style={{
              background: 'rgba(99, 102, 241, 0.15)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              color: '#818cf8',
            }}
          >
            <Zap size={14} />
            Powered by Google Gemini AI
            <span className="px-1.5 py-0.5 rounded-full text-xs bg-indigo-500/30">NEW</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-7xl font-black mb-6 leading-tight"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Your AI-Powered
            <br />
            <span className="gradient-text">Placement Mentor</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10"
          >
            Analyze your resume, master interviews with AI, practice coding, and get a
            personalized roadmap — everything you need to land your dream job.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
          >
            <Link to="/register"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-lg text-white transition-all hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', boxShadow: '0 8px 30px rgba(99,102,241,0.4)' }}
            >
              Start Free Today <ArrowRight size={20} />
            </Link>
            <button
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-lg text-white transition-all hover:bg-white/10"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <Play size={18} /> Watch Demo
            </button>
          </motion.div>

          {/* Social Proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex items-center justify-center gap-3 text-sm text-white/50"
          >
            <div className="flex -space-x-2">
              {['P', 'A', 'D', 'K', 'R'].map((l, i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-dark-900 flex items-center justify-center text-xs font-bold"
                  style={{ background: `linear-gradient(135deg, hsl(${i * 40 + 240},70%,60%), hsl(${i * 40 + 270},70%,50%))` }}>
                  {l}
                </div>
              ))}
            </div>
            <span>Join <strong className="text-white">50,000+</strong> students already placed</span>
          </motion.div>

          {/* Hero Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="mt-16 relative"
          >
            <div className="absolute inset-0 rounded-2xl blur-xl opacity-20"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }} />
            <div className="relative rounded-2xl overflow-hidden"
              style={{ border: '1px solid rgba(99,102,241,0.3)', background: 'rgba(14,14,24,0.9)' }}>
              {/* Mini dashboard preview */}
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                  <div className="flex-1 h-6 rounded-lg skeleton ml-4" style={{ maxWidth: 200 }} />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  {[
                    { label: 'ATS Score', value: '78%', color: '#6366f1' },
                    { label: 'Interviews', value: '12', color: '#a855f7' },
                    { label: 'Skill Match', value: '82%', color: '#22d3ee' },
                    { label: 'Readiness', value: '81%', color: '#10b981' },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl p-3 text-center"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                      <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
                      <p className="text-xs text-white/40 mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>
                <div className="h-32 rounded-xl skeleton" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center p-6 rounded-2xl card"
            >
              <p className="text-3xl font-black gradient-text mb-1" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{stat.value}</p>
              <p className="text-sm text-white/50">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <p className="text-sm font-semibold text-indigo-400 mb-3 uppercase tracking-widest">Everything you need</p>
            <h2 className="text-4xl font-black text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Complete AI Placement Suite
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">One platform for resume analysis, mock interviews, coding practice, and personalized learning — powered by cutting-edge AI.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -5 }}
                className="p-5 rounded-2xl relative overflow-hidden group"
                style={{ background: 'rgba(15,15,26,0.8)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `radial-gradient(circle at 50% 0%, ${f.color}15, transparent 70%)` }} />
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 relative"
                  style={{ background: `${f.color}20`, border: `1px solid ${f.color}30` }}>
                  <f.icon size={18} style={{ color: f.color }} />
                </div>
                <h3 className="font-bold text-white text-sm mb-2">{f.title}</h3>
                <p className="text-xs text-white/50 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <p className="text-sm font-semibold text-purple-400 mb-3 uppercase tracking-widest">Simple process</p>
            <h2 className="text-4xl font-black text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>From Zero to Offer in 4 Steps</h2>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Upload Resume', desc: 'Get instant ATS score and AI-powered suggestions', icon: FileText },
              { step: '02', title: 'Analyze JD', desc: 'Match your resume to any job description', icon: Target },
              { step: '03', title: 'Practice Interviews', desc: 'AI adapts questions to your profile and role', icon: Mic },
              { step: '04', title: 'Track Progress', desc: 'View analytics and follow your personalized roadmap', icon: TrendingUp },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center"
              >
                <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center relative"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                  <s.icon size={22} className="text-white" />
                  <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-dark-900 border border-indigo-500 text-xs font-bold text-indigo-400 flex items-center justify-center">{i + 1}</span>
                </div>
                <p className="text-xs font-bold text-indigo-400 mb-1">{s.step}</p>
                <h3 className="font-bold text-white mb-2">{s.title}</h3>
                <p className="text-xs text-white/50">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <p className="text-sm font-semibold text-cyan-400 mb-3 uppercase tracking-widest">Success stories</p>
            <h2 className="text-4xl font-black text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Students Love HireSense AI</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl card"
              >
                <div className="flex mb-3">
                  {Array.from({ length: t.rating }, (_, i) => (
                    <Star key={i} size={14} className="fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-white/70 text-sm leading-relaxed mb-4">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-white/40">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="p-12 rounded-3xl relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.15))', border: '1px solid rgba(99,102,241,0.3)' }}
          >
            <div className="absolute inset-0 opacity-10 animate-gradient"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7, #22d3ee, #6366f1)', backgroundSize: '300% 300%' }} />
            <div className="relative z-10">
              <Award size={40} className="mx-auto mb-4 text-indigo-400" />
              <h2 className="text-3xl font-black text-white mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                Ready to Land Your Dream Job?
              </h2>
              <p className="text-white/60 mb-8">Join 50,000+ students who cracked top companies with HireSense AI</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-white transition-all hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', boxShadow: '0 8px 30px rgba(99,102,241,0.4)' }}
                >
                  Start Free — No Credit Card <ArrowRight size={18} />
                </Link>
              </div>
              <p className="text-xs text-white/30 mt-4">
                <CheckCircle size={12} className="inline mr-1" />Free forever • No setup required
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}>
            <Brain size={14} className="text-white" />
          </div>
          <span className="font-bold gradient-text" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>HireSense AI</span>
        </div>
        <p className="text-xs text-white/30">© 2026 HireSense AI. Built for students, powered by AI.</p>
      </footer>
    </div>
  );
}
