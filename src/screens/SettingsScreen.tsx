import React from 'react';
import { BookOpen, Database, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import type { StorageBackendMode } from '../services/repository';
import type { MatchSession } from '../types/game';

interface SettingsScreenProps {
  totalThemesCount: number;
  backendMode: StorageBackendMode;
  isMuted: boolean;
  activeMatch: MatchSession | null;
  onOpenThemes: () => void;
  onOpenSupabaseModal: () => void;
  onToggleMute: () => void;
  onResumeMatch: () => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  totalThemesCount,
  backendMode,
  isMuted,
  activeMatch,
  onOpenThemes,
  onOpenSupabaseModal,
  onToggleMute,
  onResumeMatch,
  onBack,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <h1 className="title-impact" style={{ margin: 0, fontSize: '2rem', color: '#0131CD' }}>
          Configurações
        </h1>
        <button type="button" className="doodle-btn doodle-btn-white doodle-btn-sm" onClick={onBack}>
          Voltar
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          maxWidth: 480,
          width: '100%',
          margin: '0 auto',
        }}
      >
        {activeMatch && (
          <button
            type="button"
            id="btn-resume-match"
            className="doodle-btn doodle-btn-lime doodle-btn-lg"
            onClick={onResumeMatch}
          >
            <RotateCcw size={20} />
            Continuar Partida ({activeMatch.currentRound}/{activeMatch.totalRounds})
          </button>
        )}

        <button
          type="button"
          id="btn-open-themes"
          className="doodle-btn doodle-btn-blue doodle-btn-lg"
          onClick={onOpenThemes}
        >
          <BookOpen size={21} />
          Gerenciar Temas ({totalThemesCount})
        </button>

        <button
          type="button"
          id="btn-open-supabase"
          className="doodle-btn doodle-btn-white doodle-btn-lg"
          onClick={onOpenSupabaseModal}
        >
          <Database size={21} color="#0131CD" />
          Supabase ({backendMode === 'supabase' ? 'Online' : 'Modo Local'})
        </button>

        <button
          type="button"
          id="btn-settings-mute"
          className="doodle-btn doodle-btn-white doodle-btn-lg"
          onClick={onToggleMute}
        >
          {isMuted ? <VolumeX size={21} color="#FF3358" /> : <Volume2 size={21} color="#0131CD" />}
          {isMuted ? 'Som: Mudo' : 'Som: Ligado'}
        </button>
      </div>
    </div>
  );
};
