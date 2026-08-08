import { Cell, SOSLine, PlayerId, AIDifficulty, ThemeConfig, ThemeId } from '../types';

export function createEmptyBoard(size: number): Cell[][] {
  const grid: Cell[][] = [];
  for (let r = 0; r < size; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < size; c++) {
      row.push({
        r,
        c,
        letter: null,
        placedBy: null,
      });
    }
    grid.push(row);
  }
  return grid;
}

export function isBoardFull(board: Cell[][]): boolean {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      if (board[r][c].letter === null) return false;
    }
  }
  return true;
}

export function getEmptyCells(board: Cell[][]): { r: number; c: number }[] {
  const empty: { r: number; c: number }[] = [];
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      if (board[r][c].letter === null) {
        empty.push({ r, c });
      }
    }
  }
  return empty;
}

/**
 * Checks for new SOS formations created by placing `letter` at (r, c).
 */
export function checkSOSFormed(
  board: Cell[][],
  r: number,
  c: number,
  placedLetter: 'S' | 'O',
  player: PlayerId,
  existingLines: SOSLine[]
): SOSLine[] {
  const size = board.length;
  const newLines: SOSLine[] = [];

  // Helper to test if cell (row, col) has expected letter
  const getLetter = (row: number, col: number): 'S' | 'O' | null => {
    if (row < 0 || row >= size || col < 0 || col >= size) return null;
    if (row === r && col === c) return placedLetter;
    return board[row][col].letter;
  };

  const lineExists = (start: { r: number; c: number }, end: { r: number; c: number }) => {
    return existingLines.some(
      l =>
        (l.start.r === start.r && l.start.c === start.c && l.end.r === end.r && l.end.c === end.c) ||
        (l.start.r === end.r && l.start.c === end.c && l.end.r === start.r && l.end.c === start.c)
    );
  };

  const addLine = (
    start: { r: number; c: number },
    mid: { r: number; c: number },
    end: { r: number; c: number },
    direction: 'h' | 'v' | 'd1' | 'd2'
  ) => {
    if (!lineExists(start, end)) {
      newLines.push({
        id: `line-${start.r}-${start.c}_${end.r}-${end.c}_${Date.now()}_${Math.random()}`,
        start,
        mid,
        end,
        player,
        direction,
        createdAt: Date.now(),
      });
    }
  };

  if (placedLetter === 'S') {
    // Check all 8 directions where this 'S' could be the START or END of SOS

    // 1. Horizontal Right: S(r,c) - O(r,c+1) - S(r,c+2)
    if (getLetter(r, c + 1) === 'O' && getLetter(r, c + 2) === 'S') {
      addLine({ r, c }, { r, c: c + 1 }, { r, c: c + 2 }, 'h');
    }
    // 2. Horizontal Left: S(r,c-2) - O(r,c-1) - S(r,c)
    if (getLetter(r, c - 1) === 'O' && getLetter(r, c - 2) === 'S') {
      addLine({ r, c: c - 2 }, { r, c: c - 1 }, { r, c }, 'h');
    }

    // 3. Vertical Down: S(r,c) - O(r+1,c) - S(r+2,c)
    if (getLetter(r + 1, c) === 'O' && getLetter(r + 2, c) === 'S') {
      addLine({ r, c }, { r: r + 1, c }, { r: r + 2, c }, 'v');
    }
    // 4. Vertical Up: S(r-2,c) - O(r-1,c) - S(r,c)
    if (getLetter(r - 1, c) === 'O' && getLetter(r - 2, c) === 'S') {
      addLine({ r: r - 2, c }, { r: r - 1, c }, { r, c }, 'v');
    }

    // 5. Diagonal Down-Right (d1): S(r,c) - O(r+1,c+1) - S(r+2,c+2)
    if (getLetter(r + 1, c + 1) === 'O' && getLetter(r + 2, c + 2) === 'S') {
      addLine({ r, c }, { r: r + 1, c: c + 1 }, { r: r + 2, c: c + 2 }, 'd1');
    }
    // 6. Diagonal Up-Left (d1): S(r-2,c-2) - O(r-1,c-1) - S(r,c)
    if (getLetter(r - 1, c - 1) === 'O' && getLetter(r - 2, c - 2) === 'S') {
      addLine({ r: r - 2, c: c - 2 }, { r: r - 1, c: c - 1 }, { r, c }, 'd1');
    }

    // 7. Diagonal Down-Left (d2): S(r,c) - O(r+1,c-1) - S(r+2,c-2)
    if (getLetter(r + 1, c - 1) === 'O' && getLetter(r + 2, c - 2) === 'S') {
      addLine({ r, c }, { r: r + 1, c: c - 1 }, { r: r + 2, c: c - 2 }, 'd2');
    }
    // 8. Diagonal Up-Right (d2): S(r-2,c+2) - O(r-1,c+1) - S(r,c)
    if (getLetter(r - 1, c + 1) === 'O' && getLetter(r - 2, c + 2) === 'S') {
      addLine({ r: r - 2, c: c + 2 }, { r: r - 1, c: c + 1 }, { r, c }, 'd2');
    }
  } else if (placedLetter === 'O') {
    // When placing 'O', it MUST be the MIDDLE of S-O-S

    // 1. Horizontal: S(r, c-1) - O(r, c) - S(r, c+1)
    if (getLetter(r, c - 1) === 'S' && getLetter(r, c + 1) === 'S') {
      addLine({ r, c: c - 1 }, { r, c }, { r, c: c + 1 }, 'h');
    }

    // 2. Vertical: S(r-1, c) - O(r, c) - S(r+1, c)
    if (getLetter(r - 1, c) === 'S' && getLetter(r + 1, c) === 'S') {
      addLine({ r: r - 1, c }, { r, c }, { r: r + 1, c }, 'v');
    }

    // 3. Diagonal Top-Left to Bottom-Right (d1): S(r-1, c-1) - O(r, c) - S(r+1, c+1)
    if (getLetter(r - 1, c - 1) === 'S' && getLetter(r + 1, c + 1) === 'S') {
      addLine({ r: r - 1, c: c - 1 }, { r, c }, { r: r + 1, c: c + 1 }, 'd1');
    }

    // 4. Diagonal Bottom-Left to Top-Right (d2): S(r+1, c-1) - O(r, c) - S(r-1, c+1)
    if (getLetter(r + 1, c - 1) === 'S' && getLetter(r - 1, c + 1) === 'S') {
      addLine({ r: r + 1, c: c - 1 }, { r, c }, { r: r - 1, c: c + 1 }, 'd2');
    }
  }

  return newLines;
}

