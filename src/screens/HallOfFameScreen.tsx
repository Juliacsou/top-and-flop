import React, { useMemo } from 'react';
import { Crown, Skull, Calendar, Trophy } from 'lucide-react';
import { DoodleAvatar } from '../components/doodle/DoodleAvatar';
import { rankMatchWinners } from '../engine/gameLogic';
import { computeHistoricalStats } from '../services/repository';
import type { MatchSession } from '../types/game';

interface HallOfFameScreenProps {
  matches: MatchSession[];
  loading: boolean;
  onBack: () => void;
}

export const HallOfFameScreen: React.FC<HallOfFameScreenProps> = ({
  matches,
  loading,
  onBack,
}) => {
  const stats = useMemo(() => computeHistoricalStats(matches), [matches]);
  const topFlopLeader = useMemo(
    () => [...stats].sort((a, b) => b.totalWorst - a.totalWorst)[0] ?? null,
    [stats]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <span className="highlight-marker" style={{ fontWeight: 800, fontSize: '0.82rem' }}>
            ESTATÍSTICAS DO GRUPO
          </span>
          <h1 className="title-impact" style={{ margin: '8px 0 4px', fontSize: '1.9rem', color: '#0131CD' }}>
            Hall da Fama &amp; Vergonha
          </h1>
        </div>
        <button type="button" className="doodle-btn doodle-btn-white doodle-btn-sm" onClick={onBack}>
          Voltar
        </button>
      </div>

      {loading ? (
        <div className="sticker-card" style={{ padding: 28, textAlign: 'center', fontWeight: 700 }}>
          Carregando histórico de partidas...
        </div>
      ) : matches.length === 0 ? (
        <div className="sticker-card" style={{ padding: 28, textAlign: 'center', fontWeight: 700 }}>
          Nenhuma partida finalizada ainda! Jogue a primeira partida para inaugurar o Hall da Fama.
        </div>
      ) : (
        <>
          {/* Destaques históricos */}
          <div className="grid-2-cols">
            {stats[0] && (
              <div className="sticker-card-ink sticker-fold" style={{ padding: 18, background: '#F1FFC4' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Crown size={20} color="#0131CD" fill="#FFD400" />
                  <span style={{ fontWeight: 900, color: '#0131CD' }}>LÍDER HISTÓRICO</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <DoodleAvatar avatarId={stats[0].avatarId} colorHex={stats[0].colorHex} size={56} />
                  <div>
                    <div style={{ fontWeight: 900, fontSize: '1.25rem' }}>{stats[0].name}</div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                      {stats[0].totalScore > 0 ? `+${stats[0].totalScore}` : stats[0].totalScore} pts
                      acumulados • {stats[0].matchesWon} vitórias
                    </div>
                  </div>
                </div>
              </div>
            )}

            {topFlopLeader && topFlopLeader.totalWorst > 0 && (
              <div className="sticker-card-ink sticker-fold" style={{ padding: 18, background: '#FFE5EA' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Skull size={20} color="#FF3358" />
                  <span style={{ fontWeight: 900, color: '#FF3358' }}>CAMPEÃO DO FLOP</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <DoodleAvatar
                    avatarId={topFlopLeader.avatarId}
                    colorHex={topFlopLeader.colorHex}
                    size={56}
                  />
                  <div>
                    <div style={{ fontWeight: 900, fontSize: '1.25rem' }}>{topFlopLeader.name}</div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#FF3358' }}>
                      {topFlopLeader.totalWorst} FLOPs na carreira • {topFlopLeader.matchesFlopped}x
                      pior da noite
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Ranking completo */}
          <section className="sticker-card" style={{ padding: 18, background: '#FFFFFF' }}>
            <h2
              style={{
                margin: '0 0 12px',
                fontSize: '1.1rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Trophy size={18} color="#0131CD" />
              Ranking Acumulado ({stats.length} jogadores)
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {stats.map((s, idx) => (
                <div
                  key={s.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '9px 12px',
                    borderRadius: 12,
                    border: '2px solid #0C1538',
                    background: '#FCFDF7',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontFamily: 'var(--font-display)', color: '#0131CD', width: 26 }}>
                      {idx + 1}º
                    </span>
                    <DoodleAvatar avatarId={s.avatarId} colorHex={s.colorHex} size={38} />
                    <div>
                      <div style={{ fontWeight: 800 }}>{s.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                        {s.matchesPlayed} partidas • {s.matchesWon} títulos
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700 }}>
                    <span style={{ fontSize: '0.84rem', color: '#0131CD' }}>{s.totalBest} TOP</span>
                    <span style={{ fontSize: '0.84rem', color: '#FF3358' }}>{s.totalWorst} FLOP</span>
                    <span
                      style={{
                        background: s.totalScore >= 0 ? '#B9FC01' : '#FF3358',
                        color: s.totalScore >= 0 ? '#0131CD' : '#FFFFFF',
                        border: '2px solid #0C1538',
                        padding: '2px 10px',
                        borderRadius: 999,
                      }}
                    >
                      {s.totalScore > 0 ? `+${s.totalScore}` : s.totalScore} pts
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Últimas partidas */}
          <section className="sticker-card" style={{ padding: 18, background: '#FCFDF7' }}>
            <h2
              style={{
                margin: '0 0 12px',
                fontSize: '1.08rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Calendar size={18} color="#0131CD" />
              Últimas Partidas
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {matches.map((m) => {
                const winner = rankMatchWinners(m.players)[0];
                const dateStr = new Date(m.finishedAt ?? m.createdAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <div
                    key={m.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '2px solid #0C1538',
                      background: '#FFFFFF',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                      fontSize: '0.9rem',
                      fontWeight: 600,
                    }}
                  >
                    <span>
                      <strong>{dateStr}</strong> • {m.rounds.length} rodadas • {m.players.length}{' '}
                      jogadores
                    </span>
                    {winner && (
                      <span>
                        Campeão:{' '}
                        <strong style={{ color: '#0131CD' }}>
                          {winner.name} ({winner.score > 0 ? `+${winner.score}` : winner.score} pts)
                        </strong>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
