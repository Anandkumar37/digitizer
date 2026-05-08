import React from 'react';
import { Type, Wifi, Shield, Clock } from 'lucide-react';

/**
 * Header Component - Simple Text Digitizer
 */
const Header = () => {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <header className="sticky top-0 z-50 glass-card border-b border-slate-700/50">
      <div className="h-1 bg-gradient-to-r from-indigo-600 via-blue-500 to-indigo-600" />

      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Type size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight tracking-tight">
              Simple Text <span className="text-indigo-400">Digitizer</span>
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-medium">Precision OCR Mirror</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 bg-slate-800/60 border border-slate-700/40 px-3 py-1.5 rounded-lg">
            <Shield size={12} className="text-indigo-400" />
            <span className="text-[11px] text-slate-300 font-medium">Literal Mode (Temp: 0)</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-800/60 border border-slate-700/40 px-3 py-1.5 rounded-lg">
            <Clock size={12} className="text-slate-400" />
            <span className="text-[11px] text-slate-300 font-medium">{timeStr}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
