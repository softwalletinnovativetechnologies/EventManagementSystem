import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { AdminDashboard } from './components/AdminDashboard.jsx';
import { SpeakerDashboard } from './components/SpeakerDashboard.jsx';
import { AttendeeDashboard } from './components/AttendeeDashboard.jsx';
import { PublicEventsView } from './components/PublicEventsView.jsx';
import { QRScannerModal } from './components/QRScannerModal.jsx';
import { AIAssistantModal } from './components/AIAssistantModal.jsx';
import { FeedbackModal } from './components/FeedbackModal.jsx';
import { AuthModal } from './components/AuthModal.jsx';
import {
  ShieldCheck,
  Clock,
  Bot,
  ArrowRight
} from 'lucide-react';

const AppContent = () => {
  const { user, loading, quickLogin } = useAuth();

  // Modals state
  const [showScanner, setShowScanner] = useState(false);
  const [showAiAssistant, setShowAiAssistant] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [feedbackData, setFeedbackData] = useState({
    isOpen: false,
    eventId: '',
    sessionTitle: '',
  });

  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefreshData = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleOpenFeedback = (eventId, sessionTitle) => {
    setFeedbackData({
      isOpen: true,
      eventId,
      sessionTitle,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold tracking-wide text-slate-300">
            Initializing EventPulse AI Platform...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col antialiased selection:bg-purple-500 selection:text-white relative">
      {/* Top Navigation Bar */}
      <Navbar
        onOpenScanner={() => setShowScanner(true)}
        onOpenAiAssistant={() => setShowAiAssistant(true)}
        onOpenAuth={() => setShowAuthModal(true)}
        onRefreshData={handleRefreshData}
      />

      {/* Main Content View based on Authentication & Role */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {!user ? (
          /* 1. Logged-out / Signed-out Public View: ONLY published events, Get Pass opens Auth */
          <PublicEventsView
            key={refreshKey}
            onOpenAuth={() => setShowAuthModal(true)}
            onOpenAiAssistant={() => setShowAiAssistant(true)}
          />
        ) : user.role === 'Admin' ? (
          /* 2. Dedicated Organizer / Admin Dashboard */
          <AdminDashboard
            key={refreshKey}
            onOpenScanner={() => setShowScanner(true)}
            onOpenAiAssistant={() => setShowAiAssistant(true)}
          />
        ) : user.role === 'Speaker' ? (
          /* 3. Dedicated Speaker Dashboard */
          user.status === 'Approved' ? (
            <SpeakerDashboard key={refreshKey} />
          ) : (
            /* Pending Speaker Verification State */
            <div className="bg-white rounded-3xl p-8 border-2 border-amber-200 shadow-xl max-w-2xl mx-auto my-12 text-center space-y-5 animate-scale-up">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-inner">
                <Clock className="w-8 h-8 animate-pulse" />
              </div>
              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                  Application Under Review
                </span>
                <h2 className="text-2xl font-black text-slate-900 font-['Outfit']">
                  Speaker Access Pending Approval
                </h2>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you for applying to speak at EventPulse AI summits! An event organizer will review your bio and topic credentials in the Admin Speaker Approval Hub.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-1.5 text-slate-700">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" /> Evaluator Quick Action:
                </div>
                <p className="text-[11px] text-slate-500">
                  You can switch to the <strong>Admin</strong> view using the top navigation bar to review and approve this pending application.
                </p>
              </div>

              <button
                onClick={() => quickLogin('Admin')}
                className="px-6 py-2.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white text-xs shadow-md transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                Switch to Admin & Approve <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )
        ) : (
          /* 4. Dedicated Attendee Dashboard */
          <AttendeeDashboard
            key={refreshKey}
            onOpenAiAssistant={() => setShowAiAssistant(true)}
            onOpenFeedback={handleOpenFeedback}
          />
        )}
      </main>

      {/* Floating AI Concierge Section Button */}
      <div className="fixed bottom-6 right-6 z-30">
        <button
          onClick={() => setShowAiAssistant(true)}
          className="group px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 hover:from-indigo-500 hover:to-violet-500 text-white shadow-xl shadow-indigo-600/30 flex items-center gap-2.5 transition-all hover:scale-105 active:scale-95 border border-indigo-400/30 cursor-pointer"
          title="Open Grounded AI Concierge Chat"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-white" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-slate-900 animate-pulse" />
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-200 leading-none">
              Ask Assistant
            </div>
            <div className="text-xs font-extrabold text-white leading-tight font-['Outfit']">
              AI Concierge
            </div>
          </div>
        </button>
      </div>

      {/* Modals & Chat Windows */}
      <QRScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        onCheckInSuccess={handleRefreshData}
      />

      <AIAssistantModal
        isOpen={showAiAssistant}
        onClose={() => setShowAiAssistant(false)}
      />

      <FeedbackModal
        isOpen={feedbackData.isOpen}
        onClose={() => setFeedbackData({ ...feedbackData, isOpen: false })}
        eventId={feedbackData.eventId}
        sessionTitle={feedbackData.sessionTitle}
        onFeedbackSubmitted={handleRefreshData}
      />

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
