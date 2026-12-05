import { DEFAULT_SEED_THEMES } from '../data/seedThemes';
import { getSupabaseClient } from '../lib/supabase';
import type {
  HistoricalPlayerStat,
  MatchPlayer,
  MatchSession,
  MatchSetupConfig,
  PlayerProfile,
  RoundRecord,
  ThemeItem,
} from '../types/game';

const LOCAL_KEYS = {
  themes: 'tf_local_themes_v1',
  seedVersion: 'tf_local_seed_version',
  players: 'tf_local_players_v1',
  matches: 'tf_local_matches_v1',
  activeMatchId: 'tf_active_match_id_v1',
};

const CURRENT_SEED_VERSION = 'v3_broad_250';

export type StorageBackendMode = 'supabase' | 'local';

function genId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureLocalThemes(): ThemeItem[] {
  const existing = readLocal<ThemeItem[]>(LOCAL_KEYS.themes, []);
  const savedVersion = localStorage.getItem(LOCAL_KEYS.seedVersion);

  if (existing.length === 0 || savedVersion !== CURRENT_SEED_VERSION) {
    const customOnly = existing.filter((t) => t.isCustom);
    const merged = [...customOnly, ...DEFAULT_SEED_THEMES];
    writeLocal(LOCAL_KEYS.themes, merged);
    localStorage.setItem(LOCAL_KEYS.seedVersion, CURRENT_SEED_VERSION);
    return merged;
  }
  return existing;
}

export function getActiveMatchIdHint(): string | null {
  return localStorage.getItem(LOCAL_KEYS.activeMatchId);
}

export function setActiveMatchIdHint(matchId: string | null) {
  if (matchId) {
    localStorage.setItem(LOCAL_KEYS.activeMatchId, matchId);
  } else {
    localStorage.removeItem(LOCAL_KEYS.activeMatchId);
  }
}

export async function checkBackendConnection(): Promise<{
  mode: StorageBackendMode;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return { mode: 'local' };
  }
  const { error } = await client.from('tf_themes').select('id').limit(1);
  if (error) {
    return { mode: 'local', error: error.message };
  }
  return { mode: 'supabase' };
}

// ==================== THEMES ====================

export async function fetchThemes(): Promise<{ themes: ThemeItem[]; mode: StorageBackendMode }> {
  const client = getSupabaseClient();
  if (client) {
    const { data, error } = await client
      .from('tf_themes')
      .select('id, title, category, is_custom, is_active, created_at')
      .order('title', { ascending: true })
      .limit(2000);

    if (!error && data) {
      if (data.length === 0) {
        const seedPayload = DEFAULT_SEED_THEMES.map((t) => ({
          title: t.title,
          category: 'Geral',
          is_custom: false,
          is_active: true,
        }));
        const { data: inserted } = await client
          .from('tf_themes')
          .insert(seedPayload)
          .select('id, title, category, is_custom, is_active, created_at');
        if (inserted && inserted.length > 0) {
          return {
            mode: 'supabase',
            themes: inserted.map((row) => ({
              id: row.id,
              title: row.title,
              category: row.category,
              isCustom: row.is_custom,
              isActive: row.is_active,
              createdAt: row.created_at,
            })),
          };
        }
      }

      return {
        mode: 'supabase',
        themes: data.map((row) => ({
          id: row.id,
          title: row.title,
          category: row.category,
          isCustom: row.is_custom,
          isActive: row.is_active,
          createdAt: row.created_at,
        })),
      };
    }
  }

  return { mode: 'local', themes: ensureLocalThemes() };
}

