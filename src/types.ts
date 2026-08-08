export type Letter = 'S' | 'O' | null;

export type PlayerId = 'p1' | 'p2';

export type GameMode = 'pvp' | 'ai' | 'ai_vs_ai';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export type ThemeId = 'cyber' | 'royal' | 'arcade' | 'cosmic';

export interface Player {
  id: PlayerId;
  name: string;
  score: number;
  color: string; // TailWind color or hex
  glowColor: string;
  avatar: string; // Icon name or SVG avatar identifier
  isAI: boolean;
}

export interface Cell {
  r: number;
  c: number;
  letter: Letter;
  placedBy: PlayerId | null;
  animating?: boolean;
}

export interface SOSLine {
  id: string;
  start: { r: number; c: number };
  mid: { r: number; c: number };
  end: { r: number; c: number };
  player: PlayerId;
  direction: 'h' | 'v' | 'd1' | 'd2'; // horizontal, vertical, diagonal-down, diagonal-up
  createdAt: number;
}

export interface MoveRecord {
  step: number;
  r: number;
  c: number;
  letter: 'S' | 'O';
  player: PlayerId;
  sosFormedCount: number;
  timestamp: string;
}

export interface GameSettings {
  gridSize: number; // 3, 5, 7, 9
  gameMode: GameMode;
  aiDifficulty: AIDifficulty;
  theme: ThemeId;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  showHints: boolean;
  turnTimerEnabled: boolean;
  turnTimerSeconds: number;
  mobileFrameView: boolean;
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  bgGradient: string;
  cardBg: string;
  boardBg: string;
  cellBg: string;
  cellHoverBg: string;
  cellBorder: string;
  cellShadow: string;
  p1Color: string;
  p1Glow: string;
  p1Badge: string;
  p2Color: string;
  p2Glow: string;
  p2Badge: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
}
