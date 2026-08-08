import React from 'react';
import { Cell, SOSLine, ThemeConfig, PlayerId } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { soundEngine } from '../utils/sound';

interface GameBoardProps {
  grid: Cell[][];
  sosLines: SOSLine[];
  onCellClick: (r: number, c: number) => void;
  selectedLetter: 'S' | 'O';
  theme: ThemeConfig;
  hintCell: { r: number; c: number; letter: 'S' | 'O' } | null;
  disabled: boolean;
  p1ColorGlow: string;
  p2ColorGlow: string;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  grid,
  sosLines,
  onCellClick,
  selectedLetter,
  theme,
  hintCell,
  disabled,
  p1ColorGlow,
  p2ColorGlow,
}) => {
  const size = grid.length;

  // Determine dynamic font sizes and cell dimensions according to grid size
  const getFontSize = () => {
    switch (size) {
      case 3:
        return 'text-4xl sm:text-5xl';
      case 5:
        return 'text-2xl sm:text-3xl';
      case 7:
        return 'text-xl sm:text-2xl';
      case 9:
        return 'text-base sm:text-xl';
      default:
        return 'text-2xl';
    }
  };

  const getCellPadding = () => {
    switch (size) {
      case 3:
        return 'rounded-2xl p-2';
      case 5:
        return 'rounded-xl p-1.5';
      case 7:
        return 'rounded-lg p-1';
      case 9:
        return 'rounded-md p-0.5';
      default:
        return 'rounded-xl p-1.5';
    }
  };

  return (
    <div className="relative w-full max-w-[420px] aspect-square mx-auto p-3 flex items-center justify-center select-none">
      {/* Outer 3D Gaming Chassis */}
      <div
        className={`relative w-full h-full p-2.5 sm:p-3 rounded-3xl transition-all ${theme.boardBg}`}
      >
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 rounded-3xl opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        {/* Square CSS Grid container */}
        <div
          className="relative w-full h-full grid gap-1.5 sm:gap-2"
          style={{
            gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
          }}
        >
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const isHint = hintCell?.r === r && hintCell?.c === c;
              const isEmpty = cell.letter === null;

              return (
                <button
                  key={`${r}-${c}`}
                  disabled={disabled || !isEmpty}
                  onClick={() => {
                    if (isEmpty && !disabled) {
                      onCellClick(r, c);
                    }
                  }}
                  className={`relative w-full h-full flex items-center justify-center font-mono font-black transition-all cursor-pointer ${getCellPadding()} ${
                    isEmpty
                      ? `${theme.cellBg} ${theme.cellHoverBg} hover:scale-[1.02] active:scale-95 active:translate-y-0.5`
                      : 'bg-slate-900/90 border-2 border-slate-700/80 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] cursor-default'
                  } ${
                    isHint
                      ? 'ring-4 ring-amber-400 ring-offset-2 ring-offset-slate-950 animate-bounce'
                      : ''
                  }`}
                >
                  {/* Subtle 3D Top Inner Bevel Reflection for Empty Tiles */}
                  {isEmpty && (
                    <div className="absolute top-1 left-1.5 right-1.5 h-[3px] bg-white/20 rounded-full pointer-events-none" />
                  )}

                  {/* Render 'S' or 'O' Letter with Animation */}
                  <AnimatePresence mode="wait">
                    {cell.letter && (
                      <motion.span
                        key={`letter-${cell.letter}-${r}-${c}`}
                        initial={{ scale: 0, rotate: -30, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 400,
                          damping: 20,
                        }}
                        className={`font-black ${getFontSize()} ${
                          cell.letter === 'S'
                            ? 'bg-gradient-to-b from-cyan-300 via-cyan-400 to-blue-600 bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(6,182,212,0.8)]'
                            : 'bg-gradient-to-b from-fuchsia-300 via-pink-400 to-rose-600 bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(217,70,239,0.8)]'
                        }`}
                      >
                        {cell.letter}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Empty cell hover preview on non-touch hover */}
                  {isEmpty && !disabled && (
                    <span className={`opacity-0 hover:opacity-30 ${getFontSize()} font-mono text-slate-300 font-bold pointer-events-none`}>
                      {selectedLetter}
                    </span>
                  )}
                </button>
              );
            })
          )}

          {/* SVG Overlay layer for SOS Laser Connecting Lines */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-20"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <defs>
              {/* Cyan Glow Filter for Player 1 */}
              <filter id="glow-p1" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Fuchsia Glow Filter for Player 2 */}
              <filter id="glow-p2" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {sosLines.map(line => {
              const x1 = ((line.start.c + 0.5) / size) * 100;
              const y1 = ((line.start.r + 0.5) / size) * 100;
              const x2 = ((line.end.c + 0.5) / size) * 100;
              const y2 = ((line.end.r + 0.5) / size) * 100;

              const isP1 = line.player === 'p1';
              const strokeColor = isP1 ? p1ColorGlow : p2ColorGlow;
              const filterId = isP1 ? 'url(#glow-p1)' : 'url(#glow-p2)';

              return (
                <g key={line.id}>
                  {/* Background thick blur line for neon aura */}
                  <line
                    x1={`${x1}%`}
                    y1={`${y1}%`}
                    x2={`${x2}%`}
                    y2={`${y2}%`}
                    stroke={strokeColor}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    opacity="0.6"
                    filter={filterId}
                  />

                  {/* Foreground sharp laser line with draw-in animation */}
                  <motion.line
                    x1={`${x1}%`}
                    y1={`${y1}%`}
                    x2={`${x2}%`}
                    y2={`${y2}%`}
                    stroke="#ffffff"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                  />

                  {/* Glowing end node dots */}
                  <circle cx={`${x1}%`} cy={`${y1}%`} r="1.5" fill={strokeColor} />
                  <circle cx={`${x2}%`} cy={`${y2}%`} r="1.5" fill={strokeColor} />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
