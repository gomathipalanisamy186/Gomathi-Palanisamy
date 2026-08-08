import React from 'react';
import { Lightbulb, RotateCcw, History, Sparkles } from 'lucide-react';
import { ThemeConfig } from '../types';
import { soundEngine } from '../utils/sound';

interface ControlsBarProps {
  selectedLetter: 'S' | 'O';
  onSelectLetter: (letter: 'S' | 'O') => void;
  onGetHint: () => void;
  onUndoMove: () => void;
  onToggleHistory: () => void;
  theme: ThemeConfig;
  canUndo: boolean;
  disabled: boolean;
}

export const ControlsBar: React.FC<ControlsBarProps> = ({
  selectedLetter,
  onSelectLetter,
  onGetHint,
  onUndoMove,
  onToggleHistory,
  theme,
  canUndo,
  disabled,
}) => {
  return (
    <div className="w-full px-3 py-2 flex flex-col items-center gap-2.5 z-10">
      {/* Big Tactile 'S' and 'O' Letter Placement Switcher */}
      <div className="w-full max-w-[340px] flex items-center justify-center gap-3 p-1.5 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-xl">
        <button
          onClick={() => {
            soundEngine.playClick();
            onSelectLetter('S');
          }}
          disabled={disabled}
          className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 font-mono font-black text-xl transition-all cursor-pointer border-b-4 ${
            selectedLetter === 'S'
              ? 'bg-gradient-to-b from-cyan-400 via-cyan-500 to-blue-600 text-slate-950 border-blue-800 shadow-[0_0_18px_rgba(6,182,212,0.6)] translate-y-[-2px]'
              : 'bg-slate-900 text-slate-400 border-slate-950 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          <span>S</span>
          <span className="text-[10px] uppercase tracking-widest font-sans font-bold opacity-80">Tile</span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            onSelectLetter('O');
          }}
          disabled={disabled}
          className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-2 font-mono font-black text-xl transition-all cursor-pointer border-b-4 ${
            selectedLetter === 'O'
              ? 'bg-gradient-to-b from-fuchsia-400 via-fuchsia-500 to-pink-600 text-slate-950 border-pink-800 shadow-[0_0_18px_rgba(217,70,239,0.6)] translate-y-[-2px]'
              : 'bg-slate-900 text-slate-400 border-slate-950 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          <span>O</span>
          <span className="text-[10px] uppercase tracking-widest font-sans font-bold opacity-80">Tile</span>
        </button>
      </div>

      {/* Auxiliary Action Bar */}
      <div className="flex items-center gap-2 text-xs">
        <button
          onClick={() => {
            soundEngine.playClick();
            onGetHint();
          }}
          disabled={disabled}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-amber-500/40 text-amber-300 hover:bg-amber-500/20 transition-all cursor-pointer active:scale-95 shadow-sm disabled:opacity-40"
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-bold">Hint</span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            onUndoMove();
          }}
          disabled={!canUndo || disabled}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer active:scale-95 shadow-sm disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-bold">Undo</span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            onToggleHistory();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer active:scale-95 shadow-sm"
        >
          <History className="w-3.5 h-3.5 text-purple-400" />
          <span className="font-bold">Moves</span>
        </button>
      </div>
    </div>
  );
};
