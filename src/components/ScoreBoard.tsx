import React from 'react';
import { Player, PlayerId, ThemeConfig } from '../types';
import { Bot, User, Zap, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { soundEngine } from '../utils/sound';

interface ScoreBoardProps {
  player1: Player;
  player2: Player;
  activePlayer: PlayerId;
  selectedLetter: 'S' | 'O';
  onSelectLetter: (letter: 'S' | 'O') => void;
  theme: ThemeConfig;
  turnMessage?: string;
  isGameOver: boolean;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  player1,
  player2,
  activePlayer,
  selectedLetter,
  onSelectLetter,
  theme,
  turnMessage,
  isGameOver,
}) => {
  const isP1Turn = activePlayer === 'p1';

  return (
    <div className="w-full px-3 py-1 flex flex-col gap-2 z-10">
      {/* Player Score Cards Row */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        {/* Player 1 Card */}
        <motion.div
          animate={{
            scale: isP1Turn && !isGameOver ? 1.03 : 1,
            opacity: isP1Turn || isGameOver ? 1 : 0.85,
          }}
          className={`relative p-2.5 rounded-2xl flex items-center justify-between transition-all ${theme.cardBg} ${
            isP1Turn && !isGameOver
              ? 'border-2 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
              : 'border border-slate-700/50'
          }`}
        >
          {isP1Turn && !isGameOver && (
            <div className="absolute -top-2 left-3 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.6)] animate-pulse flex items-center gap-1">
              <Zap className="w-3 h-3 fill-current" /> TURN
            </div>
          )}

          <div className="flex items-center gap-2">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br ${theme.p1Color} text-white shadow-md font-bold text-sm`}>
              <User className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold truncate text-slate-200">{player1.name}</span>
              <span className="text-[10px] text-cyan-400/80 font-medium flex items-center gap-0.5">
                <Sparkles className="w-2.5 h-2.5" /> PLAYER 1
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end">
            <motion.span
              key={player1.score}
              initial={{ scale: 1.4, color: '#22d3ee' }}
              animate={{ scale: 1, color: '#f8fafc' }}
              className="text-2xl font-black font-mono tracking-tight"
            >
              {player1.score}
            </motion.span>
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">pts</span>
          </div>
        </motion.div>

        {/* VS / Turn Badge */}
        <div className="flex flex-col items-center justify-center px-1">
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-slate-950/80 border border-slate-700/80 flex items-center justify-center text-[10px] font-black tracking-wider text-slate-300 shadow-inner">
              VS
            </div>
          </div>
        </div>

        {/* Player 2 / AI Card */}
        <motion.div
          animate={{
            scale: !isP1Turn && !isGameOver ? 1.03 : 1,
            opacity: !isP1Turn || isGameOver ? 1 : 0.85,
          }}
          className={`relative p-2.5 rounded-2xl flex items-center justify-between transition-all ${theme.cardBg} ${
            !isP1Turn && !isGameOver
              ? 'border-2 border-fuchsia-400 shadow-[0_0_20px_rgba(217,70,239,0.4)]'
              : 'border border-slate-700/50'
          }`}
        >
          {!isP1Turn && !isGameOver && (
            <div className="absolute -top-2 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-fuchsia-500 text-slate-950 shadow-[0_0_10px_rgba(217,70,239,0.6)] animate-pulse flex items-center gap-1">
              <Zap className="w-3 h-3 fill-current" /> TURN
            </div>
          )}

          <div className="flex flex-col items-start">
            <motion.span
              key={player2.score}
              initial={{ scale: 1.4, color: '#e879f9' }}
              animate={{ scale: 1, color: '#f8fafc' }}
              className="text-2xl font-black font-mono tracking-tight"
            >
              {player2.score}
            </motion.span>
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">pts</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex flex-col items-end min-w-0">
              <span className="text-xs font-bold truncate text-slate-200">{player2.name}</span>
              <span className="text-[10px] text-fuchsia-400/80 font-medium flex items-center gap-0.5">
                {player2.isAI ? <Bot className="w-2.5 h-2.5" /> : <User className="w-2.5 h-2.5" />}
                {player2.isAI ? 'AI BOT' : 'PLAYER 2'}
              </span>
            </div>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br ${theme.p2Color} text-white shadow-md font-bold text-sm`}>
              {player2.isAI ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Dynamic Turn Indicator & Active Letter Picker */}
      {!isGameOver && (
        <div className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80 shadow-inner">
          {/* Active Player Message */}
          <div className="flex items-center gap-2">
            <div
              className={`w-2.5 h-2.5 rounded-full animate-ping ${
                isP1Turn ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]' : 'bg-fuchsia-400 shadow-[0_0_8px_#e879f9]'
              }`}
            />
            <span className="text-xs font-semibold text-slate-200">
              {turnMessage || (isP1Turn ? `${player1.name}'s Turn` : `${player2.name}'s Turn`)}
            </span>
          </div>

          {/* Letter Choice Selector ('S' or 'O') */}
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 px-1 uppercase tracking-wider">Place:</span>
            <button
              onClick={() => {
                soundEngine.playClick();
                onSelectLetter('S');
              }}
              className={`w-7 h-7 rounded-md font-black text-sm font-mono transition-all cursor-pointer ${
                selectedLetter === 'S'
                  ? 'bg-gradient-to-b from-cyan-400 to-blue-600 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.6)] scale-105'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              S
            </button>
            <button
              onClick={() => {
                soundEngine.playClick();
                onSelectLetter('O');
              }}
              className={`w-7 h-7 rounded-md font-black text-sm font-mono transition-all cursor-pointer ${
                selectedLetter === 'O'
                  ? 'bg-gradient-to-b from-fuchsia-400 to-pink-600 text-slate-950 shadow-[0_0_10px_rgba(217,70,239,0.6)] scale-105'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              O
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
