import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  TrendingUp,
  Sparkles,
  BookOpen,
  ExternalLink,
  Mic,
  Activity,
  ArrowUpRight,
  Check,
  Ticket,
  XCircle,
  Filter,
} from 'lucide-react';
import {
  fetchEvents,
  createEvent,
  deleteEvent,
  fetchSessionsByEvent,
  createSession,
  deleteSession,
  fetchSpeakerRequests,
  updateSpeakerStatus,
  fetchApprovedSpeakers,
  fetchAttendanceStats,
  fetchAiFeedbackAnalytics,
  fetchAllRegistrations,
  updateRegistrationStatus,
} from '../api/api.js';

export const AdminDashboard = ({ onOpenScanner, onOpenAiAssistant }) => {
  const [activeTab, setActiveTab] = useState('analytics');
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [sessions, setSessions] = useState([]);
  const [speakerRequests, setSpeakerRequests] = useState([]);
  const [approvedSpeakers, setApprovedSpeakers] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [pendingRegistrations, setPendingRegistrations] = useState([]);
  const [regFilter, setRegFilter] = useState('Pending');
  const [regSearch, setRegSearch] = useState('');
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [aiAnalytics, setAiAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshingAi, setRefreshingAi] = useState(false);

  // Modals state
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [showCreateSessionModal, setShowCreateSessionModal] = useState(false);

  // Form states
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    venue: '',
    date: '2026-09-15',
    time: '09:00 AM - 05:30 PM',
    category: 'Artificial Intelligence',
    capacity: 1000,
    banner: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
  });

  const [sessionForm, setSessionForm] = useState({
    eventId: '',
    title: '',
    speakerId: '',
    date: '2026-09-15',
    startTime: '10:00 AM',
    endTime: '11:15 AM',
    room: 'Hall A (Main Auditorium)',
    description: '',
    resourceTitle: '',
    resourceUrl: '',
  });

  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const showNotification = (type, text) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [eventsRes, speakerReqRes, approvedSpRes, statsRes, regRes] = await Promise.all([
        fetchEvents(),
        fetchSpeakerRequests(),
        fetchApprovedSpeakers(),
        fetchAttendanceStats(),
        fetchAllRegistrations(),
      ]);

      setEvents(eventsRes.events || []);
      if (eventsRes.events?.length > 0 && !selectedEventId) {
        setSelectedEventId(eventsRes.events[0]._id);
        setSessionForm(prev => ({ ...prev, eventId: eventsRes.events[0]._id }));
      }
      setSpeakerRequests(speakerReqRes.pending || []);
      setApprovedSpeakers(approvedSpRes.speakers || []);
      setAttendanceStats(statsRes);
      setRegistrations(regRes.registrations || []);
      setPendingRegistrations(regRes.pending || []);

      loadAiAnalytics();
    } catch (err) {
      showNotification('error', err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadAiAnalytics = async () => {
    setRefreshingAi(true);
    try {
      const res = await fetchAiFeedbackAnalytics(selectedEventId || undefined);
      setAiAnalytics(res.analytics);
    } catch (err) {
      console.warn('AI feedback error:', err);
    } finally {
      setRefreshingAi(false);
    }
  };

  const loadSessionsForEvent = async (eventId) => {
    try {
      const res = await fetchSessionsByEvent(eventId);
      setSessions(res.sessions || []);
    } catch (e) {
      console.error('Failed to load sessions for event', e);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (selectedEventId) {
      loadSessionsForEvent(selectedEventId);
    }
  }, [selectedEventId]);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      await createEvent(eventForm);
      showNotification('success', 'Event successfully created and published!');
      setShowCreateEventModal(false);
      setEventForm({
        title: '',
        description: '',
        venue: '',
        date: '2026-09-15',
        time: '09:00 AM - 05:30 PM',
        category: 'Artificial Intelligence',
        capacity: 1000,
        banner: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
      });
      loadAllData();
    } catch (err) {
      showNotification('error', err.message || 'Error creating event');
    }
  };

  const handleDeleteEvent = async (id, title) => {
    if (confirm(`Delete event "${title}" and all its scheduled sessions?`)) {
      try {
        await deleteEvent(id);
        showNotification('success', 'Event deleted successfully');
        loadAllData();
      } catch (err) {
        showNotification('error', err.message);
      }
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        eventId: sessionForm.eventId || selectedEventId,
        title: sessionForm.title,
        speakerId: sessionForm.speakerId,
        date: sessionForm.date,
        startTime: sessionForm.startTime,
        endTime: sessionForm.endTime,
        room: sessionForm.room,
        description: sessionForm.description,
        resources: sessionForm.resourceTitle
          ? [{ title: sessionForm.resourceTitle, url: sessionForm.resourceUrl }]
          : [],
      };

      await createSession(payload);
      showNotification('success', 'Session scheduled and assigned to faculty speaker!');
      setShowCreateSessionModal(false);
      setSessionForm({
        eventId: selectedEventId,
        title: '',
        speakerId: '',
        date: '2026-09-15',
        startTime: '10:00 AM',
        endTime: '11:15 AM',
        room: 'Hall A (Main Auditorium)',
        description: '',
        resourceTitle: '',
        resourceUrl: '',
      });
      if (selectedEventId) {
        loadSessionsForEvent(selectedEventId);
      }
    } catch (err) {
      showNotification('error', err.message || 'Error creating session');
    }
  };

  const handleDeleteSession = async (id) => {
    if (confirm('Delete this session from schedule?')) {
      try {
        await deleteSession(id);
        showNotification('success', 'Session removed from schedule.');
        if (selectedEventId) {
          loadSessionsForEvent(selectedEventId);
        }
      } catch (err) {
        showNotification('error', err.message);
      }
    }
  };

  const handleSpeakerStatusChange = async (speakerId, status) => {
    try {
      await updateSpeakerStatus(speakerId, status);
      showNotification('success', `Speaker candidate ${status.toLowerCase()} successfully!`);
      const [reqRes, appRes] = await Promise.all([fetchSpeakerRequests(), fetchApprovedSpeakers()]);
      setSpeakerRequests(reqRes.pending || []);
      setApprovedSpeakers(appRes.speakers || []);
    } catch (err) {
      showNotification('error', err.message || 'Failed to update speaker status');
    }
  };

  const handleRegistrationStatusChange = async (regId, status) => {
    try {
      await updateRegistrationStatus(regId, status);
      showNotification('success', `Attendee registration request ${status === 'Confirmed' ? 'approved' : 'declined'} successfully!`);
      const [regRes, statsRes] = await Promise.all([
        fetchAllRegistrations(),
        fetchAttendanceStats(),
      ]);
      setRegistrations(regRes.registrations || []);
      setPendingRegistrations(regRes.pending || []);
      setAttendanceStats(statsRes);
    } catch (err) {
      showNotification('error', err.message || 'Failed to update registration status');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium flex items-center justify-between shadow-sm transition-all ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
          <button
            onClick={() => setFeedbackMsg(null)}
            className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
              Operations Center
            </span>
            <span className="text-xs text-slate-400 font-medium font-mono">Role: Event Administrator</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-['Outfit']">
            Operations & Analytics Control Center
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Real-time digital pass check-ins, multi-track agenda scheduling, faculty verification, and AI feedback clustering.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowCreateEventModal(true)}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-400" /> New Event
          </button>
        </div>
      </div>

      {/* Modern Segmented Navigation Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-200/60 rounded-xl w-fit text-xs font-semibold">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-white text-slate-900 shadow-sm font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-indigo-600" /> Real-Time Analytics & AI
        </button>
        <button
          onClick={() => setActiveTab('events')}
          className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'events'
              ? 'bg-white text-slate-900 shadow-sm font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 text-indigo-600" /> Events ({events.length})
        </button>
        <button
          onClick={() => setActiveTab('sessions')}
          className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'sessions'
              ? 'bg-white text-slate-900 shadow-sm font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" /> Sessions ({sessions.length})
        </button>
        <button
          onClick={() => setActiveTab('registrations')}
          className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 relative cursor-pointer ${
            activeTab === 'registrations'
              ? 'bg-white text-slate-900 shadow-sm font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Ticket className="w-3.5 h-3.5 text-indigo-600" /> Attendee Requests
          {pendingRegistrations.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-indigo-600 text-white ml-1">
              {pendingRegistrations.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('speakers')}
          className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 relative cursor-pointer ${
            activeTab === 'speakers'
              ? 'bg-white text-slate-900 shadow-sm font-bold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Mic className="w-3.5 h-3.5 text-indigo-600" /> Speaker Requests
          {speakerRequests.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-rose-500 text-white ml-1">
              {speakerRequests.length}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: ANALYTICS & AI INSIGHTS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Total Registrations
                </span>
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-black text-slate-900 font-['Outfit']">
                {attendanceStats?.totalRegistrations || 0}
              </div>
              <div className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> Passes verified & active
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Live Gate Check-ins
                </span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-black text-slate-900 font-['Outfit']">
                {attendanceStats?.totalCheckedIn || 0}
              </div>
              <div className="text-[11px] text-indigo-600 font-semibold mt-1">
                {attendanceStats?.checkInRate || 0}% overall conversion rate
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Approved Faculty
                </span>
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Mic className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-black text-slate-900 font-['Outfit']">
                {approvedSpeakers.length}
              </div>
              <div className="text-[11px] text-slate-500 font-medium mt-1">
                {speakerRequests.length} applications in review
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Satisfaction Score
                </span>
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-black text-slate-900 font-['Outfit']">
                {aiAnalytics?.averageRating || '4.8'}{' '}
                <span className="text-sm font-normal text-slate-400">/ 5.0</span>
              </div>
              <div className="text-[11px] text-emerald-600 font-semibold mt-1">
                {aiAnalytics?.sentimentSummary?.positive || 85}% positive sentiment
              </div>
            </div>
          </div>

          {/* AI Intelligence & Issue Detection Center */}
          <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-base font-bold text-white font-['Outfit']">
                    AI Sentiment & Automated Operational Triage
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Semantic clustering and automated remediation powered by Gemini 3.7 Flash.
                </p>
              </div>
              <button
                onClick={loadAiAnalytics}
                disabled={refreshingAi}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Activity className={`w-3.5 h-3.5 ${refreshingAi ? 'animate-spin' : ''}`} />
                {refreshingAi ? 'Refreshing...' : 'Re-Run Analysis'}
              </button>
            </div>

            {/* Executive Synopsis */}
            {aiAnalytics?.executiveSummary && (
              <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300 leading-relaxed">
                <span className="font-bold text-indigo-300 mr-1.5">Executive Summary:</span>
                {aiAnalytics.executiveSummary}
              </div>
            )}

            {/* Sentiment Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/60 space-y-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Sentiment Distribution
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-emerald-400 font-medium">Positive</span>
                    <span className="font-mono">{aiAnalytics?.sentimentSummary?.positive || 85}%</span>
                  </div>
                  <div className="w-full bg-slate-700/70 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full"
                      style={{ width: `${aiAnalytics?.sentimentSummary?.positive || 85}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-xs pt-0.5">
                    <span className="text-amber-400 font-medium">Neutral</span>
                    <span className="font-mono">{aiAnalytics?.sentimentSummary?.neutral || 10}%</span>
                  </div>
                  <div className="w-full bg-slate-700/70 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full"
                      style={{ width: `${aiAnalytics?.sentimentSummary?.neutral || 10}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-xs pt-0.5">
                    <span className="text-rose-400 font-medium">Negative</span>
                    <span className="font-mono">{aiAnalytics?.sentimentSummary?.negative || 5}%</span>
                  </div>
                  <div className="w-full bg-slate-700/70 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-rose-500 h-full rounded-full"
                      style={{ width: `${aiAnalytics?.sentimentSummary?.negative || 5}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Key Commendations */}
              <div className="lg:col-span-2 bg-slate-800/50 p-4 rounded-xl border border-slate-700/60 space-y-2">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Key Attendee Commendations
                </h4>
                {(aiAnalytics?.keyStrengths || [
                  'Strong engagement with Elena Rostova’s multi-agent architectures keynote.',
                  'Swift QR scanner check-in flow with zero queue congestion at the main entrance.',
                ]).map((str, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Operational Issues */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                Detected Operational Triage Items
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(aiAnalytics?.issueClusters || [
                  {
                    category: 'Network & WiFi',
                    severity: 'Medium',
                    summary: 'Lab 3 WiFi throughput dropped during heavy Docker image pull demos.',
                    recommendedAction: 'Allocate dedicated 5GHz channel with QoS bandwidth priority for Lab 3.',
                  },
                  {
                    category: 'Venue & Catering',
                    severity: 'Low',
                    summary: 'Coffee stations experienced queues during the 11 AM intermission.',
                    recommendedAction: 'Set up secondary espresso table near Hall B entrance.',
                  },
                ]).map((cluster, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/80 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">{cluster.category}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          cluster.severity === 'High'
                            ? 'bg-rose-500/20 text-rose-300'
                            : cluster.severity === 'Medium'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-blue-500/20 text-blue-300'
                        }`}
                      >
                        {cluster.severity} Priority
                      </span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{cluster.summary}</p>
                    <div className="pt-2 border-t border-slate-700/60 text-indigo-300">
                      <span className="font-semibold text-slate-200">Recommended Action:</span>{' '}
                      {cluster.recommendedAction}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Live Check-In Stream */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm font-['Outfit'] flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-600" /> Recent Live Gate Check-In Stream
              </h3>
            </div>

            {attendanceStats?.recentCheckIns?.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {attendanceStats.recentCheckIns.map(item => (
                  <div key={item._id} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs">
                        {item.attendeeName.charAt(0)}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900 block">{item.attendeeName}</span>
                        <span className="text-slate-400 text-[11px]">{item.attendeeEmail}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-mono font-semibold text-indigo-600 text-xs block">
                        {item.registrationId}
                      </span>
                      <span className="text-slate-400 text-[10px]">
                        {new Date(item.checkedInAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic py-4 text-center">
                No recent scans logged. Check-ins will appear here as passes are scanned.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EVENTS MANAGER */}
      {activeTab === 'events' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-['Outfit']">Conferences & Summits</h2>
              <p className="text-xs text-slate-500">
                Admin-managed event directory. Descriptions written here directly ground the AI Event Assistant.
              </p>
            </div>
            <button
              onClick={() => setShowCreateEventModal(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Create Event
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map(ev => (
              <div
                key={ev._id}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img
                      src={ev.banner}
                      alt={ev.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                      {ev.category}
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <h3 className="font-bold text-slate-900 text-base leading-snug font-['Outfit']">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {ev.description}
                    </p>

                    <div className="space-y-1.5 text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{ev.venue}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{ev.date}</span>
                        <span className="mx-1">•</span>
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{ev.time}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>
                          <strong>{ev.registeredCount || 0}</strong> / {ev.capacity} registered
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setSelectedEventId(ev._id);
                      setActiveTab('sessions');
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> View Agenda
                  </button>

                  <button
                    onClick={() => handleDeleteEvent(ev._id, ev.title)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Delete Event"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SESSION SCHEDULER */}
      {activeTab === 'sessions' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-['Outfit']">Agenda & Session Scheduler</h2>
              <p className="text-xs text-slate-500">
                Link keynotes and technical workshops to approved faculty. Injected automatically into the AI Assistant.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <select
                value={selectedEventId}
                onChange={e => setSelectedEventId(e.target.value)}
                className="text-xs font-medium px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 shadow-sm"
              >
                {events.map(ev => (
                  <option key={ev._id} value={ev._id}>
                    {ev.title}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setShowCreateSessionModal(true)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Session
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {sessions.map(session => (
              <div
                key={session._id}
                className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-800">
                      {session.room}
                    </span>
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> {session.startTime} - {session.endTime}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm font-['Outfit']">{session.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{session.description}</p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <div className="flex items-center gap-1.5 font-medium text-slate-800">
                      <Mic className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Speaker: {session.speaker?.name || 'Assigned Faculty'}</span>
                    </div>

                    {session.resources && session.resources.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400">Resources:</span>
                        {session.resources.map((res, i) => (
                          <a
                            key={i}
                            href={res.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 hover:underline flex items-center gap-0.5 font-medium"
                          >
                            {res.title} <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteSession(session._id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors self-end md:self-center cursor-pointer"
                  title="Remove Session"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {sessions.length === 0 && (
              <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300">
                <BookOpen className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-700">No sessions scheduled for this event yet.</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Click "Add Session" to assign faculty speakers and time slots.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SPEAKER APPROVAL WORKFLOW */}
      {activeTab === 'speakers' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-['Outfit']">Speaker Applications & Approval Hub</h2>
            <p className="text-xs text-slate-500">
              Review speaker submissions. Only approved speakers can log in to the Speaker Portal and receive keynote assignments.
            </p>
          </div>

          {/* Pending Speaker Requests */}
          <div className="space-y-3">
            <h3 className="font-bold text-xs text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-500" /> Pending Applications ({speakerRequests.length})
            </h3>

            {speakerRequests.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {speakerRequests.map(req => (
                  <div
                    key={req._id}
                    className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm font-['Outfit']">{req.name}</h4>
                        <p className="text-xs text-slate-500">{req.email}</p>
                        <p className="text-xs font-semibold text-indigo-600 mt-0.5">
                          {req.profile?.designation} • {req.profile?.company}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        Pending Review
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                      "{req.profile?.bio || 'Candidate application'}"
                    </p>

                    {req.profile?.expertise && req.profile.expertise.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {req.profile.expertise.map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-700"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                      <button
                        onClick={() => handleSpeakerStatusChange(req._id, 'Rejected')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => handleSpeakerStatusChange(req._id, 'Approved')}
                        className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" /> Approve Faculty
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-5 text-center bg-white rounded-2xl border border-slate-200 text-slate-600 text-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                All speaker applications have been reviewed.
              </div>
            )}
          </div>

          {/* Approved Speakers */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h3 className="font-bold text-xs text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Approved Faculty Directory ({approvedSpeakers.length})
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {approvedSpeakers.map(speaker => (
                <div
                  key={speaker._id}
                  className="bg-white p-3.5 rounded-xl border border-slate-200/80 flex items-center gap-3 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                    {speaker.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 text-xs truncate font-['Outfit']">{speaker.name}</h4>
                    <p className="text-[11px] text-slate-500 truncate">
                      {speaker.profile?.designation || 'Faculty'} • {speaker.profile?.company}
                    </p>
                    <span className="text-[10px] font-semibold text-indigo-600">
                      {speaker.sessionCount || 0} sessions assigned
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ATTENDEE REGISTRATIONS & APPROVALS */}
      {activeTab === 'registrations' && (
        <div className="space-y-6">
          {/* Header & Filter Bar */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-indigo-600" />
                <h2 className="font-bold text-slate-900 text-sm font-['Outfit']">
                  Attendee Registration Management
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Review incoming attendee seat requests, approve digital passes, or manage capacity allocations.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {['Pending', 'Confirmed', 'Rejected', 'All'].map(filterOption => {
                const count =
                  filterOption === 'All'
                    ? registrations.length
                    : filterOption === 'Pending'
                    ? pendingRegistrations.length
                    : registrations.filter(r => r.status === filterOption).length;
                return (
                  <button
                    key={filterOption}
                    onClick={() => setRegFilter(filterOption)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                      regFilter === filterOption
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {filterOption} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pending Applications Section */}
          <div className="space-y-3">
            <h3 className="font-bold text-xs text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-500" /> Pending Attendee Seat Requests ({pendingRegistrations.length})
            </h3>

            {pendingRegistrations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingRegistrations.map(reg => (
                  <div
                    key={reg._id || reg.id}
                    className="bg-white p-5 rounded-2xl border border-amber-200/90 shadow-sm space-y-3.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 text-sm truncate font-['Outfit']">
                            {reg.user?.name || 'Registered Attendee'}
                          </h4>
                          <p className="text-xs text-slate-500 truncate">{reg.user?.email || 'N/A'}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                          Pending Review
                        </span>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1 text-xs">
                        <p className="font-bold text-indigo-700 truncate">
                          {reg.event?.title || 'Target Event'}
                        </p>
                        <div className="flex items-center gap-3 text-[11px] text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" /> {reg.event?.date || '2026-09-15'}
                          </span>
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-slate-400" /> {reg.event?.venue || 'Venue'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span>Ref: {reg.registrationId}</span>
                        {reg.user?.profile?.company && (
                          <span className="text-slate-600 font-sans font-medium truncate">
                            {reg.user.profile.company}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-2.5 flex items-center justify-end gap-2 border-t border-slate-100">
                      <button
                        onClick={() => handleRegistrationStatusChange(reg._id || reg.id, 'Rejected')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => handleRegistrationStatusChange(reg._id || reg.id, 'Confirmed')}
                        className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept & Issue Pass
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-5 text-center bg-white rounded-2xl border border-slate-200 text-slate-600 text-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                All attendee registration requests have been reviewed and processed.
              </div>
            )}
          </div>

          {/* Registrations Directory */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-bold text-xs text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-indigo-600" /> Registrations Archive & Passes
              </h3>
              <input
                type="text"
                placeholder="Search attendee name or event..."
                value={regSearch}
                onChange={e => setRegSearch(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-900 w-full sm:w-64"
              />
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="p-3.5">Attendee</th>
                      <th className="p-3.5">Event</th>
                      <th className="p-3.5">Pass Ref</th>
                      <th className="p-3.5">Registered On</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {registrations
                      .filter(r => (regFilter === 'All' ? true : r.status === regFilter))
                      .filter(r => {
                        if (!regSearch.trim()) return true;
                        const query = regSearch.toLowerCase();
                        return (
                          r.user?.name?.toLowerCase().includes(query) ||
                          r.user?.email?.toLowerCase().includes(query) ||
                          r.event?.title?.toLowerCase().includes(query) ||
                          r.registrationId?.toLowerCase().includes(query)
                        );
                      })
                      .map(reg => (
                        <tr key={reg._id || reg.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-3.5">
                            <div className="font-bold text-slate-900">{reg.user?.name || 'Attendee'}</div>
                            <div className="text-[11px] text-slate-400">{reg.user?.email || 'N/A'}</div>
                          </td>
                          <td className="p-3.5">
                            <div className="font-medium text-slate-900 truncate max-w-xs">{reg.event?.title || 'Summit Event'}</div>
                            <div className="text-[11px] text-slate-400">{reg.event?.date || '2026-09-15'}</div>
                          </td>
                          <td className="p-3.5 font-mono text-[11px] font-bold text-slate-600">
                            {reg.registrationId}
                          </td>
                          <td className="p-3.5 text-[11px] text-slate-500">
                            {reg.createdAt ? new Date(reg.createdAt).toLocaleDateString() : 'Today'}
                          </td>
                          <td className="p-3.5">
                            {reg.status === 'Confirmed' ? (
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1 w-fit">
                                <CheckCircle2 className="w-3 h-3" /> Confirmed
                              </span>
                            ) : reg.status === 'Pending' ? (
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1 w-fit">
                                <Clock className="w-3 h-3" /> Pending Review
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1 w-fit">
                                <XCircle className="w-3 h-3" /> Declined
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 text-right space-x-1.5">
                            {reg.status !== 'Confirmed' && (
                              <button
                                onClick={() => handleRegistrationStatusChange(reg._id || reg.id, 'Confirmed')}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                              >
                                Approve Pass
                              </button>
                            )}
                            {reg.status !== 'Rejected' && (
                              <button
                                onClick={() => handleRegistrationStatusChange(reg._id || reg.id, 'Rejected')}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                              >
                                Decline
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE EVENT MODAL */}
      {showCreateEventModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-100 my-8 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 font-['Outfit'] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" /> Create & Publish Event
              </h3>
              <button
                onClick={() => setShowCreateEventModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Next-Gen Autonomous AI Summit 2026"
                  value={eventForm.title}
                  onChange={e => setEventForm({ ...eventForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-indigo-600"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description (Grounded AI Context) *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Detailed outline of tracks and target audience..."
                  value={eventForm.description}
                  onChange={e => setEventForm({ ...eventForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Venue / Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="Grand Hall A"
                    value={eventForm.venue}
                    onChange={e => setEventForm({ ...eventForm, venue: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Track Category</label>
                  <select
                    value={eventForm.category}
                    onChange={e => setEventForm({ ...eventForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  >
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Cloud & Infrastructure">Cloud & Infrastructure</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={eventForm.date}
                    onChange={e => setEventForm({ ...eventForm, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Schedule</label>
                  <input
                    type="text"
                    value={eventForm.time}
                    onChange={e => setEventForm({ ...eventForm, time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Capacity</label>
                  <input
                    type="number"
                    value={eventForm.capacity}
                    onChange={e => setEventForm({ ...eventForm, capacity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Banner Image URL</label>
                <input
                  type="url"
                  value={eventForm.banner}
                  onChange={e => setEventForm({ ...eventForm, banner: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 font-mono text-[11px]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateEventModal(false)}
                  className="px-3.5 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm cursor-pointer"
                >
                  Publish Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE SESSION MODAL */}
      {showCreateSessionModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-100 my-8 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 font-['Outfit'] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600" /> Schedule Agenda Session
              </h3>
              <button
                onClick={() => setShowCreateSessionModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Session Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Keynote: Multi-Agent LLM Orchestration"
                  value={sessionForm.title}
                  onChange={e => setSessionForm({ ...sessionForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Event *</label>
                  <select
                    value={sessionForm.eventId || selectedEventId}
                    onChange={e => setSessionForm({ ...sessionForm, eventId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  >
                    {events.map(ev => (
                      <option key={ev._id} value={ev._id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Assigned Speaker *</label>
                  <select
                    required
                    value={sessionForm.speakerId}
                    onChange={e => setSessionForm({ ...sessionForm, speakerId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  >
                    <option value="">-- Select Faculty Speaker --</option>
                    {approvedSpeakers.map(sp => (
                      <option key={sp._id} value={sp._id}>
                        {sp.name} ({sp.profile?.company || 'Faculty'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Room / Hall *</label>
                  <input
                    type="text"
                    required
                    placeholder="Hall A"
                    value={sessionForm.room}
                    onChange={e => setSessionForm({ ...sessionForm, room: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Start Time *</label>
                  <input
                    type="text"
                    required
                    placeholder="10:00 AM"
                    value={sessionForm.startTime}
                    onChange={e => setSessionForm({ ...sessionForm, startTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">End Time *</label>
                  <input
                    type="text"
                    required
                    placeholder="11:15 AM"
                    value={sessionForm.endTime}
                    onChange={e => setSessionForm({ ...sessionForm, endTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Session Abstract</label>
                <textarea
                  rows={2}
                  placeholder="Key takeaways, live demos, prerequisites..."
                  value={sessionForm.description}
                  onChange={e => setSessionForm({ ...sessionForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateSessionModal(false)}
                  className="px-3.5 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm cursor-pointer"
                >
                  Schedule Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