export async function createTheme(title: string, category = 'Geral'): Promise<ThemeItem> {
  const cleanTitle = title.trim();
  const client = getSupabaseClient();
  if (client) {
    const { data, error } = await client
      .from('tf_themes')
      .insert({
        title: cleanTitle,
        category,
        is_custom: true,
        is_active: true,
      })
      .select('id, title, category, is_custom, is_active, created_at')
      .single();

    if (!error && data) {
      return {
        id: data.id,
        title: data.title,
        category: data.category,
        isCustom: data.is_custom,
        isActive: data.is_active,
        createdAt: data.created_at,
      };
    }
  }

  const list = ensureLocalThemes();
  const item: ThemeItem = {
    id: genId(),
    title: cleanTitle,
    category,
    isCustom: true,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  writeLocal(LOCAL_KEYS.themes, [item, ...list]);
  return item;
}

export async function updateTheme(
  id: string,
  patch: Partial<Pick<ThemeItem, 'title' | 'category' | 'isActive'>>
): Promise<void> {
  const client = getSupabaseClient();
  if (client) {
    const updatePayload: Record<string, unknown> = {};
    if (patch.title !== undefined) updatePayload.title = patch.title.trim();
    if (patch.category !== undefined) updatePayload.category = patch.category;
    if (patch.isActive !== undefined) updatePayload.is_active = patch.isActive;

    const { error } = await client.from('tf_themes').update(updatePayload).eq('id', id);
    if (!error) return;
  }

  const list = ensureLocalThemes();
  const next = list.map((t) =>
    t.id === id
      ? {
          ...t,
          ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
          ...(patch.category !== undefined ? { category: patch.category } : {}),
          ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
        }
      : t
  );
  writeLocal(LOCAL_KEYS.themes, next);
}

export async function deleteTheme(id: string): Promise<void> {
  const client = getSupabaseClient();
  if (client) {
    const { error } = await client.from('tf_themes').delete().eq('id', id);
    if (!error) return;
  }
  const list = ensureLocalThemes();
  writeLocal(
    LOCAL_KEYS.themes,
    list.filter((t) => t.id !== id)
  );
}

// ==================== PLAYERS ====================

export async function fetchSavedPlayers(): Promise<PlayerProfile[]> {
  const client = getSupabaseClient();
  if (client) {
    const { data, error } = await client
      .from('tf_players')
      .select('id, name, avatar_id, color_hex, created_at')
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        name: r.name,
        avatarId: r.avatar_id,
        colorHex: r.color_hex,
        createdAt: r.created_at,
      }));
    }
  }

  return readLocal<PlayerProfile[]>(LOCAL_KEYS.players, []);
}

export async function upsertPlayerProfile(player: {
  name: string;
  avatarId: string;
  colorHex: string;
}): Promise<PlayerProfile> {
  const cleanName = player.name.trim();
  const client = getSupabaseClient();

  if (client) {
    // Check case-insensitive existing player first
    const { data: existingList } = await client
      .from('tf_players')
      .select('id, name, avatar_id, color_hex, created_at')
      .ilike('name', cleanName)
      .limit(1);

    if (existingList && existingList.length > 0) {
      const existing = existingList[0];
      const { data: updated } = await client
        .from('tf_players')
        .update({
          name: cleanName,
          avatar_id: player.avatarId,
          color_hex: player.colorHex,
        })
        .eq('id', existing.id)
        .select('id, name, avatar_id, color_hex, created_at')
        .single();

      if (updated) {
        return {
          id: updated.id,
          name: updated.name,
          avatarId: updated.avatar_id,
          colorHex: updated.color_hex,
          createdAt: updated.created_at,
        };
      }
    } else {
      const { data: inserted } = await client
        .from('tf_players')
        .insert({
          name: cleanName,
          avatar_id: player.avatarId,
          color_hex: player.colorHex,
        })
        .select('id, name, avatar_id, color_hex, created_at')
        .single();

      if (inserted) {
        return {
          id: inserted.id,
          name: inserted.name,
          avatarId: inserted.avatar_id,
          colorHex: inserted.color_hex,
          createdAt: inserted.created_at,
        };
      }
    }
  }

  const localPlayers = readLocal<PlayerProfile[]>(LOCAL_KEYS.players, []);
  const existingIdx = localPlayers.findIndex(
    (p) => p.name.trim().toLowerCase() === cleanName.toLowerCase()
  );

  if (existingIdx >= 0) {
    const updated: PlayerProfile = {
      ...localPlayers[existingIdx],
      name: cleanName,
      avatarId: player.avatarId,
      colorHex: player.colorHex,
    };
    localPlayers[existingIdx] = updated;
    writeLocal(LOCAL_KEYS.players, localPlayers);
    return updated;
  }

  const created: PlayerProfile = {
    id: genId(),
    name: cleanName,
    avatarId: player.avatarId,
    colorHex: player.colorHex,
    createdAt: new Date().toISOString(),
  };
  writeLocal(LOCAL_KEYS.players, [created, ...localPlayers]);
  return created;
}

