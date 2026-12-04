export type ScreenRoute =
  | 'home'
  | 'setup'
  | 'stage'
  | 'podium'
  | 'themes'
  | 'settings';

export type RoundPhase = 'draw' | 'timer' | 'judgment';

export type ThemeCategory =
  | 'Comidas & Bebidas'
  | 'Cultura Pop'
  | 'Dia a Dia'
  | 'Caos & Zoeira'
  | 'Lugares & Mundo';

export interface PlayerProfile {
  id: string;
  name: string;
  avatarId: string;
  colorHex: string;
  createdAt?: string;
}

export interface ThemeItem {
  id: string;
  title: string;
  category: string;
  isCustom: boolean;
  isActive: boolean;
  createdAt?: string;
}

export interface MatchPlayer {
  playerId: string;
  name: string;
  avatarId: string;
  colorHex: string;
  score: number;
  bestCount: number;
  worstCount: number;
  displayOrder: number;
}

export interface RoundRecord {
  id: string;
  roundNumber: number;
  themeId: string | null;
  themeTitle: string;
  letter: string;
  bestPlayerId: string | null;
  worstPlayerId: string | null;
  createdAt?: string;
}

export interface MatchSession {
  id: string;
  status: 'in_progress' | 'finished';
  totalRounds: number;
  timerSeconds: number;
  allowedLetters: string[];
  selectedCategories: string[];
  currentRound: number;
  players: MatchPlayer[];
  rounds: RoundRecord[];
  createdAt: string;
  finishedAt?: string | null;
}

export interface HistoricalPlayerStat {
  playerId: string;
  name: string;
  avatarId: string;
  colorHex: string;
  matchesPlayed: number;
  matchesWon: number;
  matchesFlopped: number;
  totalScore: number;
  totalBest: number;
  totalWorst: number;
}

export interface MatchSetupConfig {
  players: PlayerProfile[];
  totalRounds: number;
  timerSeconds: number;
  useHardLetters: boolean;
  selectedCategories: string[];
}
