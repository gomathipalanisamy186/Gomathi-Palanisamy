import React from 'react';
import { X, History, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { MoveRecord, Player } from '../types';
import { soundEngine } from '../utils/sound';

interface MoveHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  moves: MoveRecord[];
  player1: Player;
  player2: Player;
}

export const MoveHistoryDrawer: React.FC<MoveHistoryDrawerProps> = ({
  isOpen,
  onClose,
  moves,
  player1,
  player2,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl p-5 shadow-2xl flex flex-col gap-3 text-slate-100 max-h-[80vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-purple-400" />
            <h2 className="text-base font-black tracking-wide text-white">Move Log History</h2>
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

        {/* Moves list */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {moves.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 font-medium">
              No moves placed yet. Tap any cell on the board to start!
            </div>
          ) : (
            moves.map(m => {
              const isP1 = m.player === 'p1';
              const pName = isP1 ? player1.name : player2.name;

              return (
                <div
                  key={m.step}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-slate-800 text-[10px] font-bold text-slate-400 flex items-center justify-center">
                      #{m.step}
                    </span>
                    <span className={`font-bold ${isP1 ? 'text-cyan-400' : 'text-fuchsia-400'}`}>
                      {pName}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-300 font-medium">
                      Row {m.r + 1}, Col {m.c + 1}
                    </span>

                    <span
                      className={`w-6 h-6 rounded-md font-mono font-black text-sm flex items-center justify-center ${
                        m.letter === 'S' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-fuchsia-500/20 text-fuchsia-300'
                      }`}
                    >
                      {m.letter}
                    </span>

                    {m.sosFormedCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5" /> +{m.sosFormedCount} SOS
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );
};