// ==================== MATCHES & ROUNDS ====================

export async function createMatchSession(
  config: MatchSetupConfig,
  allowedLetters: string[]
): Promise<MatchSession> {
  // Ensure all players are persisted in players catalog
  const persistedPlayers: PlayerProfile[] = [];
  for (const p of config.players) {
    const saved = await upsertPlayerProfile(p);
    persistedPlayers.push(saved);
  }

  const client = getSupabaseClient();
  if (client) {
    const { data: matchRow, error: matchErr } = await client
      .from('tf_matches')
      .insert({
        status: 'in_progress',
        total_rounds: config.totalRounds,
        timer_seconds: config.timerSeconds,
        allowed_letters: allowedLetters,
        selected_categories: ['Geral'],
        current_round: 1,
      })
      .select('*')
      .single();

    if (!matchErr && matchRow) {
      const mpRows = persistedPlayers.map((p, idx) => ({
        match_id: matchRow.id,
        player_id: p.id,
        score: 0,
        best_count: 0,
        worst_count: 0,
        display_order: idx,
      }));
      await client.from('tf_match_players').insert(mpRows);

      const session: MatchSession = {
        id: matchRow.id,
        status: 'in_progress',
        totalRounds: config.totalRounds,
        timerSeconds: config.timerSeconds,
        allowedLetters,
        selectedCategories: ['Geral'],
        currentRound: 1,
        players: persistedPlayers.map((p, idx) => ({
          playerId: p.id,
          name: p.name,
          avatarId: p.avatarId,
          colorHex: p.colorHex,
          score: 0,
          bestCount: 0,
          worstCount: 0,
          displayOrder: idx,
        })),
        rounds: [],
        createdAt: matchRow.created_at,
        finishedAt: null,
      };
      setActiveMatchIdHint(session.id);
      return session;
    }
  }

  const session: MatchSession = {
    id: genId(),
    status: 'in_progress',
    totalRounds: config.totalRounds,
    timerSeconds: config.timerSeconds,
    allowedLetters,
    selectedCategories: ['Geral'],
    currentRound: 1,
    players: persistedPlayers.map((p, idx) => ({
      playerId: p.id,
      name: p.name,
      avatarId: p.avatarId,
      colorHex: p.colorHex,
      score: 0,
      bestCount: 0,
      worstCount: 0,
      displayOrder: idx,
    })),
    rounds: [],
    createdAt: new Date().toISOString(),
    finishedAt: null,
  };

  const localMatches = readLocal<MatchSession[]>(LOCAL_KEYS.matches, []);
  writeLocal(LOCAL_KEYS.matches, [session, ...localMatches]);
  setActiveMatchIdHint(session.id);
  return session;
}

