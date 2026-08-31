import React, { useState, useEffect } from 'react';
import {
  Mic,
  Calendar,
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
  Save,
  FileText,
  ExternalLink,
  BookOpen,
  UserCheck
} from 'lucide-react';
import {
  fetchSpeakerSessions,
  fetchSessionAttendees,
  updateSessionResources,
  updateUserProfile,
} from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export const SpeakerDashboard = () => {
  const { user, setUser } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    designation: user?.profile?.designation || '',
    company: user?.profile?.company || '',
    bio: user?.profile?.bio || '',
    expertiseStr: user?.profile?.expertise?.join(', ') || '',
    avatar: user?.profile?.avatar || '',
  });

  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (type, text) => {
    setToastMsg({ type, text });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchSpeakerSessions();
      setSessions(res.sessions || []);
      if (res.sessions?.length > 0) {
        setSelectedSession(res.sessions[0]);
        loadAttendees(res.sessions[0]._id);
      }
    } catch (e) {
      showToast('error', e.message || 'Failed to load speaker sessions');
    } finally {
      setLoading(false);
    }
  };

  const loadAttendees = async (sessionId) => {
    try {
      const res = await fetchSessionAttendees(sessionId);
      setAttendees(res.attendees || []);
    } catch (e) {
      console.warn('Error loading attendees:', e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const expertise = profileForm.expertiseStr
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const res = await updateUserProfile({
        designation: profileForm.designation,
        company: profileForm.company,
        bio: profileForm.bio,
        expertise,
        avatar: profileForm.avatar,
      });

      setUser(res.user);
      showToast('success', 'Speaker profile and credentials updated!');
    } catch (err) {
      showToast('error', err.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    if (!selectedSession || !resourceTitle || !resourceUrl) return;

    try {
      const current = selectedSession.resources || [];
      const updated = [...current, { title: resourceTitle.trim(), url: resourceUrl.trim() }];

      await updateSessionResources(selectedSession._id, { resources: updated });
      showToast('success', 'Resource attached to session!');
      setResourceTitle('');
      setResourceUrl('');

      setSessions(sessions.map(s => (s._id === selectedSession._id ? { ...s, resources: updated } : s)));
      setSelectedSession({ ...selectedSession, resources: updated });
    } catch (err) {
      showToast('error', err.message || 'Error adding resource');
    }
  };

  const handleRemoveResource = async (idxToRemove) => {
    if (!selectedSession) return;
    try {
      const current = selectedSession.resources || [];
      const updated = current.filter((_, idx) => idx !== idxToRemove);

      await updateSessionResources(selectedSession._id, { resources: updated });
      showToast('success', 'Resource removed.');

      setSessions(sessions.map(s => (s._id === selectedSession._id ? { ...s, resources: updated } : s)));
      setSelectedSession({ ...selectedSession, resources: updated });
    } catch (err) {
      showToast('error', err.message);
    }
  };

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium flex items-center justify-between shadow-sm ${
            toastMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMsg.text}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-slate-400 font-bold text-xs cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
              Faculty Portal
            </span>
            <span className="text-xs text-slate-400 font-mono font-medium">Status: Approved Faculty</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-['Outfit']">
            Welcome, {user?.name || 'Speaker'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your keynote schedule, upload session slides, and view your verified attendee roster.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Speaker Profile */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Mic className="w-4 h-4 text-indigo-600" />
            <h2 className="font-bold text-slate-900 text-sm font-['Outfit']">Faculty Credentials & Bio</h2>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Designation</label>
              <input
                type="text"
                value={profileForm.designation}
                onChange={e => setProfileForm({ ...profileForm, designation: e.target.value })}
                placeholder="e.g. Principal AI Scientist"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-indigo-600"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Organization / Lab</label>
              <input
                type="text"
                value={profileForm.company}
                onChange={e => setProfileForm({ ...profileForm, company: e.target.value })}
                placeholder="e.g. Nexus AI Labs"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-indigo-600"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Public Speaker Bio</label>
              <textarea
                rows={4}
                value={profileForm.bio}
                onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })}
                placeholder="Research background, key highlights..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-indigo-600"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Topics (comma separated)</label>
              <input
                type="text"
                value={profileForm.expertiseStr}
                onChange={e => setProfileForm({ ...profileForm, expertiseStr: e.target.value })}
                placeholder="Generative AI, Multi-Agent Systems"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-indigo-600"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-2.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> {savingProfile ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        {/* Middle & Right Column: Assigned Sessions & Attendee Roster */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-bold text-slate-900 text-sm font-['Outfit']">Your Keynotes & Workshops</h2>
                <p className="text-xs text-slate-500">Scheduled sessions assigned to you</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
                {sessions.length} Slots
              </span>
            </div>

            <div className="space-y-3">
              {sessions.map(s => (
                <div
                  key={s._id}
                  onClick={() => {
                    setSelectedSession(s);
                    loadAttendees(s._id);
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedSession?._id === s._id
                      ? 'border-indigo-600 bg-indigo-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800 font-mono">
                        {s.room}
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm font-['Outfit']">{s.title}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{s.description}</p>
                    </div>

                    <div className="text-right text-xs text-slate-500 shrink-0 font-mono">
                      <div className="flex items-center gap-1 font-semibold text-slate-800">
                        <Clock className="w-3 h-3 text-indigo-600" /> {s.startTime} - {s.endTime}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 text-slate-400">
                        <Calendar className="w-3 h-3" /> {s.date}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {sessions.length === 0 && (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  <BookOpen className="w-7 h-7 text-slate-400 mx-auto mb-1.5" />
                  <p className="text-xs font-medium text-slate-600">
                    No sessions assigned to your profile yet.
                  </p>
                </div>
              )}
            </div>
          </div>

          {selectedSession && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Slides uploader */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3 text-xs">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-sm font-['Outfit']">Session Slides & Links</h3>
                </div>

                <div className="space-y-1.5">
                  {selectedSession.resources && selectedSession.resources.length > 0 ? (
                    selectedSession.resources.map((res, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-bold text-slate-800 block truncate">{res.title}</span>
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 hover:underline text-[11px] truncate flex items-center gap-1"
                          >
                            {res.url} <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>
                        <button
                          onClick={() => handleRemoveResource(idx)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 italic">No presentation links attached yet.</p>
                  )}
                </div>

                <form onSubmit={handleAddResource} className="pt-2 border-t border-slate-100 space-y-2">
                  <input
                    type="text"
                    required
                    placeholder="Resource Name (e.g. Keynote Deck PDF)"
                    value={resourceTitle}
                    onChange={e => setResourceTitle(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-slate-900"
                  />
                  <input
                    type="url"
                    required
                    placeholder="https://..."
                    value={resourceUrl}
                    onChange={e => setResourceUrl(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-slate-900"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg font-bold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Attach Resource Link
                  </button>
                </form>
              </div>

              {/* Attendee Roster */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <h3 className="font-bold text-slate-900 text-sm font-['Outfit']">Session Attendee Roster</h3>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {attendees.length} Registered
                  </span>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-2 divide-y divide-slate-100">
                  {attendees.map((att, i) => (
                    <div key={i} className="pt-2 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-900 block">{att.name}</span>
                        <span className="text-[11px] text-slate-400">
                          {att.designation} • {att.company}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          att.isCheckedIn
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {att.isCheckedIn ? 'Checked In' : 'Registered'}
                      </span>
                    </div>
                  ))}

                  {attendees.length === 0 && (
                    <p className="text-xs text-slate-400 italic text-center py-4">
                      Attendee roster will display as users register.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SpeakerDashboard;
