import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Search,
  BookOpen,
  Bot,
  Users,
  LogIn
} from 'lucide-react';
import { fetchEvents, fetchEventById } from '../api/api.js';

export const PublicEventsView = ({
  onOpenAuth,
  onOpenAiAssistant,
}) => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventSessions, setEventSessions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const res = await fetchEvents({ search: searchQuery, category: selectedCategory });
      setEvents(res.events || []);
    } catch (e) {
      console.error('Failed to load published events', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadEvents();
  };

  const handleViewAgenda = async (event) => {
    setSelectedEvent(event);
    try {
      const res = await fetchEventById(event._id);
      setEventSessions(res.sessions || []);
    } catch (e) {
      console.error('Error fetching sessions', e);
    }
  };

  return (
    <div className="space-y-8">
      {/* Public Hero Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
              Published Events & Summits
            </span>
            <span className="text-xs text-slate-400 font-mono">Public Portal</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">
            Explore Global AI & Technology Conferences
          </h1>

          <p className="text-sm text-slate-600 leading-relaxed">
            Browse upcoming conferences and keynotes curated by event organizers. Sign in or create an account to claim your verified digital QR pass.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenAuth}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" /> Sign In / Sign Up
            </button>
            <button
              onClick={onOpenAiAssistant}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Bot className="w-4 h-4 text-indigo-400" /> Ask AI Concierge
            </button>
          </div>
        </div>

        <div className="hidden lg:block w-72 bg-gradient-to-br from-slate-900 to-indigo-950 p-5 rounded-2xl border border-slate-800 text-white text-xs space-y-3 shadow-lg">
          <div className="flex items-center gap-2 font-bold text-indigo-300">
            <Ticket className="w-4 h-4" /> Instant Digital Pass
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            Click <strong>"Get Pass"</strong> on any event below. Registering grants instant dynamic QR verification at the venue gate scanner.
          </p>
          <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 font-mono">
            Role-Based Access: Admin • Speaker • Attendee
          </div>
        </div>
      </div>

      {/* Discovery Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-['Outfit']">All Published Summits</h2>
          <p className="text-xs text-slate-500">Live events scheduled by organizers</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search summit or venue..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-indigo-600 shadow-sm"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
          </form>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="text-xs font-medium px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 shadow-sm"
          >
            <option value="All">All Tracks</option>
            <option value="Artificial Intelligence">Artificial Intelligence</option>
            <option value="Cloud & Infrastructure">Cloud & Infrastructure</option>
            <option value="Cybersecurity">Cybersecurity</option>
          </select>
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map(ev => (
          <div
            key={ev._id}
            className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={ev.banner}
                  alt={ev.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full">
                  {ev.category}
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-3">
                <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-snug font-['Outfit']">
                  {ev.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {ev.description}
                </p>

                <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{ev.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{ev.date}</span>
                    <span className="mx-1">•</span>
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{ev.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>Capacity: {ev.capacity} Attendees</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                onClick={() => handleViewAgenda(ev)}
                className="text-xs font-semibold text-slate-700 hover:text-slate-950 flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" /> View Agenda
              </button>

              <button
                onClick={onOpenAuth}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Ticket className="w-3.5 h-3.5" /> Get Pass
              </button>
            </div>
          </div>
        ))}

        {events.length === 0 && !loading && (
          <div className="col-span-full p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300">
            <Calendar className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No published events found</h3>
            <p className="text-xs text-slate-500 mt-1">Try adjusting your track filter or search terms.</p>
          </div>
        )}
      </div>

      {/* EVENT AGENDA PREVIEW MODAL */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-100 my-8 animate-scale-up">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-indigo-600">
                  {selectedEvent.category}
                </span>
                <h3 className="text-lg font-bold text-slate-900 font-['Outfit']">
                  {selectedEvent.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{selectedEvent.description}</p>

            <div className="p-3 bg-slate-50 rounded-2xl space-y-1 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                <span className="font-semibold text-slate-800">{selectedEvent.venue}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  {selectedEvent.date} ({selectedEvent.time})
                </span>
              </div>
            </div>

            {/* Scheduled Sessions */}
            <div className="space-y-2 pt-1">
              <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-600" /> Scheduled Agenda Sessions
              </h4>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {eventSessions.map(s => (
                  <div
                    key={s._id}
                    className="p-3 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{s.title}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-mono text-[10px]">
                        {s.room}
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px]">{s.description}</p>
                    <div className="flex items-center justify-between text-slate-400 pt-1 text-[11px]">
                      <span>Speaker: {s.speaker?.name || 'Faculty'}</span>
                      <span className="font-medium text-slate-600">
                        {s.startTime} - {s.endTime}
                      </span>
                    </div>
                  </div>
                ))}

                {eventSessions.length === 0 && (
                  <p className="text-xs text-slate-400 italic py-3 text-center">
                    No sessions scheduled yet for this summit.
                  </p>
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

              <button
                onClick={() => {
                  setSelectedEvent(null);
                  onOpenAuth();
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Ticket className="w-3.5 h-3.5" /> Sign In to Get Pass
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicEventsView;
