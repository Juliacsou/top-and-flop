import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { NotebookStage } from './components/doodle/NotebookStage';
import { SupabaseModal } from './components/modals/SupabaseModal';
import { FULL_LETTERS, STANDARD_LETTERS } from './data/seedThemes';
import { HomeScreen } from './screens/HomeScreen';
import { PodiumScreen } from './screens/PodiumScreen';
import { RoundStageScreen } from './screens/RoundStageScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SetupScreen } from './screens/SetupScreen';
import { ThemesAdminScreen } from './screens/ThemesAdminScreen';
import {
  checkBackendConnection,
  createMatchSession,
  createTheme,
  deleteTheme,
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

  const handleStartMatch = async (config: MatchSetupConfig) => {
    const letters = config.useHardLetters ? FULL_LETTERS : STANDARD_LETTERS;
    const match = await createMatchSession(config, letters);
    setActiveMatch(match);
    setRematchPlayers(undefined);
    setRoute('stage');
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
        onGoHome={() => setRoute('home')}
        showTopBar={route !== 'home'}
      >
        {route === 'home' && (
          <HomeScreen
            onStartNewMatch={() => {
              setRematchPlayers(undefined);
              setRoute('setup');
            }}
            onOpenSettings={() => setRoute('settings')}
          />
        )}

        {route === 'settings' && (
          <SettingsScreen
            totalThemesCount={themes.filter((t) => t.isActive).length}
            backendMode={backendMode}
            isMuted={isMuted}
            activeMatch={activeMatch}
            onOpenThemes={() => setRoute('themes')}
            onOpenSupabaseModal={() => setSupabaseModalOpen(true)}
            onToggleMute={handleToggleMute}
            onResumeMatch={() => {
              if (activeMatch) setRoute('stage');
            }}
            onBack={() => setRoute('home')}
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
            onGoHome={() => setRoute('home')}
          />
        )}

        {route === 'themes' && (
          <ThemesAdminScreen
            themes={themes}
            onCreateTheme={handleCreateTheme}
            onUpdateTheme={handleUpdateTheme}
            onDeleteTheme={handleDeleteTheme}
            onBack={() => setRoute('settings')}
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
