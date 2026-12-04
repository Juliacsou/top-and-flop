import React, { useState } from 'react';
import { UserPlus, X, Play, Users, Clock, Hash } from 'lucide-react';
import { DoodleAvatar } from '../components/doodle/DoodleAvatar';
import { pickUniqueAvatarAndColor } from '../data/avatars';
import { ROUND_PRESETS, TIMER_PRESETS } from '../data/seedThemes';
import type { MatchSetupConfig, PlayerProfile, ThemeItem } from '../types/game';

interface SetupScreenProps {
  savedPlayers: PlayerProfile[];
  themes: ThemeItem[];
  initialPlayers?: PlayerProfile[];
  onStartMatch: (config: MatchSetupConfig) => Promise<void>;
  onCancel: () => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  savedPlayers,
  themes,
  initialPlayers,
  onStartMatch,
  onCancel,
}) => {
  const [players, setPlayers] = useState<PlayerProfile[]>(initialPlayers ?? []);
  const [nameInput, setNameInput] = useState('');
  const [totalRounds, setTotalRounds] = useState<number>(10);
  const [timerSeconds, setTimerSeconds] = useState<number>(10);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAddPlayer = (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = nameInput.trim();
    if (!clean) return;

    if (players.some((p) => p.name.trim().toLowerCase() === clean.toLowerCase())) {
      setErrorMsg(`"${clean}" já está na mesa.`);
      return;
    }

    const existingInCatalog = savedPlayers.find(
      (sp) => sp.name.trim().toLowerCase() === clean.toLowerCase()
    );

    const assigned = pickUniqueAvatarAndColor(players);
    const newPlayer: PlayerProfile = {
      id: existingInCatalog?.id ?? `temp-${Date.now()}-${Math.random()}`,
      name: clean,
      avatarId: assigned.avatarId,
      colorHex: assigned.colorHex,
    };

    setPlayers((prev) => [...prev, newPlayer]);
    setNameInput('');
    setErrorMsg(null);
  };

  const handleQuickAddSaved = (saved: PlayerProfile) => {
    if (players.some((p) => p.name.trim().toLowerCase() === saved.name.trim().toLowerCase())) {
      return;
    }

    const assigned = pickUniqueAvatarAndColor(players);
    setPlayers((prev) => [
      ...prev,
      {
        ...saved,
        avatarId: assigned.avatarId,
        colorHex: assigned.colorHex,
      },
    ]);
    setErrorMsg(null);
  };

  const removePlayer = (idx: number) => {
    setPlayers((prev) => prev.filter((_, i) => i !== idx));
  };

  const activeThemesCount = themes.filter((t) => t.isActive).length;

  const availableQuickSaved = savedPlayers.filter(
    (sp) => !players.some((p) => p.name.trim().toLowerCase() === sp.name.trim().toLowerCase())
  );

  const handleStart = async () => {
    if (players.length < 2) {
      setErrorMsg('Adicione pelo menos 2 jogadores.');
      return;
    }
    if (activeThemesCount === 0) {
      setErrorMsg('Nenhum tema ativo disponível.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onStartMatch({
        players,
        totalRounds,
        timerSeconds,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <h1 className="title-impact" style={{ margin: 0, fontSize: '2rem', color: '#0131CD' }}>
          Configurar Partida
        </h1>

        <button
          type="button"
          className="doodle-btn doodle-btn-white doodle-btn-sm"
          onClick={onCancel}
        >
          Voltar
        </button>
      </div>

      {/* JOGADORES */}
      <section className="sticker-card" style={{ padding: 20, background: '#FCFDF7' }}>
        <h2
          style={{
            margin: '0 0 14px',
            fontSize: '1.18rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Users size={20} color="#0131CD" />
          Jogadores ({players.length})
        </h2>

        <form
          onSubmit={handleAddPlayer}
          style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}
        >
          <input
            type="text"
            id="input-player-name"
            className="doodle-input"
            style={{ flex: '1 1 220px' }}
            placeholder="Nome do jogador"
            maxLength={24}
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
          />
          <button
            type="submit"
            id="btn-add-player"
            className="doodle-btn doodle-btn-lime"
          >
            <UserPlus size={18} />
            Adicionar
          </button>
        </form>

        {errorMsg && (
          <div
            style={{
              marginBottom: 12,
              padding: '9px 12px',
              borderRadius: 10,
              background: '#FFE5EA',
              border: '2px solid #FF3358',
              fontWeight: 700,
              fontSize: '0.9rem',
            }}
          >
            {errorMsg}
          </div>
        )}

        {players.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
              gap: 12,
            }}
          >
            {players.map((p, idx) => (
              <div
                key={`${p.name}-${idx}`}
                className="sticker-card-ink anim-pop"
                style={{
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  background: '#FFFFFF',
                }}
              >
                <DoodleAvatar avatarId={p.avatarId} colorHex={p.colorHex} size={46} />

                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontWeight: 800,
                    fontSize: '1.05rem',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {p.name}
                </div>

                <button
                  type="button"
                  onClick={() => removePlayer(idx)}
                  aria-label={`Remover ${p.name}`}
                  style={{
                    background: '#FFE5EA',
                    border: '2px solid #0C1538',
                    borderRadius: 8,
                    width: 28,
                    height: 28,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {availableQuickSaved.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div
              style={{
                fontSize: '0.82rem',
                fontWeight: 800,
                color: '#0131CD',
                marginBottom: 8,
                textTransform: 'uppercase',
              }}
            >
              Salvos:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {availableQuickSaved.slice(0, 14).map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  className="doodle-btn doodle-btn-white doodle-btn-sm"
                  style={{ borderRadius: 999, padding: '5px 12px 5px 8px' }}
                  onClick={() => handleQuickAddSaved(sp)}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 99,
                      background: sp.colorHex,
                      border: '2px solid #0C1538',
                      display: 'inline-block',
                    }}
                  />
                  + {sp.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* RODADAS E TEMPO (PRESETS FIXOS) */}
      <div className="grid-2-cols">
        <section className="sticker-card" style={{ padding: 20, background: '#FFFFFF' }}>
          <h2
            style={{
              margin: '0 0 14px',
              fontSize: '1.12rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Hash size={19} color="#0131CD" />
            Rodadas
          </h2>

          <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
            {ROUND_PRESETS.map((n) => (
              <button
                key={n}
                type="button"
                className={`doodle-btn ${
                  totalRounds === n ? 'doodle-btn-lime' : 'doodle-btn-white'
                }`}
                style={{ minWidth: 56 }}
                onClick={() => setTotalRounds(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </section>

        <section className="sticker-card" style={{ padding: 20, background: '#FFFFFF' }}>
          <h2
            style={{
              margin: '0 0 14px',
              fontSize: '1.12rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Clock size={19} color="#0131CD" />
            Tempo
          </h2>

          <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
            {TIMER_PRESETS.map((s) => (
              <button
                key={s}
                type="button"
                className={`doodle-btn ${
                  timerSeconds === s ? 'doodle-btn-lime' : 'doodle-btn-white'
                }`}
                style={{ minWidth: 64 }}
                onClick={() => setTimerSeconds(s)}
              >
                {s}s
              </button>
            ))}
          </div>
        </section>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
        <button
          type="button"
          id="btn-start-match"
          className="doodle-btn doodle-btn-lime doodle-btn-lg"
          style={{ minWidth: 280 }}
          disabled={submitting}
          onClick={handleStart}
        >
          <Play size={22} fill="currentColor" />
          {submitting ? 'Iniciando...' : 'Começar Partida'}
        </button>
      </div>
    </div>
  );
};
