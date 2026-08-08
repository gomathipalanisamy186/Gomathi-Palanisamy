import React from 'react';
import { X, Palette, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { ThemeId } from '../types';
import { THEMES } from '../utils/sosLogic';
import { soundEngine } from '../utils/sound';

interface ThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
}

export const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  onSelectTheme,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl p-5 shadow-2xl flex flex-col gap-4 text-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-black tracking-wide text-white">Choose Visual Theme</h2>
          </div>
          <button
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Theme Palette Cards */}
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(THEMES) as ThemeId[]).map(key => {
            const t = THEMES[key];
            const isSelected = currentTheme === key;

            return (
              <button
                key={key}
                onClick={() => {
                  soundEngine.playClick();
                  onSelectTheme(key);
                }}
                className={`p-3 rounded-2xl flex flex-col gap-2 border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-2 border-cyan-400 bg-slate-800 shadow-[0_0_15px_rgba(6,182,212,0.3)] scale-105'
                    : 'border-slate-800 bg-slate-950/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">{t.name}</span>
                  {isSelected && <Check className="w-4 h-4 text-cyan-400" />}
                </div>

                {/* Color swatches preview */}
                <div className="flex items-center gap-1.5 pt-1">
                  <div
                    className="w-4 h-4 rounded-full border border-white/20"
                    style={{ backgroundColor: t.p1Glow }}
                  />
                  <div
                    className="w-4 h-4 rounded-full border border-white/20"
                    style={{ backgroundColor: t.p2Glow }}
                  />
                  <div className="w-4 h-4 rounded-full bg-slate-800 border border-slate-700" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Close */}
        <button
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all cursor-pointer"
        >
          Done
        </button>
      </motion.div>
    </div>
  );
};
