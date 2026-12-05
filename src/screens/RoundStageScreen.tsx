import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Shuffle,
  Play,
  Pause,
  SkipForward,
  Crown,
  ThumbsDown,
  Check,
  RotateCcw,
  Flag,
  Plus,
  BarChart2,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DoodleAvatar } from '../components/doodle/DoodleAvatar';
import { PLAYABLE_ALPHABET } from '../engine/comboIntelligence';
import { drawThemeAndLetter, rankMatchWinners } from '../engine/gameLogic';
import type { MatchSession, RoundPhase, ThemeItem } from '../types/game';

interface RoundStageScreenProps {
  match: MatchSession;
  themes: ThemeItem[];
  onSubmitRound: (payload: {
    themeId: string | null;
    themeTitle: string;
    letter: string;
    bestPlayerIds: string[];
    worstPlayerIds: string[];
  }) => Promise<void>;
  onFinishEarly: () => Promise<void>;
}

const PREP_SECONDS = 3;

export const RoundStageScreen: React.FC<RoundStageScreenProps> = ({
  match,
  themes,
  onSubmitRound,
  onFinishEarly,
}) => {
  const [phase, setPhase] = useState<RoundPhase>('draw');
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [prepLeft, setPrepLeft] = useState<number>(PREP_SECONDS);
  const [drawnTheme, setDrawnTheme] = useState<ThemeItem | null>(null);
  const [drawnLetter, setDrawnLetter] = useState<string>('?');

  // Timer state
  const [secondsLeft, setSecondsLeft] = useState<number>(match.timerSeconds);
  const [totalDuration, setTotalDuration] = useState<number>(match.timerSeconds);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [timeExpiredFlash, setTimeExpiredFlash] = useState<boolean>(false);

  // Judgment state (permite múltiplos TOPs e múltiplos FLOPs na mesma rodada)
  const [bestPlayerIds, setBestPlayerIds] = useState<string[]>([]);
  const [worstPlayerIds, setWorstPlayerIds] = useState<string[]>([]);
  const [savingRound, setSavingRound] = useState<boolean>(false);
  const [showScoreboard, setShowScoreboard] = useState<boolean>(false);

  const spinIntervalRef = useRef<number | null>(null);
  const spinTimeoutRef = useRef<number | null>(null);

  const filteredThemes = useMemo(() => {
    const active = themes.filter((t) => t.isActive);
    return active.length > 0 ? active : themes;
  }, [themes]);

  const playableLetters = useMemo(() => {
    const allowedSet = new Set(PLAYABLE_ALPHABET);
    const filtered = match.allowedLetters.filter((l) => allowedSet.has(l));
    return filtered.length > 0 ? filtered : PLAYABLE_ALPHABET;
  }, [match.allowedLetters]);

  const startSpinTimers = (target: { theme: ThemeItem; letter: string }) => {
    if (spinIntervalRef.current) window.clearInterval(spinIntervalRef.current);
    if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);

    const pool = filteredThemes.length > 0 ? filteredThemes : themes;

    spinIntervalRef.current = window.setInterval(() => {
      const randTheme = pool[Math.floor(Math.random() * pool.length)];
      const randLetter = playableLetters[Math.floor(Math.random() * playableLetters.length)];
      setDrawnTheme(randTheme);
      setDrawnLetter(randLetter);
      soundEngine.playRouletteTick();
    }, 70);

    spinTimeoutRef.current = window.setTimeout(() => {
      if (spinIntervalRef.current) window.clearInterval(spinIntervalRef.current);
      setDrawnTheme(target.theme);
      setDrawnLetter(target.letter);
      setIsSpinning(false);
      setPrepLeft(PREP_SECONDS);
      soundEngine.playLockIn();
      soundEngine.playPrepBeep(3);
    }, 650);
  };

  const runDrawAnimation = (excludeCurrent?: { themeId?: string | null; letter?: string }) => {
    setPhase('draw');
    setIsSpinning(true);
    setPrepLeft(PREP_SECONDS);
    setBestPlayerIds([]);
    setWorstPlayerIds([]);
    setTimeExpiredFlash(false);

    const target = drawThemeAndLetter(
      filteredThemes,
      playableLetters,
      match.rounds,
      excludeCurrent
    );
    startSpinTimers(target);
  };

  // Refazer a rodada atual mantendo o mesmo tema/letra e reiniciando a contagem de 3s -> cronômetro
  const handleRedoCurrentRound = () => {
    if (!drawnTheme) {
      runDrawAnimation();
      return;
    }
    if (spinIntervalRef.current) window.clearInterval(spinIntervalRef.current);
    if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);
    setPhase('draw');
    setIsSpinning(false);
    setPrepLeft(PREP_SECONDS);
    setIsPaused(false);
    setTimeExpiredFlash(false);
    setBestPlayerIds([]);
    setWorstPlayerIds([]);
    soundEngine.playPrepBeep(3);
  };

  // Inicia o sorteio automaticamente ao montar a rodada
  useEffect(() => {
    const target = drawThemeAndLetter(
      filteredThemes,
      playableLetters,
      match.rounds
    );
    startSpinTimers(target);
    return () => {
      if (spinIntervalRef.current) window.clearInterval(spinIntervalRef.current);
      if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Contagem preparatória automática de 3s -> dispara o cronômetro principal sem botão de Start
  useEffect(() => {
    if (phase !== 'draw' || isSpinning) return;

    const prepTimer = window.setInterval(() => {
      setPrepLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(prepTimer);
          setSecondsLeft(match.timerSeconds);
          setTotalDuration(match.timerSeconds);
          setIsPaused(false);
          setTimeExpiredFlash(false);
          setPhase('timer');
          soundEngine.playStartBurst();
          return 0;
        }
        const next = prev - 1;
        if (next === 2 || next === 1) {
          soundEngine.playPrepBeep(next);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(prepTimer);
  }, [phase, isSpinning, match.timerSeconds]);

  // Contagem regressiva principal da rodada
  useEffect(() => {
    if (phase !== 'timer' || isPaused || timeExpiredFlash) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          soundEngine.playBuzzer();
          setTimeExpiredFlash(true);
          window.setTimeout(() => {
            setTimeExpiredFlash(false);
            setPhase('judgment');
          }, 850);
          return 0;
        }
        const next = prev - 1;
        soundEngine.playTimerTick(next <= 3);
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, isPaused, timeExpiredFlash]);

  const handleSkipToJudgment = () => {
    setTimeExpiredFlash(false);
    setPhase('judgment');
  };

  const handleSelectBest = (playerId: string) => {
    soundEngine.playTopChime();
    setBestPlayerIds((prev) =>
      prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]
    );
    setWorstPlayerIds((prev) => prev.filter((id) => id !== playerId));
  };

  const handleSelectWorst = (playerId: string) => {
    soundEngine.playFlopSlide();
    setWorstPlayerIds((prev) =>
      prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]
    );
    setBestPlayerIds((prev) => prev.filter((id) => id !== playerId));
  };

  const canConfirmRound =
    Boolean(drawnTheme) && (bestPlayerIds.length >= 1 || worstPlayerIds.length >= 1);

  const handleConfirmRound = async () => {
    if (!canConfirmRound || !drawnTheme) return;
    setSavingRound(true);
    try {
      await onSubmitRound({
        themeId: drawnTheme.id,
        themeTitle: drawnTheme.title,
        letter: drawnLetter,
        bestPlayerIds,
        worstPlayerIds,
      });
    } finally {
      setSavingRound(false);
    }
  };

  const rankedPlayers = useMemo(() => rankMatchWinners(match.players), [match.players]);
  const progressPct = totalDuration > 0 ? Math.max(0, (secondsLeft / totalDuration) * 100) : 0;
  const isUrgent = phase === 'timer' && secondsLeft <= 3 && secondsLeft > 0;
  const isFinalRound = match.currentRound >= match.totalRounds;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Barra superior da rodada */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          borderBottom: '2.5px dashed rgba(1, 49, 205, 0.25)',
          paddingBottom: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span
            style={{
              background: '#0131CD',
              color: '#FFFFFF',
              fontFamily: 'var(--font-round)',
              fontWeight: 700,
              fontSize: '0.95rem',
              padding: '6px 14px',
              borderRadius: 999,
              border: '2.5px solid #0C1538',
              boxShadow: '2px 2px 0 #0C1538',
            }}
          >
            RODADA {match.currentRound} / {match.totalRounds}
          </span>

          <button
            type="button"
            className="doodle-btn doodle-btn-white doodle-btn-sm"
            onClick={() => setShowScoreboard((v) => !v)}
          >
            <BarChart2 size={15} color="#0131CD" />
            {showScoreboard ? 'Ocultar Placar' : 'Placar Parcial'}
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {phase !== 'draw' && (
            <button
              type="button"
              id="btn-redo-round-topbar"
              className="doodle-btn doodle-btn-white doodle-btn-sm"
              onClick={handleRedoCurrentRound}
            >
              <RotateCcw size={15} />
              Refazer Rodada
            </button>
          )}
          <button
            type="button"
            className="doodle-btn doodle-btn-white doodle-btn-sm"
            onClick={onFinishEarly}
          >
            <Flag size={15} color="#FF3358" />
            Ir para Pódio
          </button>
        </div>
      </div>

      {/* Placar parcial colapsável */}
      {showScoreboard && (
        <div
          className="sticker-card anim-pop"
          style={{
            padding: '12px 16px',
            background: '#FCFDF7',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
          }}
        >
          {rankedPlayers.map((p, idx) => (
            <div
              key={p.playerId}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 12px 6px 8px',
                borderRadius: 999,
                background: idx === 0 ? '#E9FFAD' : '#FFFFFF',
                border: '2px solid #0C1538',
                fontWeight: 700,
                fontSize: '0.9rem',
              }}
            >
              <span style={{ color: '#0131CD', fontWeight: 900 }}>#{idx + 1}</span>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 99,
                  background: p.colorHex,
                  border: '1.5px solid #0C1538',
                }}
              />
              <span>{p.name}</span>
              <span
                style={{
                  background: p.score >= 0 ? '#0131CD' : '#FF3358',
                  color: '#FFFFFF',
                  padding: '1px 8px',
                  borderRadius: 999,
                  fontSize: '0.82rem',
                }}
              >
                {p.score > 0 ? `+${p.score}` : p.score}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ==================== BLOCO CENTRAL: TEMA + LETRA ==================== */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          padding: phase === 'judgment' ? '14px 16px' : '22px 18px',
          background: '#E7EEFC',
          border: '3px solid #0C1538',
          borderRadius: 20,
          boxShadow: '6px 6px 0 #0131CD',
          position: 'relative',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 740, width: '100%' }}>
          <h1
            className="title-impact"
            style={{
              margin: 0,
              fontSize:
                phase === 'judgment'
                  ? 'clamp(1.35rem, 3vw, 1.95rem)'
                  : 'clamp(1.65rem, 4vw, 2.65rem)',
              color: '#0C1538',
              lineHeight: 1.1,
            }}
          >
            {drawnTheme?.title ?? '...'}
          </h1>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <span className="hand-note" style={{ fontSize: '0.98rem', color: '#0131CD' }}>
            LETRA
          </span>
          <div
            className={!isSpinning ? 'anim-pop' : ''}
            style={{
              width: phase === 'judgment' ? 74 : 100,
              height: phase === 'judgment' ? 74 : 100,
              background: '#B9FC01',
              color: '#0131CD',
              border: '3.5px solid #0C1538',
              borderRadius: 18,
              boxShadow: '5px 5px 0 #0C1538',
              fontFamily: 'var(--font-round)',
              fontWeight: 700,
              fontSize: phase === 'judgment' ? '2.5rem' : '3.8rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: 'rotate(-3deg)',
            }}
          >
            {drawnLetter}
          </div>
        </div>
      </div>

      {/* ==================== FASE 1: PREPARAÇÃO AUTOMÁTICA (3s) + RE-SORTEAR ==================== */}
      {phase === 'draw' && (
        <div
          className="anim-pop"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            padding: '4px 0',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 22px',
              borderRadius: 999,
              border: '3px solid #0C1538',
              background: '#FFFFFF',
              boxShadow: '4px 4px 0 #0C1538',
              fontFamily: 'var(--font-round)',
              fontWeight: 700,
              fontSize: '1.25rem',
              color: '#0131CD',
            }}
          >
            <span>{isSpinning ? 'Sorteando...' : 'Começa em'}</span>
            {!isSpinning && (
              <span
                style={{
                  background: '#B9FC01',
                  color: '#0131CD',
                  border: '2.5px solid #0C1538',
                  borderRadius: 999,
                  width: 38,
                  height: 38,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.35rem',
                }}
              >
                {prepLeft}
              </span>
            )}
          </div>

          <button
            type="button"
            id="btn-reroll-prompt"
            className="doodle-btn doodle-btn-white"
            disabled={isSpinning}
            onClick={() =>
              runDrawAnimation({ themeId: drawnTheme?.id, letter: drawnLetter })
            }
          >
            <Shuffle size={18} />
            Re-sortear
          </button>
        </div>
      )}

      {/* ==================== FASE 2: CRONÔMETRO AUTOMÁTICO ==================== */}
      {phase === 'timer' && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            padding: '2px 0',
          }}
        >
          <div
            className={isUrgent || timeExpiredFlash ? 'anim-urgent' : ''}
            style={{
              width: '100%',
              maxWidth: 460,
              padding: '16px 22px',
              borderRadius: 22,
              border: '3.5px solid #0C1538',
              background: timeExpiredFlash
                ? '#FF3358'
                : isUrgent
                  ? '#FFE5EA'
                  : '#FFFFFF',
              boxShadow: '6px 6px 0 #0C1538',
              textAlign: 'center',
            }}
          >
            {timeExpiredFlash ? (
              <div
                className="title-impact"
                style={{ fontSize: 'clamp(2rem, 6vw, 2.9rem)', color: '#FFFFFF' }}
              >
                TEMPO ESGOTADO!
              </div>
            ) : (
              <>
                <div
                  className="title-impact"
                  style={{
                    fontSize: 'clamp(3.6rem, 9vw, 5.2rem)',
                    color: isUrgent ? '#FF3358' : '#0131CD',
                    lineHeight: 0.95,
                  }}
                >
                  {secondsLeft}s
                </div>

                <div
                  style={{
                    marginTop: 12,
                    width: '100%',
                    height: 16,
                    borderRadius: 999,
                    background: '#E7EEFC',
                    border: '2.5px solid #0C1538',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${progressPct}%`,
                      height: '100%',
                      background: isUrgent ? '#FF3358' : '#B9FC01',
                      transition: 'width 0.3s linear, background-color 0.2s ease',
                    }}
                  />
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              className="doodle-btn doodle-btn-white"
              disabled={timeExpiredFlash}
              onClick={() =>
                runDrawAnimation({ themeId: drawnTheme?.id, letter: drawnLetter })
              }
            >
              <Shuffle size={18} />
              Re-sortear
            </button>

            <button
              type="button"
              className="doodle-btn doodle-btn-white"
              onClick={() => setIsPaused((p) => !p)}
              disabled={timeExpiredFlash}
            >
              {isPaused ? <Play size={18} /> : <Pause size={18} />}
              {isPaused ? 'Retomar' : 'Pausar'}
            </button>

            <button
              type="button"
              className="doodle-btn doodle-btn-white"
              onClick={() => {
                setSecondsLeft((s) => s + 5);
                setTotalDuration((t) => Math.max(t, secondsLeft + 5));
              }}
              disabled={timeExpiredFlash}
            >
              <Plus size={18} />
              +5s
            </button>

            <button
              type="button"
              id="btn-skip-to-judgment"
              className="doodle-btn doodle-btn-blue"
              onClick={handleSkipToJudgment}
            >
              <SkipForward size={18} />
              Encerrar e Julgar
            </button>
          </div>
        </div>
      )}

      {/* ==================== FASE 3: JULGAMENTO DO GRUPO ==================== */}
      {phase === 'judgment' && (
        <div
          className="anim-pop"
          style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 6 }}
        >
          <div style={{ textAlign: 'center' }}>
            <h2
              className="title-impact"
              style={{ margin: 0, fontSize: '1.5rem', color: '#0131CD' }}
            >
              Julgamento
            </h2>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 14,
            }}
          >
            {match.players.map((p) => {
              const isBest = bestPlayerIds.includes(p.playerId);
              const isWorst = worstPlayerIds.includes(p.playerId);

              return (
                <div
                  key={p.playerId}
                  className="sticker-card-ink"
                  style={{
                    flex: '1 1 225px',
                    maxWidth: 275,
                    padding: 14,
                    background: isBest
                      ? '#F1FFC4'
                      : isWorst
                        ? '#FFE5EA'
                        : '#FFFFFF',
                    borderColor: isBest
                      ? '#0131CD'
                      : isWorst
                        ? '#FF3358'
                        : '#0C1538',
                    boxShadow: isBest
                      ? '6px 6px 0 #0131CD'
                      : isWorst
                        ? '6px 6px 0 #FF3358'
                        : '4px 4px 0 #0C1538',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    transform: isBest || isWorst ? 'translateY(-2px)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <DoodleAvatar avatarId={p.avatarId} colorHex={p.colorHex} size={46} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 800,
                          fontSize: '1.05rem',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {p.name}
                      </div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                        Atual: {p.score > 0 ? `+${p.score}` : p.score} pts
                        {isBest && (
                          <span style={{ color: '#0131CD', marginLeft: 6, fontWeight: 900 }}>
                            → +1!
                          </span>
                        )}
                        {isWorst && (
                          <span style={{ color: '#FF3358', marginLeft: 6, fontWeight: 900 }}>
                            → -1!
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className={`doodle-btn doodle-btn-sm ${
                        isBest ? 'doodle-btn-lime' : 'doodle-btn-white'
                      }`}
                      style={{ flex: 1, whiteSpace: 'nowrap', padding: '8px 6px', fontSize: '0.82rem' }}
                      onClick={() => handleSelectBest(p.playerId)}
                    >
                      <Crown size={14} />
                      TOP (+1)
                    </button>

                    <button
                      type="button"
                      className={`doodle-btn doodle-btn-sm ${
                        isWorst ? 'doodle-btn-red' : 'doodle-btn-white'
                      }`}
                      style={{ flex: 1, whiteSpace: 'nowrap', padding: '8px 6px', fontSize: '0.82rem' }}
                      onClick={() => handleSelectWorst(p.playerId)}
                    >
                      <ThumbsDown size={14} />
                      FLOP (-1)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
              marginTop: 6,
            }}
          >
            <button
              type="button"
              id="btn-redo-round"
              className="doodle-btn doodle-btn-white doodle-btn-lg"
              disabled={savingRound}
              onClick={handleRedoCurrentRound}
            >
              <RotateCcw size={20} />
              Refazer Rodada
            </button>

            <button
              type="button"
              id="btn-confirm-round"
              className="doodle-btn doodle-btn-blue doodle-btn-lg"
              style={{ minWidth: 260 }}
              disabled={!canConfirmRound || savingRound}
              onClick={handleConfirmRound}
            >
              <Check size={22} />
              {savingRound
                ? 'Salvando...'
                : isFinalRound
                  ? 'Finalizar e Abrir Pódio!'
                  : `Confirmar Rodada ${match.currentRound}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
