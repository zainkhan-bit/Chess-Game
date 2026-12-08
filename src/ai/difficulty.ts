/** AI difficulty presets (Stockfish Skill Level + search limits). Behaviour verified by UT-48/49/56 and UI-06. */
import type { Difficulty } from '../core/types';

export interface DifficultyConfig {
  label: string;
  description: string;
  /** Stockfish "Skill Level" option (0–20). */
  skill: number;
  /** Search depth limit (plies). */
  depth?: number;
  /** Search time limit in milliseconds. */
  movetime?: number;
  /** Probability of playing a random legal move instead of the engine move. */
  randomness: number;
  /** Depth used by the built-in fallback engine if Stockfish cannot load. */
  fallbackDepth: number;
}

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: 'Easy',
    description: 'Casual opponent. Short search with deliberate mistakes. Great for beginners.',
    skill: 0,
    depth: 1,
    randomness: 0.3,
    fallbackDepth: 1,
  },
  medium: {
    label: 'Medium',
    description: 'Club-level play. Solid moves with the occasional inaccuracy.',
    skill: 8,
    depth: 8,
    movetime: 500,
    randomness: 0,
    fallbackDepth: 2,
  },
  hard: {
    label: 'Hard',
    description: 'Strong Stockfish search. Punishes every mistake.',
    skill: 20,
    movetime: 1500,
    randomness: 0,
    fallbackDepth: 3,
  },
};