export async function loadMatchById(matchId: string): Promise<MatchSession | null> {
  const client = getSupabaseClient();
  if (client) {
    const { data: matchRow, error } = await client
      .from('tf_matches')
      .select('*')
      .eq('id', matchId)
      .single();

    if (!error && matchRow) {
      const { data: mpRows } = await client
        .from('tf_match_players')
        .select('player_id, score, best_count, worst_count, display_order, tf_players(id, name, avatar_id, color_hex)')
        .eq('match_id', matchId)
        .order('display_order', { ascending: true });

      const { data: roundRows } = await client
        .from('tf_rounds')
        .select('*')
        .eq('match_id', matchId)
        .order('round_number', { ascending: true });

      const players: MatchPlayer[] = (mpRows ?? []).map((row) => {
        const joined = Array.isArray(row.tf_players) ? row.tf_players[0] : row.tf_players;
        return {
          playerId: row.player_id,
          name: joined?.name ?? 'Jogador',
          avatarId: joined?.avatar_id ?? 'pizza',
          colorHex: joined?.color_hex ?? '#B9FC01',
          score: row.score,
          bestCount: row.best_count,
          worstCount: row.worst_count,
          displayOrder: row.display_order,
        };
      });

      const rounds: RoundRecord[] = (roundRows ?? []).map((r) => {
        const bestIds: string[] =
          Array.isArray(r.best_player_ids) && r.best_player_ids.length > 0
            ? r.best_player_ids
            : r.best_player_id
              ? [r.best_player_id]
              : [];
        const worstIds: string[] =
          Array.isArray(r.worst_player_ids) && r.worst_player_ids.length > 0
            ? r.worst_player_ids
            : r.worst_player_id
              ? [r.worst_player_id]
              : [];
        return {
          id: r.id,
          roundNumber: r.round_number,
          themeId: r.theme_id,
          themeTitle: r.theme_title,
          letter: r.letter,
          bestPlayerId: r.best_player_id ?? bestIds[0] ?? null,
          bestPlayerIds: bestIds,
          worstPlayerId: r.worst_player_id ?? worstIds[0] ?? null,
          worstPlayerIds: worstIds,
          createdAt: r.created_at,
        };
      });

      return {
        id: matchRow.id,
        status: matchRow.status,
        totalRounds: matchRow.total_rounds,
        timerSeconds: matchRow.timer_seconds,
        allowedLetters: matchRow.allowed_letters,
        selectedCategories: matchRow.selected_categories,
        currentRound: matchRow.current_round,
        players,
        rounds,
        createdAt: matchRow.created_at,
        finishedAt: matchRow.finished_at,
      };
    }
  }

  const localMatches = readLocal<MatchSession[]>(LOCAL_KEYS.matches, []);
  const found = localMatches.find((m) => m.id === matchId);
  if (!found) return null;
  return {
    ...found,
    rounds: found.rounds.map((r) => ({
      ...r,
      bestPlayerIds:
        r.bestPlayerIds && r.bestPlayerIds.length > 0
          ? r.bestPlayerIds
          : r.bestPlayerId
            ? [r.bestPlayerId]
            : [],
      worstPlayerIds:
        r.worstPlayerIds && r.worstPlayerIds.length > 0
          ? r.worstPlayerIds
          : r.worstPlayerId
            ? [r.worstPlayerId]
            : [],
    })),
  };
}

export async function getActiveInProgressMatch(): Promise<MatchSession | null> {
  const hintedId = getActiveMatchIdHint();
  if (hintedId) {
    const loaded = await loadMatchById(hintedId);
    if (loaded && loaded.status === 'in_progress') {
      return loaded;
    }
  }

  const client = getSupabaseClient();
  if (client) {
    const { data } = await client
      .from('tf_matches')
      .select('id')
      .eq('status', 'in_progress')
      .order('created_at', { ascending: false })
      .limit(1);

    if (data && data.length > 0) {
      const loaded = await loadMatchById(data[0].id);
      if (loaded) {
        setActiveMatchIdHint(loaded.id);
        return loaded;
      }
    }
  }

  const localMatches = readLocal<MatchSession[]>(LOCAL_KEYS.matches, []);
  const active = localMatches.find((m) => m.status === 'in_progress') ?? null;
  if (active) setActiveMatchIdHint(active.id);
  return active;
}

