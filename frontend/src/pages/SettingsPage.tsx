import { useState } from 'react';
import { Save, Sun, Moon, User, Briefcase, GraduationCap } from 'lucide-react';
import { useAuthStore, useAppStore } from '../stores';
import { authService } from '../services/api';
import toast from 'react-hot-toast';

export function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const { theme, toggleTheme } = useAppStore();

  const [name, setName] = useState(user?.name || '');
  const [targetRole, setTargetRole] = useState(user?.target_role || 'Full-Stack Developer');
  const [experienceYears, setExperienceYears] = useState(user?.experience_years ?? 1);
  const [college, setCollege] = useState(user?.college || '');
  const [degree, setDegree] = useState(user?.degree || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authService.updateProfile({
        name,
        target_role: targetRole,
        experience_years: experienceYears,
        college,
        degree,
        bio,
      });
      updateUser(res.data.data);
      toast.success('Profile preferences saved.');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <form onSubmit={handleSave} className="saas-card p-6 space-y-5">
        <div className="flex items-center justify-between pb-4" style={{ borderBottom: '1px solid var(--hs-border)' }}>
          <div>
            <h2 className="text-base font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--hs-text)' }}>
              Candidate Profile
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-muted)' }}>
              Used to tailor ATS scoring, JD compatibility, and mock interview difficulty
            </p>
          </div>
          <span className="badge bg-indigo-500/10 text-indigo-500">{user?.email}</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--hs-text-muted)' }}>
              <User size={13} /> Full Name
            </label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input-field" required />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--hs-text-muted)' }}>
              <Briefcase size={13} /> Target Role
            </label>
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
              Years of Experience
            </label>
            <input
              type="number"
              min={0}
              max={40}
              value={experienceYears}
              onChange={(e) => setExperienceYears(Number(e.target.value))}
              className="input-field tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--hs-text-muted)' }}>
              <GraduationCap size={13} /> College / University
            </label>
            <input value={college} onChange={(e) => setCollege(e.target.value)} className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
              Degree / Major
            </label>
            <input value={degree} onChange={(e) => setDegree(e.target.value)} className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--hs-text-muted)' }}>
              Professional Summary / Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="input-field resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save size={15} /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      <div className="saas-card p-6 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--hs-text)' }}>
            Interface Appearance
          </h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--hs-text-muted)' }}>
            Switch between light and dark SaaS workspace themes
          </p>
        </div>
        <button type="button" onClick={toggleTheme} className="btn-secondary flex items-center gap-2">
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
        </button>
      </div>
    </div>
  );
}
