import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { NotebookStage } from './components/doodle/NotebookStage';
import { SupabaseModal } from './components/modals/SupabaseModal';
import { FULL_LETTERS, STANDARD_LETTERS } from './data/seedThemes';
import { HallOfFameScreen } from './screens/HallOfFameScreen';
import { HomeScreen } from './screens/HomeScreen';
import { PodiumScreen } from './screens/PodiumScreen';
import { RoundStageScreen } from './screens/RoundStageScreen';
import { SetupScreen } from './screens/SetupScreen';
import { ThemesAdminScreen } from './screens/ThemesAdminScreen';
import {
  checkBackendConnection,
  createMatchSession,
  createTheme,
  deleteTheme,
  fetchFinishedMatches,
  fetchSavedPlayers,
  fetchThemes,
  finishMatchEarly,
  getActiveInProgressMatch,
  submitRoundResult,
  undoLastRound,
  updateTheme,
  type StorageBackendMode,
} from './services/repository';
import type {
  MatchPlayer,
  MatchSession,
  MatchSetupConfig,
  PlayerProfile,
  ScreenRoute,
  ThemeItem,
} from './types/game';

export function App() {
  const [route, setRoute] = useState<ScreenRoute>('home');
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [backendMode, setBackendMode] = useState<StorageBackendMode>('local');
  const [supabaseModalOpen, setSupabaseModalOpen] = useState<boolean>(false);

  const [themes, setThemes] = useState<ThemeItem[]>([]);
  const [savedPlayers, setSavedPlayers] = useState<PlayerProfile[]>([]);
  const [activeMatch, setActiveMatch] = useState<MatchSession | null>(null);
  const [podiumMatch, setPodiumMatch] = useState<MatchSession | null>(null);
  const [rematchPlayers, setRematchPlayers] = useState<PlayerProfile[] | undefined>(undefined);

  const [finishedMatches, setFinishedMatches] = useState<MatchSession[]>([]);
  const [loadingHall, setLoadingHall] = useState<boolean>(false);

  const hydrateData = useCallback(async () => {
    const conn = await checkBackendConnection();
    const [themesRes, playersRes, activeRes] = await Promise.all([
      fetchThemes(),
      fetchSavedPlayers(),
      getActiveInProgressMatch(),
    ]);

    setBackendMode(themesRes.mode === 'supabase' ? 'supabase' : conn.mode);
    setThemes(themesRes.themes);
    setSavedPlayers(playersRes);
    setActiveMatch(activeRes);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      checkBackendConnection(),
      fetchThemes(),
      fetchSavedPlayers(),
      getActiveInProgressMatch(),
    ]).then(([conn, themesRes, playersRes, activeRes]) => {
      if (!active) return;
      setBackendMode(themesRes.mode === 'supabase' ? 'supabase' : conn.mode);
      setThemes(themesRes.themes);
      setSavedPlayers(playersRes);
      setActiveMatch(activeRes);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleMute = () => {
    setIsMuted(soundEngine.toggleMute());
  };

  const handleOpenHall = async () => {
    setRoute('hall');
    setLoadingHall(true);
    try {
      const list = await fetchFinishedMatches(20);
      setFinishedMatches(list);
    } finally {
      setLoadingHall(false);
    }
  };

  const handleStartMatch = async (config: MatchSetupConfig) => {
    const letters = config.useHardLetters ? FULL_LETTERS : STANDARD_LETTERS;
    const match = await createMatchSession(config, letters);
    setActiveMatch(match);
    setRematchPlayers(undefined);
    setRoute('stage');
    // Refresh saved players catalog in background
    fetchSavedPlayers().then(setSavedPlayers);
  };

  const handleSubmitRound = async (payload: {
    themeId: string | null;
    themeTitle: string;
    letter: string;
    bestPlayerId: string;
    worstPlayerId: string;
  }) => {
    if (!activeMatch) return;
    const updated = await submitRoundResult(activeMatch, payload);
    if (updated.status === 'finished') {
      setPodiumMatch(updated);
      setActiveMatch(null);
      setRoute('podium');
    } else {
      setActiveMatch(updated);
    }
  };

  const handleUndoLastRound = async () => {
    if (!activeMatch) return;
    const updated = await undoLastRound(activeMatch);
    setActiveMatch(updated);
  };

  const handleFinishEarly = async () => {
    if (!activeMatch) return;
    const finished = await finishMatchEarly(activeMatch);
    setPodiumMatch(finished);
    setActiveMatch(null);
    setRoute('podium');
  };

  const handleRematch = (players: MatchPlayer[]) => {
    setRematchPlayers(
      players.map((p) => ({
        id: p.playerId,
        name: p.name,
        avatarId: p.avatarId,
        colorHex: p.colorHex,
      }))
    );
    setRoute('setup');
  };

  const handleCreateTheme = async (title: string, category: string) => {
    const created = await createTheme(title, category);
    setThemes((prev) => [created, ...prev]);
  };

  const handleUpdateTheme = async (
    id: string,
    patch: Partial<Pick<ThemeItem, 'title' | 'category' | 'isActive'>>
  ) => {
    await updateTheme(id, patch);
    setThemes((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
  };

  const handleDeleteTheme = async (id: string) => {
    await deleteTheme(id);
    setThemes((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <>
      <NotebookStage
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        backendMode={backendMode}
        onOpenSupabaseModal={() => setSupabaseModalOpen(true)}
        onGoHome={() => setRoute('home')}
        showHomeButton={route !== 'home'}
      >
        {route === 'home' && (
          <HomeScreen
            activeMatch={activeMatch}
            totalThemesCount={themes.filter((t) => t.isActive).length}
            onStartNewMatch={() => {
              setRematchPlayers(undefined);
              setRoute('setup');
            }}
            onResumeMatch={() => {
              if (activeMatch) setRoute('stage');
            }}
            onOpenThemes={() => setRoute('themes')}
            onOpenHall={handleOpenHall}
          />
        )}

        {route === 'setup' && (
          <SetupScreen
            savedPlayers={savedPlayers}
            themes={themes}
            initialPlayers={rematchPlayers}
            onStartMatch={handleStartMatch}
            onCancel={() => setRoute('home')}
          />
        )}

        {route === 'stage' && activeMatch && (
          <RoundStageScreen
            key={`${activeMatch.id}-${activeMatch.currentRound}`}
            match={activeMatch}
            themes={themes}
            onSubmitRound={handleSubmitRound}
            onUndoLastRound={handleUndoLastRound}
            onFinishEarly={handleFinishEarly}
          />
        )}

        {route === 'podium' && podiumMatch && (
          <PodiumScreen
            match={podiumMatch}
            onRematch={handleRematch}
            onOpenHall={handleOpenHall}
            onGoHome={() => setRoute('home')}
          />
        )}

        {route === 'themes' && (
          <ThemesAdminScreen
            themes={themes}
            onCreateTheme={handleCreateTheme}
            onUpdateTheme={handleUpdateTheme}
            onDeleteTheme={handleDeleteTheme}
            onBack={() => setRoute('home')}
          />
        )}

        {route === 'hall' && (
          <HallOfFameScreen
            matches={finishedMatches}
            loading={loadingHall}
            onBack={() => setRoute('home')}
          />
        )}
      </NotebookStage>

      <SupabaseModal
        isOpen={supabaseModalOpen}
        onClose={() => setSupabaseModalOpen(false)}
        backendMode={backendMode}
        onReconnected={hydrateData}
      />
    </>
  );
}

export default App;
