import type { MatchPlayer, RoundRecord, ThemeItem } from '../types/game';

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

  // Prefer themes not yet used in this match
  let candidateThemes = pool.filter(
    (t) => !usedThemeIds.has(t.id) && t.id !== excludeCurrent?.themeId
  );
  if (candidateThemes.length === 0) {
    candidateThemes = pool.filter((t) => t.id !== excludeCurrent?.themeId);
  }
  if (candidateThemes.length === 0) {
    candidateThemes = pool;
  }

  // Try up to 40 times to avoid repeating (theme, letter) combo or exact previous spin
  for (let attempt = 0; attempt < 40; attempt++) {
    const theme = candidateThemes[Math.floor(Math.random() * candidateThemes.length)];
    const letter = allowedLetters[Math.floor(Math.random() * allowedLetters.length)];
    const comboKey = `${theme.title.toLowerCase()}::${letter}`;
    const isSameAsExcluded =
      excludeCurrent &&
      theme.id === excludeCurrent.themeId &&
      letter === excludeCurrent.letter;

    if (!usedCombos.has(comboKey) && !isSameAsExcluded) {
      return { theme, letter };
    }
  }

  // Fallback guaranteed return
  const fallbackTheme = candidateThemes[Math.floor(Math.random() * candidateThemes.length)];
  const fallbackLetter = allowedLetters[Math.floor(Math.random() * allowedLetters.length)];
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
