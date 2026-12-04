import type { MatchPlayer, RoundRecord, ThemeItem } from '../types/game';
import { getViableLettersForTheme } from './comboIntelligence';

export interface DrawnPrompt {
  theme: ThemeItem;
  letter: string;
}

export function drawThemeAndLetter(
  availableThemes: ThemeItem[],
  allowedLetters: string[],
  previousRounds: RoundRecord[],
  excludeCurrent?: { themeId?: string | null; letter?: string }
): DrawnPrompt {
  const activePool = availableThemes.filter((t) => t.isActive);
  const pool = activePool.length > 0 ? activePool : availableThemes;

  const usedCombos = new Set(
    previousRounds.map((r) => `${r.themeTitle.toLowerCase()}::${r.letter}`)
  );
  const usedThemeIds = new Set(
    previousRounds.map((r) => r.themeId).filter((id): id is string => Boolean(id))
  );

  // Prioriza temas ainda não sorteados nesta partida
  let candidateThemes = pool.filter(
    (t) => !usedThemeIds.has(t.id) && t.id !== excludeCurrent?.themeId
  );
  if (candidateThemes.length === 0) {
    candidateThemes = pool.filter((t) => t.id !== excludeCurrent?.themeId);
  }
  if (candidateThemes.length === 0) {
    candidateThemes = pool;
  }

  // Tenta até 60 combinações garantindo compatibilidade real Tema × Letra
  for (let attempt = 0; attempt < 60; attempt++) {
    const theme = candidateThemes[Math.floor(Math.random() * candidateThemes.length)];
    const viableLetters = getViableLettersForTheme(theme.title, undefined, allowedLetters);
    const letter = viableLetters[Math.floor(Math.random() * viableLetters.length)];
    const comboKey = `${theme.title.toLowerCase()}::${letter}`;
    const isSameAsExcluded =
      excludeCurrent &&
      theme.id === excludeCurrent.themeId &&
      letter === excludeCurrent.letter;

    if (!usedCombos.has(comboKey) && !isSameAsExcluded) {
      return { theme, letter };
    }
  }

  const fallbackTheme = candidateThemes[Math.floor(Math.random() * candidateThemes.length)];
  const fallbackLetters = getViableLettersForTheme(
    fallbackTheme.title,
    undefined,
    allowedLetters
  );
  const fallbackLetter = fallbackLetters[Math.floor(Math.random() * fallbackLetters.length)];
  return { theme: fallbackTheme, letter: fallbackLetter };
}

export function rankMatchWinners(players: MatchPlayer[]): MatchPlayer[] {
  return [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.bestCount !== a.bestCount) return b.bestCount - a.bestCount;
    if (a.worstCount !== b.worstCount) return a.worstCount - b.worstCount;
    return a.displayOrder - b.displayOrder;
  });
}

export function pickMatchFlop(players: MatchPlayer[]): MatchPlayer[] {
  if (players.length === 0) return [];
  const sorted = [...players].sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    if (b.worstCount !== a.worstCount) return b.worstCount - a.worstCount;
    if (a.bestCount !== b.bestCount) return a.bestCount - b.bestCount;
    return a.displayOrder - b.displayOrder;
  });
  const target = sorted[0];
  return sorted.filter(
    (p) => p.score === target.score && p.worstCount === target.worstCount
  );
}
