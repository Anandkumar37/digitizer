import React, { useState, useRef, useCallback } from 'react';
import {
  Type, Loader2, AlertTriangle, ChevronRight,
  Sparkles, RotateCcw, FileText, Zap
} from 'lucide-react';

import Header from './components/Header';
import DrawingCanvas from './components/DrawingCanvas';
import ResultsPanel from './components/ResultsPanel';
import SavedDigitizations from './components/SavedDigitizations';
import { processHandwriting } from './services/ocrService';

/* ------------------------------------------------------------------ */
/* Processing Overlay                                                   */
/* ------------------------------------------------------------------ */
const ProcessingOverlay = () => (
  <div className="flex flex-col items-center justify-center py-12 gap-6 fade-in-up">
    <div className="relative">
      <div className="w-20 h-20 rounded-2xl bg-indigo-900/30 border-2 border-indigo-500/40 flex items-center justify-center">
        <Type size={36} className="text-indigo-400" />
      </div>
      <div className="absolute -top-2 -right-2">
        <Zap size={20} className="text-amber-400 status-pulse" />
      </div>
    </div>

    <div className="text-center">
      <p className="text-white font-bold text-lg flex items-center gap-3 justify-center">
        <Loader2 size={20} className="animate-spin text-indigo-400" />
        Digitizing strokes...
      </p>
      <p className="text-slate-500 text-sm mt-2 font-medium">
        Mirroring handwriting verbatim
      </p>
    </div>

    <div className="flex flex-col gap-3 w-full max-w-xs">
      {[
        { label: 'Capturing canvas pixels', delay: '0s' },
        { label: 'Verbatim stroke analysis', delay: '0.4s' },
        { label: 'Formatting raw string', delay: '0.8s' },
      ].map((step, i) => (
        <div
          key={i}
          className="flex items-center gap-3 text-xs text-slate-400 font-mono fade-in-up bg-slate-900/40 px-4 py-2 rounded-lg border border-slate-800"
          style={{ animationDelay: step.delay }}
        >
          <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
          {step.label}
        </div>
      ))}
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Error State                                                          */
/* ------------------------------------------------------------------ */
const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center gap-4 py-10 fade-in-up">
    <div className="w-16 h-16 rounded-full bg-red-900/30 border border-red-600/40 flex items-center justify-center text-red-400">
      <AlertTriangle size={32} />
    </div>
    <div className="text-center">
      <p className="text-red-300 font-bold">Transcription Error</p>
      <p className="text-slate-500 text-xs mt-1">{message}</p>
    </div>
    <button onClick={onRetry} className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2">
      <RotateCcw size={14} /> RETRY
    </button>
  </div>
);

/* ------------------------------------------------------------------ */
/* Main App                                                             */
/* ------------------------------------------------------------------ */
export default function App() {
  const [hasContent, setHasContent] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | processing | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [savedItems, setSavedItems] = useState([]);
  const [cvsKey, setCvsKey] = useState(0);

  const captureRef = useRef(null);

  const onCanvasMounted = useCallback((captureFn) => {
    captureRef.current = captureFn;
  }, []);

  const handleProcess = async () => {
    if (!captureRef.current || !hasContent) return;

    setStatus('processing');
    setResult(null);
    setError('');

    try {
      const imageBase64 = captureRef.current();
      const data = await processHandwriting(imageBase64, (p) => console.log(p.label));
      setResult(data);
      setStatus('done');
    } catch (err) {
      setError(err.message || 'Digitization failed');
      setStatus('error');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setResult(null);
    setHasContent(false);
    setCvsKey((k) => k + 1);
  };

  const handleSave = (item) => {
    setSavedItems((prev) => [...prev, item]);
  };

  const handleDeleteSaved = (index) => {
    setSavedItems((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Dynamic Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/5 rounded-full blur-[120px] -mr-64 -mt-64" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] -ml-64 -mb-64" />
      </div>

      <Header />

      <main className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

        {/* LEFT COLUMN: Input */}
        <section className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-400" /> Handwriting Canvas
            </h2>
            <span className="text-[10px] text-slate-600 font-mono">Verbatim Capture Active</span>
          </div>

          <div className="glass-card rounded-3xl p-5 border-2 border-slate-800">
            <DrawingCanvas
              key={cvsKey}
              onCapture={onCanvasMounted}
              hasContent={hasContent}
              setHasContent={setHasContent}
            />
          </div>

          <button
            onClick={handleProcess}
            disabled={!hasContent || status === 'processing'}
            className={`w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 transition-all duration-300 ${
              !hasContent || status === 'processing'
                ? 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/20 active:scale-[0.98]'
            }`}
          >
            {status === 'processing' ? (
              <><Loader2 size={18} className="animate-spin" /> Processing Strokes...</>
            ) : (
              <><Type size={18} /> Mirror Text Verbatim <ChevronRight size={16} /></>
            )}
          </button>

          {(status === 'done' || status === 'error') && (
            <button
              onClick={handleReset}
              className="w-full py-3 rounded-2xl text-xs font-bold text-slate-400 border border-slate-800 hover:bg-slate-900 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw size={14} /> RESET CANVAS
            </button>
          )}

          <div className="lg:hidden">
            <SavedDigitizations items={savedItems} onDelete={handleDeleteSaved} />
          </div>
        </section>

        {/* RIGHT COLUMN: Output */}
        <section className="flex flex-col gap-6">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <FileText size={14} className="text-indigo-400" /> Digitizer Output
          </h2>

          <div className="glass-card rounded-3xl p-6 min-h-[450px] border-2 border-slate-800 relative overflow-hidden">
            {status === 'idle' && (
              <div className="flex flex-col items-center justify-center h-[350px] gap-6 text-center">
                <div className="w-20 h-20 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                  <Type size={32} className="text-slate-700" />
                </div>
                <div>
                  <p className="text-slate-300 font-bold text-lg tracking-tight">System Ready</p>
                  <p className="text-slate-500 text-sm mt-1 max-w-[240px] mx-auto leading-relaxed">
                    Write strokes on the canvas to begin high-precision transcription.
                  </p>
                </div>
              </div>
            )}

            {status === 'processing' && <ProcessingOverlay />}

            {status === 'error' && (
              <ErrorState message={error} onRetry={handleProcess} />
            )}

            {status === 'done' && result && (
              <ResultsPanel result={result} onSave={handleSave} />
            )}
          </div>

          <div className="hidden lg:block">
            <SavedDigitizations items={savedItems} onDelete={handleDeleteSaved} />
          </div>
        </section>
      </main>

      <footer className="text-center py-10 text-[10px] text-slate-700 font-mono tracking-[0.2em] uppercase">
        Literal Mirror Mode • High Precision • Temp 0.0
      </footer>
    </div>
  );
}
