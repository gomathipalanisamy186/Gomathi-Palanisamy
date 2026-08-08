import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Cell,
  SOSLine,
  Player,
  PlayerId,
  GameSettings,
  MoveRecord,
  ThemeId,
} from './types';
import {
  createEmptyBoard,
  checkSOSFormed,
  isBoardFull,
  getAIMove,
  getHint,
  THEMES,
} from './utils/sosLogic';
import { soundEngine } from './utils/sound';
import { MobileFrame } from './components/MobileFrame';
import { HeaderBar } from './components/HeaderBar';
import { ScoreBoard } from './components/ScoreBoard';
import { GameBoard } from './components/GameBoard';
import { ControlsBar } from './components/ControlsBar';
import { GameRulesModal } from './components/GameRulesModal';
import { VictoryModal } from './components/VictoryModal';
import { MoveHistoryDrawer } from './components/MoveHistoryDrawer';
import { ThemeSelectorModal } from './components/ThemeSelectorModal';

export default function App() {
  // Settings State
  const [settings, setSettings] = useState<GameSettings>({
    gridSize: 5,
    gameMode: 'ai',
    aiDifficulty: 'medium',
    theme: 'cyber',
    soundEnabled: true,
    vibrationEnabled: true,
    showHints: true,
    turnTimerEnabled: false,
    turnTimerSeconds: 15,
    mobileFrameView: true,
  });

  // Players State
  const [player1, setPlayer1] = useState<Player>({
    id: 'p1',
    name: 'Player 1',
    score: 0,
    color: 'cyan',
    glowColor: '#06b6d4',
    avatar: 'user',
    isAI: false,
  });

  const [player2, setPlayer2] = useState<Player>({
    id: 'p2',
    name: 'Cyber Bot',
    score: 0,
    color: 'fuchsia',
    glowColor: '#d946ef',
    avatar: 'bot',
    isAI: true,
  });

  // Board & Game Engine State
  const [grid, setGrid] = useState<Cell[][]>(() => createEmptyBoard(5));
  const [sosLines, setSosLines] = useState<SOSLine[]>([]);
  const [activePlayer, setActivePlayer] = useState<PlayerId>('p1');
  const [selectedLetter, setSelectedLetter] = useState<'S' | 'O'>('S');
  const [moves, setMoves] = useState<MoveRecord[]>([]);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [turnMessage, setTurnMessage] = useState<string>('');

  // Undo History Stack Snapshot
  const [historyStack, setHistoryStack] = useState<
    {
      grid: Cell[][];
      sosLines: SOSLine[];
      player1: Player;
      player2: Player;
      activePlayer: PlayerId;
      moves: MoveRecord[];
    }[]
  >([]);

  // Modals & UI States
  const [showRules, setShowRules] = useState<boolean>(false);
  const [showVictory, setShowVictory] = useState<boolean>(false);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [showThemeModal, setShowThemeModal] = useState<boolean>(false);
  const [hintCell, setHintCell] = useState<{ r: number; c: number; letter: 'S' | 'O' } | null>(null);
  const [aiThinking, setAiThinking] = useState<boolean>(false);

  const aiTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync player 2 name / AI status when game mode changes
  useEffect(() => {
    if (settings.gameMode === 'pvp') {
      setPlayer2(prev => ({ ...prev, name: 'Player 2', isAI: false }));
      setPlayer1(prev => ({ ...prev, isAI: false }));
    } else if (settings.gameMode === 'ai') {
      setPlayer2(prev => ({
        ...prev,
        name: `Cyber AI (${settings.aiDifficulty.toUpperCase()})`,
        isAI: true,
      }));
      setPlayer1(prev => ({ ...prev, isAI: false }));
    } else if (settings.gameMode === 'ai_vs_ai') {
      setPlayer1(prev => ({ ...prev, name: 'Alpha Bot 1', isAI: true }));
      setPlayer2(prev => ({ ...prev, name: 'Beta Bot 2', isAI: true }));
    }
  }, [settings.gameMode, settings.aiDifficulty]);

  // Reset Game function
  const resetGame = useCallback(
    (newGridSize = settings.gridSize) => {
      setGrid(createEmptyBoard(newGridSize));
      setSosLines([]);
      setActivePlayer('p1');
      setPlayer1(prev => ({ ...prev, score: 0 }));
      setPlayer2(prev => ({ ...prev, score: 0 }));
      setMoves([]);
      setHistoryStack([]);
      setIsGameOver(false);
      setShowVictory(false);
      setHintCell(null);
      setTurnMessage('');
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
      setAiThinking(false);
    },
    [settings.gridSize]
  );

  // Re-initialize board when grid size changes
  const handleUpdateSettings = (newSettings: Partial<GameSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      if (newSettings.gridSize && newSettings.gridSize !== prev.gridSize) {
        resetGame(newSettings.gridSize);
      }
      return updated;
    });
  };

  // Cell placement logic
  const handleCellClick = useCallback(
    (r: number, c: number, overrideLetter?: 'S' | 'O') => {
      if (isGameOver || grid[r][c].letter !== null) return;

      const letterToPlace = overrideLetter || selectedLetter;

      // Save current state snapshot to undo stack
      setHistoryStack(prev => [
        ...prev,
        {
          grid: grid.map(row => row.map(cell => ({ ...cell }))),
          sosLines: [...sosLines],
          player1: { ...player1 },
          player2: { ...player2 },
          activePlayer,
          moves: [...moves],
        },
      ]);

      // Play placement sound
      if (letterToPlace === 'S') soundEngine.playPlaceS();
      else soundEngine.playPlaceO();

      // Create new board state
      const newGrid = grid.map((row, rowIndex) =>
        row.map((cell, colIndex) => {
          if (rowIndex === r && colIndex === c) {
            return {
              ...cell,
              letter: letterToPlace,
              placedBy: activePlayer,
            };
          }
          return cell;
        })
      );

      // Check for completed SOS formations
      const formedLines = checkSOSFormed(
        newGrid,
        r,
        c,
        letterToPlace,
        activePlayer,
        sosLines
      );

      const scoreYield = formedLines.length;

      // Record move log
      const newMoveRecord: MoveRecord = {
        step: moves.length + 1,
        r,
        c,
        letter: letterToPlace,
        player: activePlayer,
        sosFormedCount: scoreYield,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      };

      setMoves(prev => [...prev, newMoveRecord]);
      setGrid(newGrid);

      if (scoreYield > 0) {
        // Player completed SOS! Update score, add lines, and grant EXTRA TURN!
        soundEngine.playSOSScore();
        const updatedLines = [...sosLines, ...formedLines];
        setSosLines(updatedLines);

        if (activePlayer === 'p1') {
          setPlayer1(prev => ({ ...prev, score: prev.score + scoreYield }));
        } else {
          setPlayer2(prev => ({ ...prev, score: prev.score + scoreYield }));
        }

        const pName = activePlayer === 'p1' ? player1.name : player2.name;
        setTurnMessage(`🎉 ${pName} formed ${scoreYield} SOS! Extra Turn!`);
      } else {
        // No SOS formed, switch active turn
        const nextPlayer = activePlayer === 'p1' ? 'p2' : 'p1';
        setActivePlayer(nextPlayer);
        setTurnMessage('');
      }

      // Clear hint highlight on placement
      setHintCell(null);

      // Check if board is full -> Trigger Victory
      if (isBoardFull(newGrid)) {
        setIsGameOver(true);
        setShowVictory(true);
      }
    },
    [grid, isGameOver, selectedLetter, activePlayer, sosLines, player1, player2, moves]
  );

  // AI Turn Controller
  useEffect(() => {
    if (isGameOver) return;

    const isCurrentAI =
      (activePlayer === 'p1' && player1.isAI) ||
      (activePlayer === 'p2' && player2.isAI);

    if (isCurrentAI && !aiThinking) {
      setAiThinking(true);
      const thinkingDelay = settings.gameMode === 'ai_vs_ai' ? 300 : 600;

      aiTimerRef.current = setTimeout(() => {
        const aiMove = getAIMove(
          grid,
          settings.aiDifficulty,
          sosLines,
          activePlayer
        );
        handleCellClick(aiMove.r, aiMove.c, aiMove.letter);
        setAiThinking(false);
      }, thinkingDelay);
    }

    return () => {
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
    };
  }, [
    activePlayer,
    grid,
    isGameOver,
    player1.isAI,
    player2.isAI,
    sosLines,
    settings.aiDifficulty,
    settings.gameMode,
    handleCellClick,
    aiThinking,
  ]);

  // Undo function
  const handleUndoMove = () => {
    if (historyStack.length === 0) return;

    // In VS AI mode, undo 2 steps to return to player's turn if AI just went
    const stepsToUndo = settings.gameMode === 'ai' && historyStack.length >= 2 ? 2 : 1;
    const targetSnapshot = historyStack[historyStack.length - stepsToUndo];

    if (targetSnapshot) {
      setGrid(targetSnapshot.grid);
      setSosLines(targetSnapshot.sosLines);
      setPlayer1(targetSnapshot.player1);
      setPlayer2(targetSnapshot.player2);
      setActivePlayer(targetSnapshot.activePlayer);
      setMoves(targetSnapshot.moves);
      setHistoryStack(prev => prev.slice(0, prev.length - stepsToUndo));
      setIsGameOver(false);
      setShowVictory(false);
      setHintCell(null);
    }
  };

  // Hint function
  const handleGetHint = () => {
    const hint = getHint(grid, sosLines, activePlayer);
    if (hint) {
      setHintCell({ r: hint.r, c: hint.c, letter: hint.letter });
      setTurnMessage(hint.explanation);
      // Auto clear hint highlight after 4 seconds
      setTimeout(() => setHintCell(null), 4000);
    }
  };

  const currentThemeConfig = THEMES[settings.theme];

  return (
    <MobileFrame active={settings.mobileFrameView} theme={currentThemeConfig}>
      {/* Top Header */}
      <HeaderBar
        settings={settings}
        theme={currentThemeConfig}
        onUpdateSettings={handleUpdateSettings}
        onOpenRules={() => setShowRules(true)}
        onOpenThemeModal={() => setShowThemeModal(true)}
        onResetGame={() => resetGame()}
      />

      {/* Player Scores & Turn Indicator */}
      <ScoreBoard
        player1={player1}
        player2={player2}
        activePlayer={activePlayer}
        selectedLetter={selectedLetter}
        onSelectLetter={setSelectedLetter}
        theme={currentThemeConfig}
        turnMessage={turnMessage}
        isGameOver={isGameOver}
      />

      {/* Main SOS Interactive Grid Board */}
      <GameBoard
        grid={grid}
        sosLines={sosLines}
        onCellClick={(r, c) => handleCellClick(r, c)}
        selectedLetter={selectedLetter}
        theme={currentThemeConfig}
        hintCell={hintCell}
        disabled={isGameOver || aiThinking}
        p1ColorGlow={currentThemeConfig.p1Glow}
        p2ColorGlow={currentThemeConfig.p2Glow}
      />

      {/* Bottom Controls Bar */}
      <ControlsBar
        selectedLetter={selectedLetter}
        onSelectLetter={setSelectedLetter}
        onGetHint={handleGetHint}
        onUndoMove={handleUndoMove}
        onToggleHistory={() => setShowHistory(true)}
        theme={currentThemeConfig}
        canUndo={historyStack.length > 0}
        disabled={isGameOver || aiThinking}
      />

      {/* Modals & Drawers */}
      <GameRulesModal
        isOpen={showRules}
        onClose={() => setShowRules(false)}
      />

      <VictoryModal
        isOpen={showVictory}
        player1={player1}
        player2={player2}
        totalLinesCount={sosLines.length}
        onRematch={() => resetGame()}
        onCloseToViewBoard={() => setShowVictory(false)}
      />

      <MoveHistoryDrawer
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        moves={moves}
        player1={player1}
        player2={player2}
      />

      <ThemeSelectorModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        currentTheme={settings.theme}
        onSelectTheme={t => setSettings(prev => ({ ...prev, theme: t }))}
      />
    </MobileFrame>
  );
}
