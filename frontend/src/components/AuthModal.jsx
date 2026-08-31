import React, { useState } from 'react';
import { LogIn, UserPlus, Shield, User, Mic } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export const AuthModal = ({ isOpen, onClose }) => {
  const { login, register } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [role, setRole] = useState('Attendee');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [designation, setDesignation] = useState('');
  const [company, setCompany] = useState('');
  const [bio, setBio] = useState('');
  const [expertise, setExpertise] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (isRegisterMode) {
        await register({
          name,
          email,
          password,
          role,
          profile: {
            designation,
            company,
            bio,
            expertise: expertise
              .split(',')
              .map(s => s.trim())
              .filter(Boolean),
          },
        });
      } else {
        await login(email, password);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-4 shadow-2xl border border-slate-100 my-8 animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              {isRegisterMode ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base font-['Outfit']">
                {isRegisterMode ? 'Create Your Account' : 'Sign In to EventPulse'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {isRegisterMode
                  ? 'Register as Attendee, Speaker, or Organizer'
                  : 'Enter your email & password to access your dashboard'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 font-bold text-xs p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {/* Account Type Selection ONLY on Register Mode */}
          {isRegisterMode && (
            <div>
              <label className="font-bold text-slate-700 block mb-1.5">Select Account Role</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('Attendee')}
                  className={`py-2 px-1 rounded-xl font-semibold border text-center transition-all cursor-pointer ${
                    role === 'Attendee'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <User className="w-3.5 h-3.5 mx-auto mb-0.5" />
                  <span>Attendee</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('Speaker')}
                  className={`py-2 px-1 rounded-xl font-semibold border text-center transition-all cursor-pointer ${
                    role === 'Speaker'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5 mx-auto mb-0.5" />
                  <span>Speaker</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('Admin')}
                  className={`py-2 px-1 rounded-xl font-semibold border text-center transition-all cursor-pointer ${
                    role === 'Admin'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 mx-auto mb-0.5" />
                  <span>Organizer</span>
                </button>
              </div>
            </div>
          )}

          {isRegisterMode && (
            <div>
              <label className="font-bold text-slate-700 block mb-1">Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Alex Morgan"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
            </div>
          )}

          <div>
            <label className="font-bold text-slate-700 block mb-1">Email Address</label>
            <input
              type="email"
              required
              placeholder="user@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-indigo-600 focus:ring-1 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-indigo-600 focus:ring-1 focus:ring-indigo-600"
            />
          </div>

          {/* Speaker-specific credentials input */}
          {isRegisterMode && role === 'Speaker' && (
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <span className="font-bold text-indigo-600 block text-[11px]">
                Speaker Profile Credentials
              </span>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Designation (e.g. AI Scientist)"
                  value={designation}
                  onChange={e => setDesignation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
                <input
                  type="text"
                  placeholder="Organization / Lab"
                  value={company}
                  onChange={e => setCompany(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <textarea
                rows={2}
                placeholder="Speaker Bio & Track Specialization"
                value={bio}
                onChange={e => setBio(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />

              <input
                type="text"
                placeholder="Expertise tags (e.g. LLMs, Kubernetes, Security)"
                value={expertise}
                onChange={e => setExpertise(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition-all cursor-pointer text-xs mt-2"
          >
            {loading ? 'Authenticating...' : isRegisterMode ? 'Register Account' : 'Sign In'}
          </button>
        </form>

        <div className="text-center pt-2 text-xs text-slate-500 border-t border-slate-100">
          {isRegisterMode ? 'Already registered?' : "Don't have an account yet?"}{' '}
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setIsRegisterMode(!isRegisterMode);
            }}
            className="text-indigo-600 font-bold hover:underline cursor-pointer"
          >
            {isRegisterMode ? 'Sign In here' : 'Register Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