export async function submitRoundResult(
  match: MatchSession,
  payload: {
    themeId: string | null;
    themeTitle: string;
    letter: string;
    bestPlayerIds: string[];
    worstPlayerIds: string[];
  }
): Promise<MatchSession> {
  const roundNumber = match.currentRound;
  const isFinalRound = roundNumber >= match.totalRounds;
  const nextRound = isFinalRound ? match.totalRounds : roundNumber + 1;
  const nextStatus: 'in_progress' | 'finished' = isFinalRound ? 'finished' : 'in_progress';
  const finishedAt = isFinalRound ? new Date().toISOString() : null;

  const bestSet = new Set(payload.bestPlayerIds);
  const worstSet = new Set(payload.worstPlayerIds);

  const updatedPlayers: MatchPlayer[] = match.players.map((p) => {
    if (bestSet.has(p.playerId)) {
      return { ...p, score: p.score + 1, bestCount: p.bestCount + 1 };
    }
    if (worstSet.has(p.playerId)) {
      return { ...p, score: p.score - 1, worstCount: p.worstCount + 1 };
    }
    return p;
  });

  const roundRecord: RoundRecord = {
    id: genId(),
    roundNumber,
    themeId: payload.themeId,
    themeTitle: payload.themeTitle,
    letter: payload.letter,
    bestPlayerId: payload.bestPlayerIds[0] ?? null,
    bestPlayerIds: payload.bestPlayerIds,
    worstPlayerId: payload.worstPlayerIds[0] ?? null,
    worstPlayerIds: payload.worstPlayerIds,
    createdAt: new Date().toISOString(),
  };

  const client = getSupabaseClient();
  if (client) {
    const safeThemeId =
      payload.themeId && !payload.themeId.startsWith('seed-theme-') ? payload.themeId : null;

    const { data: insertedRound, error: roundErr } = await client
      .from('tf_rounds')
      .insert({
        match_id: match.id,
        round_number: roundNumber,
        theme_id: safeThemeId,
        theme_title: payload.themeTitle,
        letter: payload.letter,
        best_player_id: payload.bestPlayerIds[0] ?? null,
        best_player_ids: payload.bestPlayerIds,
        worst_player_id: payload.worstPlayerIds[0] ?? null,
        worst_player_ids: payload.worstPlayerIds,
      })
      .select('id, created_at')
      .single();

    if (!roundErr && insertedRound) {
      roundRecord.id = insertedRound.id;
      roundRecord.createdAt = insertedRound.created_at;

      await Promise.all([
        ...updatedPlayers
          .filter((p) => bestSet.has(p.playerId) || worstSet.has(p.playerId))
          .map((p) =>
            client
              .from('tf_match_players')
              .update({
                score: p.score,
                best_count: p.bestCount,
                worst_count: p.worstCount,
              })
              .eq('match_id', match.id)
              .eq('player_id', p.playerId)
          ),
        client
          .from('tf_matches')
          .update({
            current_round: nextRound,
            status: nextStatus,
            finished_at: finishedAt,
          })
          .eq('id', match.id),
      ]);
    }
  }

  const nextMatch: MatchSession = {
    ...match,
    status: nextStatus,
    currentRound: nextRound,
    finishedAt,
    players: updatedPlayers,
    rounds: [...match.rounds, roundRecord],
  };

  // Keep local store synchronized too
  const localMatches = readLocal<MatchSession[]>(LOCAL_KEYS.matches, []);
  const exists = localMatches.some((m) => m.id === match.id);
  const nextMatches = exists
    ? localMatches.map((m) => (m.id === match.id ? nextMatch : m))
    : [nextMatch, ...localMatches];
  writeLocal(LOCAL_KEYS.matches, nextMatches);

  if (isFinalRound) {
    setActiveMatchIdHint(null);
  }

  return nextMatch;
}

export async function undoLastRound(match: MatchSession): Promise<MatchSession> {
  if (match.rounds.length === 0) return match;

  const lastRound = match.rounds[match.rounds.length - 1];
  const remainingRounds = match.rounds.slice(0, -1);

  const lastWorstIds =
    lastRound.worstPlayerIds && lastRound.worstPlayerIds.length > 0
      ? lastRound.worstPlayerIds
      : lastRound.worstPlayerId
        ? [lastRound.worstPlayerId]
        : [];
  const lastWorstSet = new Set(lastWorstIds);

  const updatedPlayers: MatchPlayer[] = match.players.map((p) => {
    if (p.playerId === lastRound.bestPlayerId) {
      return { ...p, score: p.score - 1, bestCount: Math.max(0, p.bestCount - 1) };
    }
    if (lastWorstSet.has(p.playerId)) {
      return { ...p, score: p.score + 1, worstCount: Math.max(0, p.worstCount - 1) };
    }
    return p;
  });

  const targetRound = lastRound.roundNumber;

  const client = getSupabaseClient();
  if (client) {
    await Promise.all([
      client.from('tf_rounds').delete().eq('id', lastRound.id),
      ...updatedPlayers
        .filter((p) => p.playerId === lastRound.bestPlayerId || lastWorstSet.has(p.playerId))
        .map((p) =>
          client
            .from('tf_match_players')
            .update({
              score: p.score,
              best_count: p.bestCount,
              worst_count: p.worstCount,
            })
            .eq('match_id', match.id)
            .eq('player_id', p.playerId)
        ),
      client
        .from('tf_matches')
        .update({
          current_round: targetRound,
          status: 'in_progress',
          finished_at: null,
        })
        .eq('id', match.id),
    ]);
  }

  const nextMatch: MatchSession = {
    ...match,
    status: 'in_progress',
    currentRound: targetRound,
    finishedAt: null,
    players: updatedPlayers,
    rounds: remainingRounds,
  };

  const localMatches = readLocal<MatchSession[]>(LOCAL_KEYS.matches, []);
  const nextMatches = localMatches.map((m) => (m.id === match.id ? nextMatch : m));
  writeLocal(LOCAL_KEYS.matches, nextMatches);
  setActiveMatchIdHint(match.id);

  return nextMatch;
}

