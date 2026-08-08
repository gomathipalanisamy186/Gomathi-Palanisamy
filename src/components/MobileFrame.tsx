import React from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';
import { ThemeConfig } from '../types';

interface MobileFrameProps {
  children: React.ReactNode;
  active: boolean;
  theme: ThemeConfig;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({ children, active, theme }) => {
  if (!active) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center p-2 sm:p-4">
        <div className={`w-full max-w-[480px] min-h-[780px] rounded-3xl shadow-2xl overflow-hidden flex flex-col justify-between border border-slate-800 ${theme.bgGradient}`}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-2 sm:p-6 bg-slate-950/90 overflow-x-hidden">
      {/* 9:16 Vertical Smartphone Bezel Wrapper */}
      <div className="relative w-full max-w-[410px] h-[820px] rounded-[48px] bg-slate-900 border-[8px] sm:border-[10px] border-slate-800 shadow-[0_0_60px_rgba(0,0,0,0.8),0_0_20px_rgba(6,182,212,0.15)] flex flex-col overflow-hidden">
        {/* Dynamic Island / Camera Notch */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 rounded-full bg-slate-950 flex items-center justify-end px-2 z-30 shadow-inner">
          <div className="w-2 h-2 rounded-full bg-slate-900 border border-slate-800" />
        </div>

        {/* Status Bar */}
        <div className="w-full pt-3 px-6 pb-1 flex items-center justify-between text-[11px] font-semibold text-slate-300 z-30 select-none">
          <span>9:41</span>
          <div className="flex items-center gap-1.5">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Mobile Screen Body Container */}
        <div className={`relative flex-1 flex flex-col justify-between overflow-y-auto ${theme.bgGradient}`}>
          {children}
        </div>

        {/* Home Indicator Bar */}
        <div className="w-full py-2 flex justify-center z-30 bg-slate-950/40 select-none">
          <div className="w-32 h-1 rounded-full bg-slate-500/50" />
        </div>
      </div>
    </div>
  );
};