/**
 * AI Move Logic for Easy, Medium, Hard
 */
export function getAIMove(
  board: Cell[][],
  difficulty: AIDifficulty,
  existingLines: SOSLine[],
  player: PlayerId
): { r: number; c: number; letter: 'S' | 'O' } {
  const emptyCells = getEmptyCells(board);
  if (emptyCells.length === 0) return { r: 0, c: 0, letter: 'S' };

  // Helper to find moves that result in SOS
  const findScoringMoves = () => {
    const scoringMoves: { r: number; c: number; letter: 'S' | 'O'; count: number }[] = [];
    for (const cell of emptyCells) {
      for (const letter of ['S', 'O'] as const) {
        const formed = checkSOSFormed(board, cell.r, cell.c, letter, player, existingLines);
        if (formed.length > 0) {
          scoringMoves.push({ r: cell.r, c: cell.c, letter, count: formed.length });
        }
      }
    }
    // Sort descending by score yield
    scoringMoves.sort((a, b) => b.count - a.count);
    return scoringMoves;
  };

  const scoringMoves = findScoringMoves();

  // EASY DIFFICULTY: 70% random, 30% take scoring move
  if (difficulty === 'easy') {
    if (scoringMoves.length > 0 && Math.random() < 0.3) {
      return scoringMoves[0];
    }
    const randCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const randLetter = Math.random() < 0.5 ? 'S' : 'O';
    return { r: randCell.r, c: randCell.c, letter: randLetter };
  }

  // MEDIUM DIFFICULTY: Take any scoring move immediately! Otherwise pick a non-disastrous move
  if (difficulty === 'medium') {
    if (scoringMoves.length > 0) {
      return scoringMoves[0];
    }

    // Filter out moves that give opponent an immediate SOS
    const safeMoves: { r: number; c: number; letter: 'S' | 'O' }[] = [];
    for (const cell of emptyCells) {
      for (const letter of ['S', 'O'] as const) {
        // Create temporary board
        const tempBoard = board.map(row => row.map(c => ({ ...c })));
        tempBoard[cell.r][cell.c].letter = letter;

        // Check if opponent gets an easy SOS on next turn
        const opponentEmpty = getEmptyCells(tempBoard);
        let givesSOS = false;
        for (const opCell of opponentEmpty) {
          for (const opLetter of ['S', 'O'] as const) {
            const opFormed = checkSOSFormed(tempBoard, opCell.r, opCell.c, opLetter, 'p1', existingLines);
            if (opFormed.length > 0) {
              givesSOS = true;
              break;
            }
          }
          if (givesSOS) break;
        }

        if (!givesSOS) {
          safeMoves.push({ r: cell.r, c: cell.c, letter });
        }
      }
    }

    if (safeMoves.length > 0) {
      return safeMoves[Math.floor(Math.random() * safeMoves.length)];
    }

    const randCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    return { r: randCell.r, c: randCell.c, letter: Math.random() < 0.5 ? 'S' : 'O' };
  }

  // HARD DIFFICULTY: Aggressive chain hunter & trap master
  if (difficulty === 'hard') {
    // 1. Highest scoring SOS move
    if (scoringMoves.length > 0) {
      return scoringMoves[0];
    }

    // 2. Evaluate safest and strategic positioning (favor middle grid cells)
    const centerR = (board.length - 1) / 2;
    const centerC = (board.length - 1) / 2;

    interface RatedMove {
      r: number;
      c: number;
      letter: 'S' | 'O';
      score: number;
    }

    const ratedMoves: RatedMove[] = [];

    for (const cell of emptyCells) {
      for (const letter of ['S', 'O'] as const) {
        let score = 0;

        // Distance penalty from center (prefer central moves)
        const distFromCenter = Math.abs(cell.r - centerR) + Math.abs(cell.c - centerC);
        score -= distFromCenter * 0.5;

        // Simulate
        const tempBoard = board.map(row => row.map(c => ({ ...c })));
        tempBoard[cell.r][cell.c].letter = letter;

        // Check if this gives opponent a scoring opportunity
        let opponentOpportunities = 0;
        const opEmpty = getEmptyCells(tempBoard);
        for (const opCell of opEmpty) {
          for (const opLetter of ['S', 'O'] as const) {
            const opLines = checkSOSFormed(tempBoard, opCell.r, opCell.c, opLetter, 'p1', existingLines);
            opponentOpportunities += opLines.length;
          }
        }

        if (opponentOpportunities > 0) {
          score -= opponentOpportunities * 10; // Penalty
        } else {
          score += 5; // Safe move bonus
        }

        ratedMoves.push({ r: cell.r, c: cell.c, letter, score });
      }
    }

    ratedMoves.sort((a, b) => b.score - a.score);
    if (ratedMoves.length > 0) {
      return ratedMoves[0];
    }
  }

  const randCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  return { r: randCell.r, c: randCell.c, letter: 'S' };
}

