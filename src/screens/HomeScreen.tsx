import React from 'react';
import { Play, RotateCcw, BookOpen, Trophy, Sparkles } from 'lucide-react';
import { TornPaperLogo } from '../components/doodle/TornPaperLogo';
import type { MatchSession } from '../types/game';

interface HomeScreenProps {
  activeMatch: MatchSession | null;
  totalThemesCount: number;
  onStartNewMatch: () => void;
  onResumeMatch: () => void;
  onOpenThemes: () => void;
  onOpenHall: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  activeMatch,
  totalThemesCount,
  onStartNewMatch,
  onResumeMatch,
  onOpenThemes,
  onOpenHall,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      {/* Cabeçalho estilo colagem Aculturados */}
      <div style={{ textAlign: 'center', marginTop: 4 }}>
        <div
          className="hand-note"
          style={{
            fontSize: '1.15rem',
            color: '#0131CD',
            fontWeight: 700,
            marginBottom: 4,
            transform: 'rotate(-1.5deg)',
          }}
        >
          ★ PARTY GAME DE MESA ★
        </div>

        <TornPaperLogo />

        <p
          style={{
            margin: '10px auto 0',
            maxWidth: 560,
            fontSize: '1.08rem',
            fontWeight: 600,
            color: 'var(--ink-muted)',
            lineHeight: 1.45,
          }}
        >
          Um tema, uma letra e <span className="highlight-marker">10 segundos</span> para falar
          sem repetir. O grupo julga quem mandou bem e quem deu vexame!
        </p>
      </div>

      {/* Ações principais */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          width: '100%',
          maxWidth: 460,
        }}
      >
        {activeMatch && (
          <button
            type="button"
            id="btn-resume-match"
            className="doodle-btn doodle-btn-blue doodle-btn-lg"
            onClick={onResumeMatch}
          >
            <RotateCcw size={22} />
            Continuar Partida (Rodada {activeMatch.currentRound}/{activeMatch.totalRounds})
          </button>
        )}

        <button
          type="button"
          id="btn-new-match"
          className="doodle-btn doodle-btn-lime doodle-btn-lg"
          onClick={onStartNewMatch}
        >
          <Play size={24} fill="currentColor" />
          Nova Partida
        </button>

        <div className="grid-2-cols" style={{ gap: 12 }}>
          <button
            type="button"
            id="btn-open-themes"
            className="doodle-btn doodle-btn-white"
            onClick={onOpenThemes}
          >
            <BookOpen size={19} color="#0131CD" />
            Temas ({totalThemesCount})
          </button>

          <button
            type="button"
            id="btn-open-hall"
            className="doodle-btn doodle-btn-white"
            onClick={onOpenHall}
          >
            <Trophy size={19} color="#0131CD" />
            Hall da Fama
          </button>
        </div>
      </div>

      {/* Regras rápidas estilo post-it do caderno */}
      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
          marginTop: 4,
        }}
      >
        <div
          className="sticker-card sticker-fold"
          style={{ padding: '18px 18px 16px', background: '#FCFDF7' }}
        >
          <div
            style={{
              display: 'inline-block',
              background: '#0131CD',
              color: '#FFFFFF',
              fontFamily: 'var(--font-display)',
              fontSize: '0.8rem',
              padding: '3px 10px',
              borderRadius: 999,
              marginBottom: 8,
            }}
          >
            1. SORTEIO
          </div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800 }}>
            Tema + Letra Aleatória
          </h3>
          <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-muted)', lineHeight: 1.4 }}>
            Ex.: <em>“Melhores comidas com a letra P”</em>. Cada rodada gera uma combinação nova!
          </p>
        </div>

        <div
          className="sticker-card sticker-fold"
          style={{ padding: '18px 18px 16px', background: '#FCFDF7' }}
        >
          <div
            style={{
              display: 'inline-block',
              background: '#B9FC01',
              color: '#0131CD',
              border: '2px solid #0C1538',
              fontFamily: 'var(--font-display)',
              fontSize: '0.8rem',
              padding: '2px 10px',
              borderRadius: 999,
              marginBottom: 8,
            }}
          >
            2. CAOS NO TEMPO
          </div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800 }}>
            Sem Ordem &amp; Sem Repetir
          </h3>
          <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-muted)', lineHeight: 1.4 }}>
            Soltou o relógio, todo mundo grita sua resposta. Se alguém já falou <em>Pizza</em>, já era!
          </p>
        </div>

        <div
          className="sticker-card sticker-fold"
          style={{ padding: '18px 18px 16px', background: '#FCFDF7' }}
        >
          <div
            style={{
              display: 'inline-block',
              background: '#FF3358',
              color: '#FFFFFF',
              fontFamily: 'var(--font-display)',
              fontSize: '0.8rem',
              padding: '3px 10px',
              borderRadius: 999,
              marginBottom: 8,
            }}
          >
            3. TOP (+1) &amp; FLOP (-1)
          </div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800 }}>
            O Grupo Decide na Mesa
          </h3>
          <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-muted)', lineHeight: 1.4 }}>
            Acabou o tempo, o melhor ganha <strong>+1</strong>, o pior perde <strong>-1</strong> e o resto zera!
          </p>
        </div>
      </div>

      <div
        className="hand-note"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          color: '#0131CD',
          fontSize: '1rem',
        }}
      >
        <Sparkles size={16} />
        Um único dispositivo opera como Mestre de Cerimônias para a galera toda!
      </div>
    </div>
  );
};
