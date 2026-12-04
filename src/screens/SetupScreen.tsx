import React, { useState } from 'react';
import { UserPlus, X, Play, Users, Clock, Layers } from 'lucide-react';
import { DoodleAvatar } from '../components/doodle/DoodleAvatar';
import { pickUniqueAvatarAndColor } from '../data/avatars';
import { THEME_CATEGORIES } from '../data/seedThemes';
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
  const [useHardLetters, setUseHardLetters] = useState<boolean>(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    ...THEME_CATEGORIES,
  ]);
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

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) => {
      if (prev.includes(cat)) {
        if (prev.length === 1) return prev;
        return prev.filter((c) => c !== cat);
      }
      return [...prev, cat];
    });
  };

  const availableThemesCount = themes.filter(
    (t) => t.isActive && selectedCategories.includes(t.category)
  ).length;

  const availableQuickSaved = savedPlayers.filter(
    (sp) => !players.some((p) => p.name.trim().toLowerCase() === sp.name.trim().toLowerCase())
  );

  const handleStart = async () => {
    if (players.length < 2) {
      setErrorMsg('Adicione pelo menos 2 jogadores.');
      return;
    }
    if (availableThemesCount === 0) {
      setErrorMsg('Selecione pelo menos 1 categoria com temas ativos.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onStartMatch({
        players,
        totalRounds: Math.max(1, Math.min(50, totalRounds)),
        timerSeconds: Math.max(5, Math.min(90, timerSeconds)),
        useHardLetters,
        selectedCategories,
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

      {/* CONFIGURAÇÕES DA PARTIDA */}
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
            <Clock size={19} color="#0131CD" />
            Rodadas &amp; Cronômetro
          </h2>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.94rem' }}>
              Rodadas: <span style={{ color: '#0131CD' }}>{totalRounds}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              {[5, 8, 10, 15].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`doodle-btn doodle-btn-sm ${
                    totalRounds === n ? 'doodle-btn-lime' : 'doodle-btn-white'
                  }`}
                  onClick={() => setTotalRounds(n)}
                >
                  {n}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={50}
                className="doodle-input"
                style={{ width: 82, padding: '6px 10px', textAlign: 'center' }}
                value={totalRounds}
                onChange={(e) => setTotalRounds(Number(e.target.value) || 1)}
                aria-label="Rodadas personalizadas"
              />
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.94rem' }}>
              Tempo: <span style={{ color: '#0131CD' }}>{timerSeconds}s</span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              {[10, 15, 20, 30].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`doodle-btn doodle-btn-sm ${
                    timerSeconds === s ? 'doodle-btn-lime' : 'doodle-btn-white'
                  }`}
                  onClick={() => setTimerSeconds(s)}
                >
                  {s}s
                </button>
              ))}
              <input
                type="number"
                min={5}
                max={90}
                className="doodle-input"
                style={{ width: 82, padding: '6px 10px', textAlign: 'center' }}
                value={timerSeconds}
                onChange={(e) => setTimerSeconds(Number(e.target.value) || 5)}
                aria-label="Segundos personalizados"
              />
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.94rem' }}>
              Letras:
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`doodle-btn doodle-btn-sm ${
                  !useHardLetters ? 'doodle-btn-blue' : 'doodle-btn-white'
                }`}
                onClick={() => setUseHardLetters(false)}
              >
                Padrão
              </button>
              <button
                type="button"
                className={`doodle-btn doodle-btn-sm ${
                  useHardLetters ? 'doodle-btn-blue' : 'doodle-btn-white'
                }`}
                onClick={() => setUseHardLetters(true)}
              >
                A-Z Completo
              </button>
            </div>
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
            <Layers size={19} color="#0131CD" />
            Temas ({availableThemesCount})
          </h2>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
            {THEME_CATEGORIES.map((cat) => {
              const active = selectedCategories.includes(cat);
              const count = themes.filter((t) => t.isActive && t.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`doodle-btn doodle-btn-sm ${
                    active ? 'doodle-btn-lime' : 'doodle-btn-white'
                  }`}
                  onClick={() => toggleCategory(cat)}
                >
                  {cat} ({count})
                </button>
              );
            })}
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
