import React, { useState, useEffect } from 'react';
import {
  QrCode,
  CheckCircle2,
  AlertCircle,
  Camera,
} from 'lucide-react';
import { verifyAndCheckInPass, fetchMyPasses } from '../api/api.js';

export const QRScannerModal = ({
  isOpen,
  onClose,
  onCheckInSuccess,
}) => {
  const [manualCode, setManualCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // Available sample passes to easily simulate scanning in the browser preview
  const [samplePasses, setSamplePasses] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setManualCode('');
      fetchMyPasses()
        .then(res => setSamplePasses(res.registrations || []))
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleProcessCode = async (codeToVerify) => {
    const targetCode = codeToVerify || manualCode.trim();
    if (!targetCode) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await verifyAndCheckInPass({ passCode: targetCode, eventId: null, sessionId: null });

      if (res.alreadyCheckedIn) {
        setResult({
          success: false,
          alreadyCheckedIn: true,
          message: res.message || 'Pass already checked in at the gate.',
          registration: res.registration,
          attendee: res.attendee,
          event: res.event,
        });
      } else {
        setResult({
          success: true,
          message: 'Access Granted! Digital Pass verified and checked in.',
          registration: res.registration,
          attendee: res.attendee,
          event: res.event,
        });
        if (onCheckInSuccess) onCheckInSuccess();
      }
    } catch (err) {
      setResult({
        success: false,
        message: err.message || 'Invalid or unregistered pass code.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 text-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-800 animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base font-['Outfit']">Gate Check-in Scanner</h3>
              <p className="text-[11px] text-slate-400">Optical pass verification & anti-duplicate protection</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white font-bold text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Viewfinder simulation */}
        <div className="relative aspect-square max-w-[280px] mx-auto bg-slate-950 rounded-2xl border-2 border-slate-800 flex items-center justify-center overflow-hidden shadow-inner">
          {/* Target corners */}
          <div className="absolute top-4 left-4 w-7 h-7 border-t-2 border-l-2 border-indigo-500 rounded-tl-lg" />
          <div className="absolute top-4 right-4 w-7 h-7 border-t-2 border-r-2 border-indigo-500 rounded-tr-lg" />
          <div className="absolute bottom-4 left-4 w-7 h-7 border-b-2 border-l-2 border-indigo-500 rounded-bl-lg" />
          <div className="absolute bottom-4 right-4 w-7 h-7 border-b-2 border-r-2 border-indigo-500 rounded-br-lg" />

          {/* Animated laser line */}
          <div className="absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-indigo-400 to-transparent animate-bounce shadow-lg shadow-indigo-500/50" />

          <div className="text-center space-y-2 p-4 z-10">
            <Camera className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
            <p className="text-[11px] text-slate-400">Position QR Code within the viewfinder</p>
          </div>
        </div>

        {/* Quick Simulator Picker for Instant Testing */}
        {samplePasses.length > 0 && (
          <div className="space-y-1.5 text-xs bg-slate-800/60 p-3 rounded-xl border border-slate-700/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Quick Scan Simulation:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {samplePasses.map((p, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setManualCode(p.registrationId);
                    handleProcessCode(p.registrationId);
                  }}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-700 hover:bg-indigo-600 text-slate-200 transition-colors cursor-pointer"
                >
                  {p.registrationId}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Manual entry fallback */}
        <div className="space-y-2">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleProcessCode();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder="e.g. EP-2026-X892"
              value={manualCode}
              onChange={e => setManualCode(e.target.value.toUpperCase())}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-indigo-500"
            />
            <button
              type="submit"
              disabled={loading || !manualCode.trim()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-xs text-white transition-colors cursor-pointer"
            >
              {loading ? 'Verifying...' : 'Verify Pass'}
            </button>
          </form>
        </div>

        {/* Result notification */}
        {result && (
          <div
            className={`p-4 rounded-2xl border text-xs space-y-2 animate-scale-up ${
              result.success
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                : result.alreadyCheckedIn
                ? 'bg-amber-950/60 border-amber-500/50 text-amber-200'
                : 'bg-rose-950/60 border-rose-500/50 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              {result.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-400" />
              )}
              <span>{result.message}</span>
            </div>

            {result.attendee && (
              <div className="pt-2 border-t border-white/10 space-y-1 text-slate-300 text-[11px]">
                <p>
                  <strong>Attendee:</strong> {result.attendee.name} ({result.attendee.email})
                </p>
                <p>
                  <strong>Event:</strong> {result.event?.title || 'Summit'}
                </p>
                <p className="font-mono text-indigo-300">
                  <strong>Pass Code:</strong> {result.registration?.registrationId}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QRScannerModal;
