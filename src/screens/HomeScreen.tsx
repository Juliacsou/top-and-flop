import React from 'react';
import { Play, Settings } from 'lucide-react';
import { TornPaperLogo } from '../components/doodle/TornPaperLogo';

interface HomeScreenProps {
  onStartNewMatch: () => void;
  onOpenSettings: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onStartNewMatch,
  onOpenSettings,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
        padding: '28px 0 24px',
      }}
    >
      <TornPaperLogo />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          width: '100%',
          maxWidth: 380,
        }}
      >
        <button
          type="button"
          id="btn-new-match"
          className="doodle-btn doodle-btn-lime doodle-btn-lg"
          onClick={onStartNewMatch}
        >
          <Play size={24} fill="currentColor" />
          Nova Partida
        </button>

        <button
          type="button"
          id="btn-open-settings"
          className="doodle-btn doodle-btn-white doodle-btn-lg"
          onClick={onOpenSettings}
        >
          <Settings size={22} color="#0131CD" />
          Configurações
        </button>
      </div>
    </div>
  );
};
