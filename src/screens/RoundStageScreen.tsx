import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Shuffle,
  Play,
  Pause,
  SkipForward,
  Crown,
  ThumbsDown,
  Check,
  Undo2,
  Flag,
  Plus,
  BarChart2,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DoodleAvatar } from '../components/doodle/DoodleAvatar';
import { drawThemeAndLetter, rankMatchWinners } from '../engine/gameLogic';
import type { MatchSession, RoundPhase, ThemeItem } from '../types/game';

interface RoundStageScreenProps {
  match: MatchSession;
  themes: ThemeItem[];
  onSubmitRound: (payload: {
    themeId: string | null;
    themeTitle: string;
    letter: string;
    bestPlayerId: string;
    worstPlayerId: string;
  }) => Promise<void>;
  onUndoLastRound: () => Promise<void>;
  onFinishEarly: () => Promise<void>;
}

export const RoundStageScreen: React.FC<RoundStageScreenProps> = ({
  match,
  themes,
  onSubmitRound,
  onUndoLastRound,
  onFinishEarly,
}) => {
  const [phase, setPhase] = useState<RoundPhase>('draw');
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [drawnTheme, setDrawnTheme] = useState<ThemeItem | null>(null);
  const [drawnLetter, setDrawnLetter] = useState<string>('?');

  // Timer state
  const [secondsLeft, setSecondsLeft] = useState<number>(match.timerSeconds);
  const [totalDuration, setTotalDuration] = useState<number>(match.timerSeconds);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [timeExpiredFlash, setTimeExpiredFlash] = useState<boolean>(false);

  // Judgment state
  const [bestPlayerId, setBestPlayerId] = useState<string | null>(null);
  const [worstPlayerId, setWorstPlayerId] = useState<string | null>(null);
  const [savingRound, setSavingRound] = useState<boolean>(false);
  const [showScoreboard, setShowScoreboard] = useState<boolean>(false);

  const spinIntervalRef = useRef<number | null>(null);
  const spinTimeoutRef = useRef<number | null>(null);

  const filteredThemes = useMemo(() => {
    const byCategory = themes.filter(
      (t) => t.isActive && match.selectedCategories.includes(t.category)
    );
    return byCategory.length > 0 ? byCategory : themes.filter((t) => t.isActive);
  }, [themes, match.selectedCategories]);

  const startSpinTimers = (target: { theme: ThemeItem; letter: string }) => {
    if (spinIntervalRef.current) window.clearInterval(spinIntervalRef.current);
    if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);

    const pool = filteredThemes.length > 0 ? filteredThemes : themes;

    spinIntervalRef.current = window.setInterval(() => {
      const randTheme = pool[Math.floor(Math.random() * pool.length)];
      const randLetter =
        match.allowedLetters[Math.floor(Math.random() * match.allowedLetters.length)];
      setDrawnTheme(randTheme);
      setDrawnLetter(randLetter);
      soundEngine.playRouletteTick();
    }, 75);

    spinTimeoutRef.current = window.setTimeout(() => {
      if (spinIntervalRef.current) window.clearInterval(spinIntervalRef.current);
      setDrawnTheme(target.theme);
      setDrawnLetter(target.letter);
      setIsSpinning(false);
      soundEngine.playLockIn();
    }, 780);
  };

  const runDrawAnimation = (excludeCurrent?: { themeId?: string | null; letter?: string }) => {
    setPhase('draw');
    setIsSpinning(true);
    setBestPlayerId(null);
    setWorstPlayerId(null);
    setTimeExpiredFlash(false);

    const target = drawThemeAndLetter(
      filteredThemes,
      match.allowedLetters,
      match.rounds,
      excludeCurrent
    );
    startSpinTimers(target);
  };

  // Start draw on mount (component is keyed by match.id + match.currentRound)
  useEffect(() => {
    const target = drawThemeAndLetter(
      filteredThemes,
      match.allowedLetters,
      match.rounds
    );
    startSpinTimers(target);
    return () => {
      if (spinIntervalRef.current) window.clearInterval(spinIntervalRef.current);
      if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Countdown tick logic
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

  const handleStartTimer = () => {
    if (isSpinning || !drawnTheme) return;
    setSecondsLeft(match.timerSeconds);
    setTotalDuration(match.timerSeconds);
    setIsPaused(false);
    setTimeExpiredFlash(false);
    setPhase('timer');
    soundEngine.playTimerTick(false);
  };

  const handleSkipToJudgment = () => {
    setTimeExpiredFlash(false);
    setPhase('judgment');
  };

  const handleSelectBest = (playerId: string) => {
    soundEngine.playTopChime();
    setBestPlayerId((prev) => (prev === playerId ? null : playerId));
    if (worstPlayerId === playerId) {
      setWorstPlayerId(null);
    }
  };

  const handleSelectWorst = (playerId: string) => {
    soundEngine.playFlopSlide();
    setWorstPlayerId((prev) => (prev === playerId ? null : playerId));
    if (bestPlayerId === playerId) {
      setBestPlayerId(null);
    }
  };

  const handleConfirmRound = async () => {
    if (!bestPlayerId || !worstPlayerId || !drawnTheme) return;
    setSavingRound(true);
    try {
      await onSubmitRound({
        themeId: drawnTheme.id,
        themeTitle: drawnTheme.title,
        letter: drawnLetter,
        bestPlayerId,
        worstPlayerId,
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
              fontFamily: 'var(--font-display)',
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
          {match.rounds.length > 0 && phase !== 'timer' && (
            <button
              type="button"
              className="doodle-btn doodle-btn-white doodle-btn-sm"
              onClick={onUndoLastRound}
              title="Desfazer a última rodada registrada"
            >
              <Undo2 size={15} />
              Desfazer Anterior
            </button>
          )}
          <button
            type="button"
            className="doodle-btn doodle-btn-white doodle-btn-sm"
            onClick={onFinishEarly}
            title="Encerrar partida e abrir pódio agora"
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
          padding: phase === 'judgment' ? '8px 12px' : '16px 12px',
          background: '#E7EEFC',
          border: '3px solid #0C1538',
          borderRadius: 20,
          boxShadow: '6px 6px 0 #0131CD',
          position: 'relative',
        }}
      >
        {drawnTheme && (
          <span
            style={{
              background: '#FFFFFF',
              border: '2px solid #0C1538',
              borderRadius: 999,
              padding: '3px 12px',
              fontSize: '0.78rem',
              fontWeight: 800,
              color: '#0131CD',
              textTransform: 'uppercase',
            }}
          >
            {drawnTheme.category}
          </span>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            flexWrap: 'wrap',
            textAlign: 'center',
            width: '100%',
          }}
        >
          <div style={{ maxWidth: 620 }}>
            <div
              className="hand-note"
              style={{ fontSize: '1.1rem', color: '#0131CD', marginBottom: 4 }}
            >
              Tema da Rodada:
            </div>
            <h1
              className="title-impact"
              style={{
                margin: 0,
                fontSize:
                  phase === 'judgment'
                    ? 'clamp(1.35rem, 3vw, 1.95rem)'
                    : 'clamp(1.7rem, 4.2vw, 2.75rem)',
                color: '#0C1538',
                lineHeight: 1.08,
              }}
            >
              {drawnTheme?.title ?? 'Sorteando...'}
            </h1>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span className="hand-note" style={{ fontSize: '0.98rem', color: '#0131CD' }}>
              COM A LETRA
            </span>
            <div
              className={!isSpinning ? 'anim-pop' : ''}
              style={{
                width: phase === 'judgment' ? 76 : 108,
                height: phase === 'judgment' ? 76 : 108,
                background: '#B9FC01',
                color: '#0131CD',
                border: '4px solid #0C1538',
                borderRadius: 18,
                boxShadow: '6px 6px 0 #0C1538',
                fontFamily: 'var(--font-display)',
                fontSize: phase === 'judgment' ? '2.7rem' : '4.2rem',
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
      </div>

      {/* ==================== FASE 1: SORTEIO ==================== */}
      {phase === 'draw' && (
        <div
          className="anim-pop"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
            padding: '12px 0 4px',
          }}
        >
          <p
            style={{
              margin: 0,
              textAlign: 'center',
              fontSize: '1.06rem',
              fontWeight: 700,
              color: 'var(--ink-muted)',
              maxWidth: 540,
            }}
          >
            {isSpinning
              ? 'Girando a roleta de combinações...'
              : 'Todo mundo leu o tema e a letra? Clique em VALENDO para soltar o cronômetro!'}
          </p>

          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              id="btn-reroll-prompt"
              className="doodle-btn doodle-btn-white doodle-btn-lg"
              disabled={isSpinning}
              onClick={() =>
                runDrawAnimation({ themeId: drawnTheme?.id, letter: drawnLetter })
              }
            >
              <Shuffle size={20} />
              Re-sortear
            </button>

            <button
              type="button"
              id="btn-start-timer"
              className="doodle-btn doodle-btn-lime doodle-btn-lg"
              style={{ minWidth: 250 }}
              disabled={isSpinning}
              onClick={handleStartTimer}
            >
              <Play size={22} fill="currentColor" />
              VALENDO! ({match.timerSeconds}s)
            </button>
          </div>
        </div>
      )}

      {/* ==================== FASE 2: CRONÔMETRO ==================== */}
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
              border: '4px solid #0C1538',
              background: timeExpiredFlash
                ? '#FF3358'
                : isUrgent
                  ? '#FFE5EA'
                  : '#FFFFFF',
              boxShadow: '7px 7px 0 #0C1538',
              textAlign: 'center',
            }}
          >
            {timeExpiredFlash ? (
              <div
                className="title-impact"
                style={{ fontSize: 'clamp(2rem, 6vw, 3rem)', color: '#FFFFFF' }}
              >
                TEMPO ESGOTADO!
              </div>
            ) : (
              <>
                <div
                  className="title-impact"
                  style={{
                    fontSize: 'clamp(3.8rem, 10vw, 5.6rem)',
                    color: isUrgent ? '#FF3358' : '#0131CD',
                    lineHeight: 0.95,
                  }}
                >
                  {secondsLeft}s
                </div>

                {/* Barra de progresso visual */}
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

          <div
            className="highlight-marker"
            style={{ fontSize: '0.96rem', fontWeight: 800, textAlign: 'center' }}
          >
            FALEM EM VOZ ALTA SEM ORDEM FIXA — NÃO VALE REPETIR!
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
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
              style={{ margin: '0 0 6px', fontSize: '1.5rem', color: '#0131CD' }}
            >
              Hora do Julgamento!
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-muted)', fontWeight: 600 }}>
              Discutam na mesa e marquem quem mandou a{' '}
              <strong style={{ color: '#0131CD' }}>MELHOR (+1)</strong> e quem foi a{' '}
              <strong style={{ color: '#FF3358' }}>PIOR (-1)</strong> resposta:
            </p>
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
              const isBest = bestPlayerId === p.playerId;
              const isWorst = worstPlayerId === p.playerId;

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
              id="btn-confirm-round"
              className="doodle-btn doodle-btn-blue doodle-btn-lg"
              style={{ minWidth: 280 }}
              disabled={!bestPlayerId || !worstPlayerId || savingRound}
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