/**
 * Hint generator for player assistance
 */
export function getHint(
  board: Cell[][],
  existingLines: SOSLine[],
  player: PlayerId
): { r: number; c: number; letter: 'S' | 'O'; explanation: string } | null {
  const empty = getEmptyCells(board);
  if (empty.length === 0) return null;

  // 1. Check for immediate SOS score
  for (const cell of empty) {
    for (const letter of ['S', 'O'] as const) {
      const formed = checkSOSFormed(board, cell.r, cell.c, letter, player, existingLines);
      if (formed.length > 0) {
        return {
          r: cell.r,
          c: cell.c,
          letter,
          explanation: `Place '${letter}' at Row ${cell.r + 1}, Col ${cell.c + 1} to complete ${formed.length} SOS!`,
        };
      }
    }
  }

  // 2. Recommend safe center or corner move
  const bestMove = getAIMove(board, 'hard', existingLines, player);
  return {
    r: bestMove.r,
    c: bestMove.c,
    letter: bestMove.letter,
    explanation: `Strategic move: Place '${bestMove.letter}' at Row ${bestMove.r + 1}, Col ${bestMove.c + 1} to build pressure.`,
  };
}

/**
 * Theme Definitions with vibrant colors & 3D styling
 */
export const THEMES: Record<ThemeId, ThemeConfig> = {
  cyber: {
    id: 'cyber',
    name: 'Cyber Neon',
    bgGradient: 'from-slate-950 via-purple-950 to-slate-900',
    cardBg: 'bg-slate-900/80 backdrop-blur-md border border-cyan-500/30',
    boardBg: 'bg-slate-900/90 border-2 border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.25)]',
    cellBg: 'bg-slate-800/90 hover:bg-slate-700/90 text-cyan-400 border-b-4 border-slate-950 shadow-[0_4px_10px_rgba(0,0,0,0.5)]',
    cellHoverBg: 'hover:border-cyan-400/50 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]',
    cellBorder: 'border-slate-700/60',
    cellShadow: 'shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_4px_8px_rgba(0,0,0,0.4)]',
    p1Color: 'from-cyan-400 to-blue-600',
    p1Glow: '#06b6d4',
    p1Badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.4)]',
    p2Color: 'from-fuchsia-500 to-pink-600',
    p2Glow: '#d946ef',
    p2Badge: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/50 shadow-[0_0_12px_rgba(217,70,239,0.4)]',
    accent: 'text-cyan-400',
    textPrimary: 'text-slate-100',
    textSecondary: 'text-slate-400',
  },
  royal: {
    id: 'royal',
    name: 'Royal Gold',
    bgGradient: 'from-zinc-950 via-stone-900 to-amber-950',
    cardBg: 'bg-stone-900/90 border border-amber-500/30',
    boardBg: 'bg-stone-900/95 border-2 border-amber-500/50 shadow-[0_0_30px_rgba(245,158,11,0.2)]',
    cellBg: 'bg-stone-800/90 hover:bg-stone-700/90 text-amber-300 border-b-4 border-zinc-950 shadow-[0_4px_10px_rgba(0,0,0,0.5)]',
    cellHoverBg: 'hover:border-amber-400/60 hover:shadow-[0_0_15px_rgba(245,158,11,0.4)]',
    cellBorder: 'border-stone-700/60',
    cellShadow: 'shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_4px_8px_rgba(0,0,0,0.5)]',
    p1Color: 'from-amber-400 to-yellow-600',
    p1Glow: '#f59e0b',
    p1Badge: 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.4)]',
    p2Color: 'from-rose-500 to-red-700',
    p2Glow: '#f43f5e',
    p2Badge: 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-[0_0_12px_rgba(244,63,94,0.4)]',
    accent: 'text-amber-400',
    textPrimary: 'text-stone-100',
    textSecondary: 'text-stone-400',
  },
  arcade: {
    id: 'arcade',
    name: 'Arcade Retro',
    bgGradient: 'from-indigo-950 via-purple-900 to-slate-950',
    cardBg: 'bg-indigo-950/80 border border-emerald-400/30',
    boardBg: 'bg-indigo-950/95 border-2 border-emerald-400/50 shadow-[0_0_30px_rgba(52,211,153,0.25)]',
    cellBg: 'bg-indigo-900/90 hover:bg-indigo-800/90 text-emerald-300 border-b-4 border-black shadow-[0_4px_10px_rgba(0,0,0,0.6)]',
    cellHoverBg: 'hover:border-emerald-400 hover:shadow-[0_0_15px_rgba(52,211,153,0.4)]',
    cellBorder: 'border-indigo-700/60',
    cellShadow: 'shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_4px_8px_rgba(0,0,0,0.5)]',
    p1Color: 'from-emerald-400 to-teal-600',
    p1Glow: '#10b981',
    p1Badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.4)]',
    p2Color: 'from-amber-400 to-orange-500',
    p2Glow: '#f59e0b',
    p2Badge: 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.4)]',
    accent: 'text-emerald-400',
    textPrimary: 'text-indigo-50',
    textSecondary: 'text-indigo-300',
  },
  cosmic: {
    id: 'cosmic',
    name: 'Cosmic Galaxy',
    bgGradient: 'from-black via-slate-950 to-indigo-950',
    cardBg: 'bg-slate-900/80 border border-violet-500/30',
    boardBg: 'bg-slate-950/95 border-2 border-violet-500/50 shadow-[0_0_30px_rgba(139,92,246,0.25)]',
    cellBg: 'bg-slate-900/90 hover:bg-slate-800/90 text-violet-300 border-b-4 border-black shadow-[0_4px_10px_rgba(0,0,0,0.6)]',
    cellHoverBg: 'hover:border-violet-400/60 hover:shadow-[0_0_15px_rgba(139,92,246,0.4)]',
    cellBorder: 'border-slate-800/80',
    cellShadow: 'shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_4px_8px_rgba(0,0,0,0.5)]',
    p1Color: 'from-violet-500 to-purple-700',
    p1Glow: '#8b5cf6',
    p1Badge: 'bg-violet-500/20 text-violet-300 border-violet-500/50 shadow-[0_0_12px_rgba(139,92,246,0.4)]',
    p2Color: 'from-sky-400 to-indigo-600',
    p2Glow: '#38bdf8',
    p2Badge: 'bg-sky-500/20 text-sky-300 border-sky-500/50 shadow-[0_0_12px_rgba(56,189,248,0.4)]',
    accent: 'text-violet-400',
    textPrimary: 'text-slate-100',
    textSecondary: 'text-slate-400',
  },
};
