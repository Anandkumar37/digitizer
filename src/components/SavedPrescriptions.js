import React from 'react';
import { FileText, Clock, CheckCircle, Trash2, Download, Eye } from 'lucide-react';

/**
 * SavedPrescriptions Component
 * Displays a list of all saved prescriptions in the current session.
 */
const SavedPrescriptions = ({ prescriptions, onDelete }) => {
  if (!prescriptions.length) return null;

  const formatTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const handleDownload = (prescription, index) => {
    const lines = [
      '='.repeat(50),
      'DIGITAL PRESCRIPTION',
      '='.repeat(50),
      `Date: ${new Date(prescription.savedAt).toLocaleDateString('en-IN')}`,
      `Time: ${formatTime(prescription.savedAt)}`,
      '',
      'MEDICINES / दवाइयां:',
      '-'.repeat(50),
      ...prescription.medicines.map((m, i) =>
        `${i + 1}. ${m.name} (${m.nameHindi}) ${m.strength}\n   → ${m.instructions}`
      ),
      '',
      'ADDITIONAL NOTES / अतिरिक्त नोट्स:',
      prescription.additionalNotes || '—',
      '='.repeat(50),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prescription_${index + 1}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-6 fade-in-up">
      <div className="flex items-center gap-2 mb-3">
        <CheckCircle size={16} className="text-green-400" />
        <h2 className="text-sm font-semibold text-slate-200">
          Saved Prescriptions ({prescriptions.length})
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {prescriptions.map((rx, index) => (
          <div
            key={index}
            className="rounded-xl border border-green-700/30 bg-green-900/10 overflow-hidden transition-all hover:border-green-600/40"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-8 h-8 rounded-full bg-green-800/40 border border-green-600/30 flex items-center justify-center flex-shrink-0">
                <FileText size={14} className="text-green-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-200">
                  Prescription #{index + 1}
                </p>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                  <Clock size={10} />
                  Saved at {formatTime(rx.savedAt)} · {rx.medicines.length} medicines
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleDownload(rx, index)}
                  title="Download as text"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-green-400 hover:bg-green-900/30 transition-all"
                >
                  <Download size={14} />
                </button>
                <button
                  onClick={() => onDelete(index)}
                  title="Delete"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-900/30 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* Medicine summary */}
            <div className="px-4 pb-3 flex flex-col gap-1.5 border-t border-slate-700/30 pt-2">
              {rx.medicines.map((med, i) => (
                <div key={i} className="flex items-start gap-2 text-xs">
                  <span className="w-4 h-4 rounded-full bg-blue-900/50 text-blue-300 flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">
                    {i + 1}
                  </span>
                  <div>
                    <span className="text-white font-medium">{med.name}</span>
                    <span className="text-slate-500 mx-1 devanagari">{med.nameHindi}</span>
                    <span className="text-teal-400">{med.strength}</span>
                    <span className="text-slate-500"> — </span>
                    <span className="text-slate-300 devanagari">{med.instructions}</span>
                  </div>
                </div>
              ))}

              {rx.additionalNotes && (
                <p className="text-xs text-slate-400 mt-1 pt-1.5 border-t border-slate-700/30 devanagari flex items-start gap-1.5">
                  <Eye size={11} className="mt-0.5 flex-shrink-0 text-slate-500" />
                  {rx.additionalNotes}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SavedPrescriptions;