export async function finishMatchEarly(match: MatchSession): Promise<MatchSession> {
  const finishedAt = new Date().toISOString();
  const client = getSupabaseClient();
  if (client) {
    await client
      .from('tf_matches')
      .update({
        status: 'finished',
        finished_at: finishedAt,
      })
      .eq('id', match.id);
  }

  const nextMatch: MatchSession = {
    ...match,
    status: 'finished',
    finishedAt,
  };
  const localMatches = readLocal<MatchSession[]>(LOCAL_KEYS.matches, []);
  writeLocal(
    LOCAL_KEYS.matches,
    localMatches.map((m) => (m.id === match.id ? nextMatch : m))
  );
  setActiveMatchIdHint(null);
  return nextMatch;
}

// ==================== HISTORICAL STATS & ARCHIVE ====================

export async function fetchFinishedMatches(limit = 15): Promise<MatchSession[]> {
  const client = getSupabaseClient();
  if (client) {
    const { data: matchRows, error } = await client
      .from('tf_matches')
      .select('id')
      .eq('status', 'finished')
      .order('finished_at', { ascending: false })
      .limit(limit);

    if (!error && matchRows) {
      const loaded = await Promise.all(matchRows.map((m) => loadMatchById(m.id)));
      return loaded.filter((m): m is MatchSession => m !== null);
    }
  }

  const localMatches = readLocal<MatchSession[]>(LOCAL_KEYS.matches, []);
  return localMatches
    .filter((m) => m.status === 'finished')
    .sort((a, b) => (b.finishedAt ?? b.createdAt).localeCompare(a.finishedAt ?? a.createdAt))
    .slice(0, limit);
}

export function computeHistoricalStats(matches: MatchSession[]): HistoricalPlayerStat[] {
  const map = new Map<string, HistoricalPlayerStat>();

  for (const match of matches) {
    if (match.players.length === 0) continue;

    // Determine match champion(s) & match worst(s)
    const sortedBest = [...match.players].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.bestCount - a.bestCount;
    });
    const topScore = sortedBest[0].score;
    const topBestCount = sortedBest[0].bestCount;

    const sortedWorst = [...match.players].sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      return b.worstCount - a.worstCount;
    });
    const lowScore = sortedWorst[0].score;
    const lowWorstCount = sortedWorst[0].worstCount;

    for (const p of match.players) {
      const key = p.name.trim().toLowerCase();
      const existing = map.get(key) ?? {
        playerId: p.playerId,
        name: p.name,
        avatarId: p.avatarId,
        colorHex: p.colorHex,
        matchesPlayed: 0,
        matchesWon: 0,
        matchesFlopped: 0,
        totalScore: 0,
        totalBest: 0,
        totalWorst: 0,
      };

      const isWinner = p.score === topScore && p.bestCount === topBestCount;
      const isFlop =
        match.players.length > 1 && p.score === lowScore && p.worstCount === lowWorstCount;

      existing.matchesPlayed += 1;
      if (isWinner) existing.matchesWon += 1;
      if (isFlop) existing.matchesFlopped += 1;
      existing.totalScore += p.score;
      existing.totalBest += p.bestCount;
      existing.totalWorst += p.worstCount;
      existing.avatarId = p.avatarId;
      existing.colorHex = p.colorHex;
      existing.name = p.name;

      map.set(key, existing);
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.matchesWon !== a.matchesWon) return b.matchesWon - a.matchesWon;
    return b.totalBest - a.totalBest;
  });
}
