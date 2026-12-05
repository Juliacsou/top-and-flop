import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { Crown, Skull, RotateCcw, Home, ChevronDown, ChevronUp } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DoodleAvatar } from '../components/doodle/DoodleAvatar';
import { pickMatchFlop, rankMatchWinners } from '../engine/gameLogic';
import type { MatchPlayer, MatchSession } from '../types/game';

interface PodiumScreenProps {
  match: MatchSession;
  onRematch: (players: MatchPlayer[]) => void;
  onGoHome: () => void;
}

const RANK_PILL_COLORS = ['#FFD400', '#00D2FF', '#FF6B35'];

export const PodiumScreen: React.FC<PodiumScreenProps> = ({
  match,
  onRematch,
  onGoHome,
}) => {
  const ranked = useMemo(() => rankMatchWinners(match.players), [match.players]);
  const flops = useMemo(() => pickMatchFlop(match.players), [match.players]);
  const [revealStep, setRevealStep] = useState<number>(1);
  const [showRoundsLog, setShowRoundsLog] = useState<boolean>(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setRevealStep(2), 450);
    const t2 = window.setTimeout(() => {
      setRevealStep(3);
      soundEngine.playPodiumFanfare();
      confetti({
        particleCount: 85,
        spread: 78,
        origin: { y: 0.55 },
        colors: ['#0131CD', '#B9FC01', '#FFD400', '#FFFFFF'],
      });
    }, 950);
    const t3 = window.setTimeout(() => {
      setRevealStep(4);
    }, 1650);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [match.id]);

  const topThree = ranked.slice(0, 3);
  const podiumOrder =
    topThree.length === 3
      ? [
          { player: topThree[1], rank: 2, height: 112, stepRequired: 2 },
          { player: topThree[0], rank: 1, height: 152, stepRequired: 3 },
          { player: topThree[2], rank: 3, height: 86, stepRequired: 1 },
        ]
      : topThree.map((player, idx) => ({
          player,
          rank: idx + 1,
          height: idx === 0 ? 148 : 104,
          stepRequired: idx === 0 ? 3 : 2,
        }));

  const playerLookup = useMemo(() => {
    const map = new Map<string, MatchPlayer>();
    match.players.forEach((p) => map.set(p.playerId, p));
    return map;
  }, [match.players]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ textAlign: 'center' }}>
        <span className="highlight-marker" style={{ fontWeight: 800, fontSize: '0.88rem' }}>
          {match.rounds.length} {match.rounds.length === 1 ? 'RODADA' : 'RODADAS'}
        </span>
        <h1
          className="title-skew"
          style={{ margin: '10px 0 0', fontSize: 'clamp(2rem, 5vw, 3rem)' }}
        >
          PÓDIO FINAL
        </h1>
      </div>

      {/* ATO 1: PÓDIO DOS MELHORES */}
      <section className="sticker-card" style={{ padding: '24px 18px 20px', background: '#FCFDF7' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            marginBottom: 22,
          }}
        >
          <Crown size={24} color="#0131CD" fill="#FFD400" />
          <h2 className="title-impact" style={{ margin: 0, fontSize: '1.35rem', color: '#0131CD' }}>
            Melhores da Partida
          </h2>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 16,
            flexWrap: 'wrap',
            minHeight: 250,
          }}
        >
          {podiumOrder.map(({ player, rank, height, stepRequired }) => {
            const visible = revealStep >= stepRequired;
            const pillColor = RANK_PILL_COLORS[rank - 1] ?? '#E7EEFC';
            return (
              <div
                key={player.playerId}
                className={visible ? 'anim-podium' : ''}
                style={{
                  width: 180,
                  opacity: visible ? 1 : 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    background: pillColor,
                    color: '#0C1538',
                    border: '3px solid #0C1538',
                    borderRadius: 999,
                    padding: '2px 18px',
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.15rem',
                    marginBottom: -12,
                    zIndex: 2,
                    boxShadow: '2px 2px 0 #0C1538',
                  }}
                >
                  {rank}º
                </div>

                <div
                  className="sticker-card-ink"
                  style={{
                    width: '100%',
                    padding: '20px 12px 14px',
                    background: rank === 1 ? '#F1FFC4' : '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    textAlign: 'center',
                  }}
                >
                  <DoodleAvatar avatarId={player.avatarId} colorHex={player.colorHex} size={58} />
                  <div
                    style={{
                      fontWeight: 900,
                      fontSize: '1.1rem',
                      maxWidth: '100%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {player.name}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.3rem',
                      color: '#0131CD',
                    }}
                  >
                    {player.score > 0 ? `+${player.score}` : player.score} pts
                  </div>
                  <div className="hand-note" style={{ fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
                    {player.bestCount} TOP • {player.worstCount} FLOP
                  </div>
                </div>

                <div
                  style={{
                    width: '90%',
                    height: Math.round(height * 0.48),
                    background: rank === 1 ? '#B9FC01' : '#0131CD',
                    border: '3px solid #0C1538',
                    borderTop: 'none',
                    borderRadius: '0 0 12px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-display)',
                    color: rank === 1 ? '#0131CD' : '#FFFFFF',
                    fontSize: '1.05rem',
                  }}
                >
                  {rank === 1 ? 'CAMPEÃO' : `${rank}º LUGAR`}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ATO 2: PIOR DA NOITE */}
      {revealStep >= 4 && flops.length > 0 && (
        <section
          className="sticker-card-ink anim-podium"
          style={{
            padding: 22,
            background: '#FFE5EA',
            borderColor: '#0C1538',
            boxShadow: '6px 6px 0 #FF3358',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              marginBottom: 14,
              flexWrap: 'wrap',
            }}
          >
            <Skull size={26} color="#FF3358" />
            <h2 className="title-impact" style={{ margin: 0, fontSize: '1.4rem', color: '#FF3358' }}>
              Pior da Noite
            </h2>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            {flops.map((flop) => (
              <div
                key={flop.playerId}
                className="sticker-card-ink"
                style={{
                  padding: '16px 22px',
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <DoodleAvatar avatarId={flop.avatarId} colorHex={flop.colorHex} size={60} />
                <div>
                  <div
                    style={{
                      display: 'inline-block',
                      background: '#FF3358',
                      color: '#FFFFFF',
                      fontWeight: 900,
                      fontSize: '0.75rem',
                      padding: '2px 8px',
                      borderRadius: 999,
                      marginBottom: 4,
                    }}
                  >
                    FLOP
                  </div>
                  <div style={{ fontWeight: 900, fontSize: '1.28rem' }}>{flop.name}</div>
                  <div style={{ fontWeight: 700, color: '#FF3358', fontSize: '0.98rem' }}>
                    {flop.score > 0 ? `+${flop.score}` : flop.score} pts • {flop.worstCount}{' '}
                    {flop.worstCount === 1 ? 'FLOP' : 'FLOPs'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Placar Geral */}
      <section className="sticker-card" style={{ padding: 18, background: '#FFFFFF' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '1.08rem', fontWeight: 800, color: '#0131CD' }}>
          Placar Geral
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ranked.map((p, idx) => (
            <div
              key={p.playerId}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '8px 12px',
                borderRadius: 12,
                border: '2px solid #0C1538',
                background: idx === 0 ? '#F1FFC4' : '#FCFDF7',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontFamily: 'var(--font-display)', color: '#0131CD', width: 28 }}>
                  {idx + 1}º
                </span>
                <DoodleAvatar avatarId={p.avatarId} colorHex={p.colorHex} size={36} />
                <span style={{ fontWeight: 800 }}>{p.name}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 700 }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                  {p.bestCount} TOP / {p.worstCount} FLOP
                </span>
                <span
                  style={{
                    background: p.score >= 0 ? '#0131CD' : '#FF3358',
                    color: '#FFFFFF',
                    padding: '3px 12px',
                    borderRadius: 999,
                    minWidth: 58,
                    textAlign: 'center',
                  }}
                >
                  {p.score > 0 ? `+${p.score}` : p.score} pts
                </span>
              </div>
            </div>
          ))}
        </div>

        {match.rounds.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <button
              type="button"
              className="doodle-btn doodle-btn-white doodle-btn-sm"
              onClick={() => setShowRoundsLog((v) => !v)}
            >
              {showRoundsLog ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {showRoundsLog ? 'Ocultar Rodadas' : `Rodadas (${match.rounds.length})`}
            </button>

            {showRoundsLog && (
              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {match.rounds.map((r) => {
                  const bestIds =
                    r.bestPlayerIds && r.bestPlayerIds.length > 0
                      ? r.bestPlayerIds
                      : r.bestPlayerId
                        ? [r.bestPlayerId]
                        : [];
                  const bestNames = bestIds
                    .map((id) => playerLookup.get(id)?.name)
                    .filter((name): name is string => Boolean(name));
                  const worstIds =
                    r.worstPlayerIds && r.worstPlayerIds.length > 0
                      ? r.worstPlayerIds
                      : r.worstPlayerId
                        ? [r.worstPlayerId]
                        : [];
                  const worstNames = worstIds
                    .map((id) => playerLookup.get(id)?.name)
                    .filter((name): name is string => Boolean(name));
                  return (
                    <div
                      key={r.id}
                      style={{
                        padding: '8px 12px',
                        borderRadius: 10,
                        background: '#E7EEFC',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 8,
                      }}
                    >
                      <span>
                        <strong>#{r.roundNumber}:</strong> {r.themeTitle} ({r.letter})
                      </span>
                      <span>
                        TOP:{' '}
                        <strong style={{ color: '#0131CD' }}>
                          {bestNames.length > 0 ? bestNames.join(', ') : '-'}
                        </strong>{' '}
                        • FLOP:{' '}
                        <strong style={{ color: '#FF3358' }}>
                          {worstNames.length > 0 ? worstNames.join(', ') : '-'}
                        </strong>
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          id="btn-rematch"
          className="doodle-btn doodle-btn-lime doodle-btn-lg"
          onClick={() => onRematch(match.players)}
        >
          <RotateCcw size={20} />
          Revanche
        </button>

        <button type="button" className="doodle-btn doodle-btn-white" onClick={onGoHome}>
          <Home size={19} />
          Início
        </button>
      </div>
    </div>
  );
};
