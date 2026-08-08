import React from 'react';
import { Volume2, VolumeX, HelpCircle, Palette, Grid, UserCheck, Smartphone, RotateCcw } from 'lucide-react';
import { GameSettings, ThemeConfig } from '../types';
import { soundEngine } from '../utils/sound';

interface HeaderBarProps {
  settings: GameSettings;
  theme: ThemeConfig;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onOpenRules: () => void;
  onOpenThemeModal: () => void;
  onResetGame: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  settings,
  theme,
  onUpdateSettings,
  onOpenRules,
  onOpenThemeModal,
  onResetGame,
}) => {
  const toggleSound = () => {
    const next = !settings.soundEnabled;
    soundEngine.setEnabled(next);
    onUpdateSettings({ soundEnabled: next });
    if (next) soundEngine.playClick();
  };

  const toggleFrame = () => {
    soundEngine.playClick();
    onUpdateSettings({ mobileFrameView: !settings.mobileFrameView });
  };

  return (
    <header className="w-full flex flex-col items-center gap-2 pt-2 pb-1 px-3 z-20">
      {/* Top Utility Bar */}
      <div className="w-full flex items-center justify-between text-xs">
        {/* Left: Mode & Grid badges */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              soundEngine.playClick();
              const modes: GameSettings['gameMode'][] = ['pvp', 'ai', 'ai_vs_ai'];
              const nextIndex = (modes.indexOf(settings.gameMode) + 1) % modes.length;
              onUpdateSettings({ gameMode: modes[nextIndex] });
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/60 border border-slate-700/50 hover:border-cyan-400/50 text-slate-200 transition-all cursor-pointer active:scale-95 shadow-sm"
            title="Click to toggle Game Mode"
          >
            <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-semibold capitalize">
              {settings.gameMode === 'pvp' ? '2 Players' : settings.gameMode === 'ai' ? `VS AI (${settings.aiDifficulty})` : 'AI vs AI'}
            </span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              const sizes = [3, 5, 7, 9];
              const nextIdx = (sizes.indexOf(settings.gridSize) + 1) % sizes.length;
              onUpdateSettings({ gridSize: sizes[nextIdx] });
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/60 border border-slate-700/50 hover:border-purple-400/50 text-slate-200 transition-all cursor-pointer active:scale-95 shadow-sm"
            title="Click to toggle Grid Size"
          >
            <Grid className="w-3.5 h-3.5 text-purple-400" />
            <span className="font-semibold">{settings.gridSize}x{settings.gridSize} Grid</span>
          </button>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleFrame}
            className={`p-1.5 rounded-full border transition-all cursor-pointer active:scale-90 ${
              settings.mobileFrameView
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                : 'bg-slate-900/60 border-slate-700/60 text-slate-300 hover:text-white'
            }`}
            title="Toggle 9:16 Mobile Device Frame"
          >
            <Smartphone className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenThemeModal}
            className="p-1.5 rounded-full bg-slate-900/60 border border-slate-700/60 hover:border-amber-400/50 text-slate-300 hover:text-amber-300 transition-all cursor-pointer active:scale-90"
            title="Change Visual Theme"
          >
            <Palette className="w-4 h-4" />
          </button>

          <button
            onClick={toggleSound}
            className="p-1.5 rounded-full bg-slate-900/60 border border-slate-700/60 hover:border-cyan-400/50 text-slate-300 hover:text-cyan-300 transition-all cursor-pointer active:scale-90"
            title={settings.soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          <button
            onClick={onOpenRules}
            className="p-1.5 rounded-full bg-slate-900/60 border border-slate-700/60 hover:border-pink-400/50 text-slate-300 hover:text-pink-300 transition-all cursor-pointer active:scale-90"
            title="How to Play / SOS Rules"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              onResetGame();
            }}
            className="p-1.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500/30 transition-all cursor-pointer active:scale-90"
            title="New Game / Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main SOS Title Header */}
      <div className="relative flex items-center justify-center my-1 select-none">
        {/* Glow backdrop */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/30 via-fuchsia-500/30 to-amber-500/30 blur-xl rounded-full opacity-70 pointer-events-none" />

        <div className="relative flex items-center gap-1.5">
          <span className="text-3xl sm:text-4xl font-black tracking-widest bg-gradient-to-b from-cyan-300 via-cyan-400 to-blue-600 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(6,182,212,0.6)] font-mono">
            S
          </span>
          <span className="text-3xl sm:text-4xl font-black tracking-widest bg-gradient-to-b from-fuchsia-300 via-pink-400 to-rose-600 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(236,72,153,0.6)] font-mono">
            O
          </span>
          <span className="text-3xl sm:text-4xl font-black tracking-widest bg-gradient-to-b from-cyan-300 via-cyan-400 to-blue-600 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(6,182,212,0.6)] font-mono">
            S
          </span>
          <span className="text-xs uppercase font-bold tracking-widest px-2 py-0.5 rounded-md bg-gradient-to-r from-cyan-500/20 to-fuchsia-500/20 border border-cyan-500/30 text-cyan-200 ml-1">
            MOBILE
          </span>
        </div>
      </div>
    </header>
  );
};
