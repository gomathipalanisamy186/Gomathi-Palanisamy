import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, RefreshCw, Eye, Sparkles, Award } from 'lucide-react';
import { motion } from 'motion/react';
import { Player } from '../types';
import { soundEngine } from '../utils/sound';

interface VictoryModalProps {
  isOpen: boolean;
  player1: Player;
  player2: Player;
  totalLinesCount: number;
  onRematch: () => void;
  onCloseToViewBoard: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  player1,
  player2,
  totalLinesCount,
  onRematch,
  onCloseToViewBoard,
}) => {
  useEffect(() => {
    if (isOpen) {
      if (player1.score > player2.score) {
        soundEngine.playVictory();
      } else if (player2.score > player1.score) {
        if (player2.isAI) {
          soundEngine.playGameOver();
        } else {
          soundEngine.playVictory();
        }
      } else {
        soundEngine.playGameOver();
      }

      // Trigger Confetti fireworks!
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#06b6d4', '#d946ef', '#f59e0b', '#10b981'],
        });
      } catch (e) {
        // Fallback
      }
    }
  }, [isOpen, player1.score, player2.score]);

  if (!isOpen) return null;

  const isDraw = player1.score === player2.score;
  const winner = player1.score > player2.score ? player1 : player2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-sm bg-slate-900 border-2 border-cyan-500/50 rounded-3xl p-6 shadow-[0_0_50px_rgba(6,182,212,0.3)] flex flex-col items-center gap-4 text-slate-100 text-center"
      >
        {/* Crown / Trophy Banner */}
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-amber-500 rounded-full blur-xl opacity-60 animate-pulse" />
          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 flex items-center justify-center text-slate-950 shadow-xl">
            <Trophy className="w-10 h-10 drop-shadow-md" />
          </div>
        </div>

        {/* Title */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> GAME COMPLETED
          </span>
          <h2 className="text-2xl font-black tracking-tight text-white">
            {isDraw ? "It's a Tie Game!" : `${winner.name} Wins!`}
          </h2>
        </div>

        {/* Final Score Card Breakdown */}
        <div className="w-full p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-around">
          <div className="flex flex-col items-center">
            <span className="text-xs font-semibold text-cyan-300">{player1.name}</span>
            <span className="text-3xl font-black font-mono text-white">{player1.score}</span>
            <span className="text-[10px] text-slate-400 uppercase font-bold">SOS Lines</span>
          </div>

          <div className="h-8 w-px bg-slate-800" />

          <div className="flex flex-col items-center">
            <span className="text-xs font-semibold text-fuchsia-300">{player2.name}</span>
            <span className="text-3xl font-black font-mono text-white">{player2.score}</span>
            <span className="text-[10px] text-slate-400 uppercase font-bold">SOS Lines</span>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-800/40 px-3 py-1.5 rounded-full border border-slate-800">
          <Award className="w-4 h-4 text-amber-400" />
          <span>Total S-O-S Formed: <strong className="text-slate-100">{totalLinesCount}</strong></span>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-2 pt-2">
          <button
            onClick={() => {
              soundEngine.playClick();
              onRematch();
            }}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 text-white font-black text-sm tracking-wide shadow-[0_0_20px_rgba(6,182,212,0.5)] hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> PLAY AGAIN
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              onCloseToViewBoard();
            }}
            className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Eye className="w-4 h-4" /> View Final Board
          </button>
        </div>
      </motion.div>
    </div>
  );
};
