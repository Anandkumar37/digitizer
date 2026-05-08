import React, { useState } from 'react';
import {
  CheckCircle, Copy, Save, AlertCircle,
  FileText, Hash, Languages, RefreshCw
} from 'lucide-react';

/**
 * ResultsPanel Component
 * Displays literal OCR results in a high-precision text box.
 */
const ResultsPanel = ({ result, onSave }) => {
  const [text, setText] = useState(result.rawText);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    onSave({
      content: text,
      savedAt: new Date().toISOString(),
      metadata: result.metadata
    });
    setSaved(true);
  };

  return (
    <div className="flex flex-col gap-5 fade-in-up">
      {/* Precision Status */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-indigo-900/20 border border-indigo-700/30">
        <CheckCircle size={20} className="text-indigo-400 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-indigo-300">Digitization Complete</p>
          <div className="flex items-center gap-3 mt-1">
            <span className="flex items-center gap-1 text-[10px] text-slate-400">
              <Hash size={10} /> Temp: 0.0
            </span>
            <span className="flex items-center gap-1 text-[10px] text-slate-400">
              <Languages size={10} /> Bilingual (EN/HI)
            </span>
          </div>
        </div>
      </div>

      {/* Main Transcription Box */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <FileText size={14} /> Transcribed Text
          </label>
          <button
            onClick={handleCopy}
            className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
          >
            {copied ? 'COPIED!' : <><Copy size={12} /> COPY TEXT</>}
          </button>
        </div>

        <div className="relative group">
          <textarea
            className="w-full bg-slate-900/80 border-2 border-slate-700/50 rounded-2xl px-5 py-6 text-lg text-white font-mono leading-relaxed focus:outline-none focus:border-indigo-500 transition-all min-h-[250px] shadow-inner"
            value={text}
            onChange={(e) => { setText(e.target.value); setSaved(false); }}
            placeholder="Digitized text will appear here..."
            spellCheck="false"
          />
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <AlertCircle size={14} className="text-slate-600" title="Literal output - no corrections applied" />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={handleSave}
          className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-sm transition-all duration-300 ${
            saved
              ? 'bg-green-700/50 text-green-300 border border-green-600/40 cursor-default shadow-lg shadow-green-900/20'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
          }`}
        >
          {saved ? (
            <><CheckCircle size={18} /> Digitization Saved</>
          ) : (
            <><Save size={18} /> Save Digitization</>
          )}
        </button>

        <button
          onClick={() => window.location.reload()}
          className="p-4 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          title="Reset"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <p className="text-[10px] text-slate-500 text-center italic">
        "Literal OCR Mirror: No autocorrect, no context assumptions, absolute fidelity to strokes."
      </p>
    </div>
  );
};

export default ResultsPanel;
