import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Star,
  Search,
  CheckCircle2,
  QrCode,
  Download,
  Bot,
  ChevronRight,
} from 'lucide-react';
import {
  fetchEvents,
  fetchEventById,
  registerForEvent,
  fetchMyPasses,
  fetchAiRecommendations,
} from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export const AttendeeDashboard = ({
  onOpenAiAssistant,
  onOpenFeedback,
}) => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [myPasses, setMyPasses] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventSessions, setEventSessions] = useState([]);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [activePassModal, setActivePassModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (type, text) => {
    setToastMsg({ type, text });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [eventsRes, passesRes] = await Promise.all([
        fetchEvents({ search: searchQuery, category: selectedCategory }),
        user ? fetchMyPasses() : Promise.resolve({ registrations: [] }),
      ]);

      setEvents(eventsRes.events || []);
      setMyPasses(passesRes.registrations || []);
    } catch (e) {
      showToast('error', e.message || 'Error loading attendee data');
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async () => {
    if (!user) return;
    try {
      const recRes = await fetchAiRecommendations(
        ['Generative AI', 'Agentic Systems', 'Cloud Architecture'],
        user.profile?.bio
      );
      setAiRecommendations(recRes.recommendations || []);
    } catch (recErr) {
      console.warn('AI Recommendation error:', recErr);
    }
  };

  useEffect(() => {
    loadData();
  }, [user, selectedCategory]);

  useEffect(() => {
    if (user) {
      loadRecommendations();
    }
  }, [user?.id || user?._id]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleRegister = async (eventId) => {
    setRegistering(true);
    try {
      const res = await registerForEvent(eventId);
      showToast('success', 'Pass confirmed! Dynamic QR ticket generated.');
      const passesRes = await fetchMyPasses();
      setMyPasses(passesRes.registrations || []);

      if (res.registration) {
        setActivePassModal(res.registration);
      }
    } catch (err) {
      showToast('error', err.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleViewEventDetails = async (event) => {
    setSelectedEvent(event);
    try {
      const res = await fetchEventById(event._id);
      setEventSessions(res.sessions || []);
    } catch (e) {
      console.error('Error fetching event details', e);
    }
  };

  const isAlreadyRegistered = (eventId) => {
    return myPasses.some(p => p.eventId === eventId);
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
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

      {/* Hero Card */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
              Attendee Experience
            </span>
            <span className="text-xs text-slate-400 font-medium font-mono">
              Welcome, {user?.name || 'Guest'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">
            Discover Global Technical Summits & Keynotes
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Register for sessions, receive instant digital QR passes, and consult the grounded AI Concierge for live directions.
          </p>
        </div>

        <button
          onClick={onOpenAiAssistant}
          className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-2.5 shadow-md shadow-slate-900/10 transition-all self-start md:self-auto cursor-pointer"
        >
          <Bot className="w-4 h-4 text-indigo-400" />
          <span>Ask Grounded AI Concierge</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>

      {/* DIGITAL PASSES WALLET */}
      {myPasses.length > 0 && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <QrCode className="w-4 h-4 text-indigo-600" />
              <h2 className="font-bold text-slate-900 text-sm font-['Outfit']">
                Your Active Digital Passes ({myPasses.length})
              </h2>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">Ready for Gate Verification</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myPasses.map(pass => (
              <div
                key={pass._id}
                className={`rounded-2xl p-4 border shadow-sm space-y-3 flex flex-col justify-between ${
                  pass.status === 'Pending'
                    ? 'bg-slate-900/95 text-white border-amber-500/40 ring-1 ring-amber-500/20'
                    : pass.status === 'Rejected'
                    ? 'bg-slate-900/95 text-white border-rose-500/40'
                    : 'bg-slate-900 text-white border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    {pass.status === 'Pending' ? (
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" /> PENDING ADMIN APPROVAL
                      </span>
                    ) : pass.status === 'Rejected' ? (
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold border border-rose-500/30">
                        APPLICATION DECLINED
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                        VERIFIED ACTIVE PASS
                      </span>
                    )}
                    <span className="text-xs font-mono font-bold text-slate-300">
                      {pass.registrationId}
                    </span>
                  </div>

                  <h3 className="font-bold text-white text-sm mt-2 line-clamp-1 font-['Outfit']">
                    {pass.event?.title || 'Summit Pass'}
                  </h3>
                </div>

                <div className="flex items-center gap-3 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                  {pass.qrCodeUrl && (
                    <img
                      src={pass.qrCodeUrl}
                      alt="Digital Pass QR"
                      className={`w-14 h-14 rounded-lg bg-white p-1 shrink-0 ${
                        pass.status === 'Pending' ? 'opacity-50 grayscale' : ''
                      }`}
                    />
                  )}
                  <div className="text-[11px] space-y-0.5 text-slate-300 min-w-0">
                    <p className="font-semibold text-white truncate">{user?.name}</p>
                    <p className="text-slate-400 truncate">{pass.event?.venue || 'Main Auditorium'}</p>
                    <p className="text-indigo-400 font-semibold">{pass.event?.date || '2026-09-15'}</p>
                    {pass.status === 'Pending' && (
                      <p className="text-[10px] text-amber-300/90 font-medium">Awaiting admin review</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  {pass.status === 'Confirmed' ? (
                    <button
                      onClick={() => setActivePassModal(pass)}
                      className="font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-[11px] cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5" /> Full Pass
                    </button>
                  ) : pass.status === 'Pending' ? (
                    <span className="text-[11px] text-amber-400/80 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Under Review
                    </span>
                  ) : (
                    <span className="text-[11px] text-rose-400 font-medium">Declined</span>
                  )}

                  <button
                    onClick={() => onOpenFeedback(pass.eventId, pass.event?.title)}
                    className="font-medium text-amber-400 hover:text-amber-300 flex items-center gap-1 text-[11px] cursor-pointer"
                  >
                    <Star className="w-3 h-3" /> Give Feedback
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI RECOMMENDATIONS */}
      {aiRecommendations.length > 0 && (
        <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-md space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <div>
              <h3 className="font-bold text-white text-sm font-['Outfit']">
                AI Personalized Session Recommendations
              </h3>
              <p className="text-[11px] text-slate-400">
                Grounded matching based on your interests in Generative AI, Systems & Architecture.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {aiRecommendations.map((rec, i) => (
              <div
                key={i}
                className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 space-y-2 text-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 font-mono">
                      {rec.matchScore}% Match
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-xs leading-snug font-['Outfit']">
                    {rec.title}
                  </h4>
                  <p className="text-slate-300 mt-1.5 leading-relaxed italic text-[11px]">
                    "{rec.reason}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EVENT DISCOVERY GALLERY */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-['Outfit']">Upcoming Summits</h2>
            <p className="text-xs text-slate-500">Explore agendas and reserve your entrance credentials</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search summit, speaker, track..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-indigo-600"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </form>

            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="text-xs font-medium px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-700"
            >
              <option value="All">All Tracks</option>
              <option value="Artificial Intelligence">AI & Agents</option>
              <option value="Cloud & Infrastructure">Cloud Architecture</option>
              <option value="Cybersecurity">Cybersecurity</option>
            </select>
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map(ev => {
            const registered = isAlreadyRegistered(ev._id);
            return (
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

                    <div className="space-y-1 text-xs text-slate-500 pt-2 border-t border-slate-100">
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
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleViewEventDetails(ev)}
                    className="text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                  >
                    View Agenda
                  </button>

                  {registered ? (
                    <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1 border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Registered
                    </span>
                  ) : (
                    <button
                      onClick={() => handleRegister(ev._id)}
                      disabled={registering}
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
                    >
                      {registering ? 'Generating...' : 'Get Pass'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* EVENT SCHEDULE MODAL */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl border border-slate-100 my-8 animate-scale-up">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-indigo-600">
                  {selectedEvent.category}
                </span>
                <h3 className="text-lg font-bold text-slate-900 font-['Outfit']">{selectedEvent.title}</h3>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{selectedEvent.description}</p>

            <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                <span className="font-semibold text-slate-800">{selectedEvent.venue}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedEvent.date} ({selectedEvent.time})</span>
              </div>
            </div>

            {/* Sessions Timeline */}
            <div className="space-y-2 pt-1">
              <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-600" /> Scheduled Sessions
              </h4>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {eventSessions.map(s => (
                  <div key={s._id} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{s.title}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]">
                        {s.room}
                      </span>
                    </div>
                    <p className="text-slate-500">{s.description}</p>
                    <div className="flex items-center justify-between text-slate-400 pt-1 text-[11px]">
                      <span>Speaker: {s.speaker?.name || 'Faculty'}</span>
                      <span className="font-medium text-slate-600">{s.startTime} - {s.endTime}</span>
                    </div>
                  </div>
                ))}

                {eventSessions.length === 0 && (
                  <p className="text-xs text-slate-400 italic py-2">No sessions scheduled yet.</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>

              {!isAlreadyRegistered(selectedEvent._id) && (
                <button
                  onClick={() => {
                    handleRegister(selectedEvent._id);
                    setSelectedEvent(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm cursor-pointer"
                >
                  Get Digital Pass
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FULL DIGITAL PASS MODAL */}
      {activePassModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-800 text-center animate-scale-up">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-400">
                Official Digital Event Pass
              </span>
              <button
                onClick={() => setActivePassModal(null)}
                className="text-slate-400 hover:text-white font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="font-bold text-base text-white font-['Outfit']">
                {activePassModal.event?.title || 'Global Tech Summit'}
              </h3>
              <p className="text-xs text-slate-400">{activePassModal.event?.venue || 'Main Convention Center'}</p>
            </div>

            {/* High-res QR Display */}
            <div className="bg-white p-3.5 rounded-2xl inline-block shadow-inner mx-auto my-1">
              {activePassModal.qrCodeUrl && (
                <img
                  src={activePassModal.qrCodeUrl}
                  alt="Dynamic Pass QR"
                  className="w-44 h-44 mx-auto"
                />
              )}
            </div>

            <div className="space-y-0.5 text-xs">
              <div className="font-mono text-sm font-black text-indigo-400 tracking-wider">
                {activePassModal.registrationId}
              </div>
              <p className="font-bold text-white text-sm">{user?.name}</p>
              <p className="text-slate-400 text-xs">{user?.email}</p>
            </div>

            <p className="text-[11px] text-slate-400 bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
              Present this pass at the gate optical scanner kiosk for instant access.
            </p>

            <button
              onClick={() => {
                alert('Digital Pass confirmed.');
                setActivePassModal(null);
              }}
              className="w-full py-2.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Save Pass / Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendeeDashboard;
