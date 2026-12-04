import React, { useState } from 'react';
import {
  UserPlus,
  Shuffle,
  Palette,
  X,
  Play,
  Users,
  Clock,
  Layers,
  Sparkles,
} from 'lucide-react';
import { DoodleAvatar } from '../components/doodle/DoodleAvatar';
import {
  PLAYER_COLORS,
  POP_AVATARS,
  pickUniqueAvatarAndColor,
} from '../data/avatars';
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
      setErrorMsg(`Já existe um jogador chamado "${clean}" nessa partida.`);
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

    // Preserve saved avatar/color unless already taken in this match
    const colorTaken = players.some((p) => p.colorHex === saved.colorHex);
    const avatarTaken = players.some((p) => p.avatarId === saved.avatarId);
    const fallback = pickUniqueAvatarAndColor(players);

    setPlayers((prev) => [
      ...prev,
      {
        ...saved,
        avatarId: avatarTaken ? fallback.avatarId : saved.avatarId,
        colorHex: colorTaken ? fallback.colorHex : saved.colorHex,
      },
    ]);
    setErrorMsg(null);
  };

  const cycleAvatar = (idx: number) => {
    setPlayers((prev) =>
      prev.map((p, i) => {
        if (i !== idx) return p;
        const currentIdx = POP_AVATARS.findIndex((a) => a.id === p.avatarId);
        const next = POP_AVATARS[(currentIdx + 1) % POP_AVATARS.length];
        return { ...p, avatarId: next.id };
      })
    );
  };

  const cycleColor = (idx: number) => {
    setPlayers((prev) =>
      prev.map((p, i) => {
        if (i !== idx) return p;
        const currentIdx = PLAYER_COLORS.findIndex((c) => c === p.colorHex);
        const next = PLAYER_COLORS[(currentIdx + 1) % PLAYER_COLORS.length];
        return { ...p, colorHex: next };
      })
    );
  };

  const removePlayer = (idx: number) => {
    setPlayers((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) => {
      if (prev.includes(cat)) {
        if (prev.length === 1) return prev; // manter pelo menos 1 categoria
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
      setErrorMsg('Adicione pelo menos 2 jogadores para iniciar a partida.');
      return;
    }
    if (availableThemesCount === 0) {
      setErrorMsg('Nenhum tema ativo nas categorias selecionadas!');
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <span className="highlight-marker" style={{ fontWeight: 800, fontSize: '0.82rem' }}>
            ADMINISTRAÇÃO DA PARTIDA
          </span>
          <h1 className="title-impact" style={{ margin: '8px 0 4px', fontSize: '2rem', color: '#0131CD' }}>
            Montar Mesa
          </h1>
          <p style={{ margin: 0, color: 'var(--ink-muted)', fontWeight: 600 }}>
            Só digite os nomes — o jogo sorteia ícones pop e cores exclusivas na hora!
          </p>
        </div>

        <button
          type="button"
          className="doodle-btn doodle-btn-white doodle-btn-sm"
          onClick={onCancel}
        >
          Voltar
        </button>
      </div>

      {/* SEÇÃO 1: JOGADORES */}
      <section className="sticker-card" style={{ padding: 20, background: '#FCFDF7' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: '1.2rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Users size={20} color="#0131CD" />
            Jogadores ({players.length})
          </h2>
          <span className="hand-note" style={{ color: '#0131CD', fontSize: '1rem' }}>
            Clique no ícone ou cor para trocar!
          </span>
        </div>

        <form
          onSubmit={handleAddPlayer}
          style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}
        >
          <input
            type="text"
            id="input-player-name"
            className="doodle-input"
            style={{ flex: '1 1 220px' }}
            placeholder="Nome do jogador (ex: Lucas)"
            maxLength={24}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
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

        {/* Lista de jogadores na partida */}
        {players.length === 0 ? (
          <div
            style={{
              padding: '22px 16px',
              border: '2.5px dashed #0131CD',
              borderRadius: 14,
              textAlign: 'center',
              color: 'var(--ink-muted)',
              fontWeight: 600,
              background: '#FFFFFF',
            }}
          >
            Nenhum jogador na mesa ainda. Digite os nomes acima para começar a zoeira!
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(205px, 1fr))',
              gap: 14,
            }}
          >
            {players.map((p, idx) => (
              <div
                key={`${p.name}-${idx}`}
                className="sticker-card-ink anim-pop"
                style={{
                  padding: '12px 12px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  background: '#FFFFFF',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => cycleAvatar(idx)}
                    title="Trocar ícone"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                    }}
                  >
                    <DoodleAvatar avatarId={p.avatarId} colorHex={p.colorHex} size={48} />
                  </button>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: '1.02rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {p.name}
                    </div>
                    <div
                      className="hand-note"
                      style={{
                        fontSize: '0.88rem',
                        color: 'var(--ink-muted)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Jogador #{idx + 1}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removePlayer(idx)}
                    title="Remover jogador"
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
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="doodle-btn doodle-btn-white doodle-btn-sm"
                    style={{ flex: 1, padding: '5px 8px', fontSize: '0.78rem' }}
                    onClick={() => cycleAvatar(idx)}
                  >
                    <Shuffle size={13} />
                    Ícone
                  </button>
                  <button
                    type="button"
                    className="doodle-btn doodle-btn-white doodle-btn-sm"
                    style={{ flex: 1, padding: '5px 8px', fontSize: '0.78rem' }}
                    onClick={() => cycleColor(idx)}
                  >
                    <Palette size={13} />
                    Cor
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Galera salva de partidas anteriores */}
        {availableQuickSaved.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <div
              style={{
                fontSize: '0.85rem',
                fontWeight: 800,
                color: '#0131CD',
                marginBottom: 8,
                textTransform: 'uppercase',
              }}
            >
              Galera Salva (clique para incluir rápido):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {availableQuickSaved.slice(0, 14).map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  className="doodle-btn doodle-btn-white doodle-btn-sm"
                  style={{ borderRadius: 999, padding: '5px 12px 5px 6px' }}
                  onClick={() => handleQuickAddSaved(sp)}
                >
                  <span
                    style={{
                      width: 14,
                      height: 14,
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

      {/* SEÇÃO 2: CONFIGURAÇÕES DA PARTIDA */}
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
              Quantidade de Rodadas: <span style={{ color: '#0131CD' }}>{totalRounds}</span>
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
              Tempo por Rodada: <span style={{ color: '#0131CD' }}>{timerSeconds}s</span>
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
              Letras Permitidas:
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`doodle-btn doodle-btn-sm ${
                  !useHardLetters ? 'doodle-btn-blue' : 'doodle-btn-white'
                }`}
                onClick={() => setUseHardLetters(false)}
              >
                Padrão (sem K, W, X, Y, Z)
              </button>
              <button
                type="button"
                className={`doodle-btn doodle-btn-sm ${
                  useHardLetters ? 'doodle-btn-blue' : 'doodle-btn-white'
                }`}
                onClick={() => setUseHardLetters(true)}
              >
                Alfabeto Completo (A-Z)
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
            Pacotes de Temas
          </h2>

          <p style={{ margin: '0 0 12px', fontSize: '0.9rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
            Escolha quais categorias entram no sorteio ({availableThemesCount} temas ativos selecionados):
          </p>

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

          <div
            className="hand-note"
            style={{
              marginTop: 16,
              padding: '10px 12px',
              borderRadius: 12,
              background: '#E7EEFC',
              border: '2px solid #0131CD',
              fontSize: '0.98rem',
              color: '#0131CD',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Sparkles size={16} />
            Regra: +1 pt pro Melhor, -1 pt pro Pior, 0 pts pro resto!
          </div>
        </section>
      </div>

      {errorMsg && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: '#FFE5EA',
            border: '2.5px solid #FF3358',
            fontWeight: 700,
            color: '#0C1538',
          }}
        >
          {errorMsg}
        </div>
      )}

      {players.length === 2 && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: '#FFF8D6',
            border: '2px solid #0C1538',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          Dica de Game Design: com 2 jogadores dá para jogar, mas com <strong>3 ou mais</strong> fica
          muito mais divertido porque sobra gente no meio sem ganhar nem perder!
        </div>
      )}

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
          {submitting ? 'Preparando Mesa...' : 'Começar Partida!'}
        </button>
      </div>
    </div>
  );
};
