import React from 'react';
import { FileText, Clock, Trash2, Download, ExternalLink } from 'lucide-react';

/**
 * SavedDigitizations Component
 * Displays a list of literal OCR captures.
 */
const SavedDigitizations = ({ items, onDelete }) => {
  if (!items.length) return null;

  const formatTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const handleDownload = (item, index) => {
    const blob = new Blob([item.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `digitization_${index + 1}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-8 fade-in-up">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-5 h-5 rounded bg-indigo-500/20 flex items-center justify-center">
          <FileText size={12} className="text-indigo-400" />
        </div>
        <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
          Saved Captures ({items.length})
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-2xl border border-slate-700/50 bg-slate-800/30 overflow-hidden transition-all hover:border-indigo-500/30 group"
          >
            <div className="flex items-center gap-4 px-5 py-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-mono text-slate-300 truncate leading-relaxed">
                  {item.content.split('\n')[0] || "Empty capture"}
                </p>
                <p className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-1">
                  <Clock size={10} /> {formatTime(item.savedAt)} · {item.content.length} characters
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(item, index)}
                  className="p-2 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                  title="Download TXT"
                >
                  <Download size={16} />
                </button>
                <button
                  onClick={() => onDelete(index)}
                  className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SavedDigitizations;
