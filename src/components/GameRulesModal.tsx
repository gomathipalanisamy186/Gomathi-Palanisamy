import React from 'react';
import { X, Trophy, Zap, CheckCircle2, Award } from 'lucide-react';
import { motion } from 'motion/react';
import { soundEngine } from '../utils/sound';

interface GameRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GameRulesModal: React.FC<GameRulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-5 shadow-2xl flex flex-col gap-4 text-slate-100 max-h-[85vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-black tracking-wide bg-gradient-to-r from-amber-300 via-cyan-300 to-fuchsia-300 bg-clip-text text-transparent">
              How to Play SOS
            </h2>
          </div>
          <button
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual SOS Diagram Demo */}
        <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Winning Sequence Demo</span>
          <div className="flex items-center gap-2 font-mono font-black text-2xl relative p-2">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-cyan-500/50 flex items-center justify-center text-cyan-300 shadow-md">
              S
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-fuchsia-500/50 flex items-center justify-center text-fuchsia-300 shadow-md">
              O
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-cyan-500/50 flex items-center justify-center text-cyan-300 shadow-md">
              S
            </div>
            {/* Animated Laser line overlay */}
            <div className="absolute inset-x-2 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 rounded-full shadow-[0_0_12px_#38bdf8]" />
          </div>
        </div>

        {/* Rules Breakdown */}
        <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/40">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
            <div>
              <strong className="text-slate-100 font-bold block mb-0.5">1. Free Letter Selection</strong>
              On your turn, choose either <span className="text-cyan-400 font-bold font-mono">'S'</span> or <span className="text-fuchsia-400 font-bold font-mono">'O'</span> and place it in any empty grid cell.
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/40">
            <Zap className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <strong className="text-slate-100 font-bold block mb-0.5">2. Score & Bonus Turn</strong>
              Forming the sequence <span className="text-amber-300 font-bold font-mono">S - O - S</span> horizontally, vertically, or diagonally earns <strong className="text-amber-300">+1 point</strong> and triggers an <strong className="text-amber-300">Extra Turn!</strong>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/40">
            <Award className="w-4 h-4 text-fuchsia-400 mt-0.5 shrink-0" />
            <div>
              <strong className="text-slate-100 font-bold block mb-0.5">3. Multi-Line Combo</strong>
              A single letter placement can complete multiple "S-O-S" sequences simultaneously. You get 1 point for every line formed!
            </div>
          </div>
        </div>

        {/* Footer Button */}
        <button
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-sm shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
        >
          Got it! Let's Play
        </button>
      </motion.div>
    </div>
  );
};
