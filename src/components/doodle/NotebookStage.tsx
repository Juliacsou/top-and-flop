import React from 'react';
import { Volume2, VolumeX, Home } from 'lucide-react';

interface NotebookStageProps {
  children: React.ReactNode;
  isMuted: boolean;
  onToggleMute: () => void;
  onGoHome?: () => void;
  showTopBar?: boolean;
}

export const NotebookStage: React.FC<NotebookStageProps> = ({
  children,
  isMuted,
  onToggleMute,
  onGoHome,
  showTopBar = true,
}) => {
  return (
    <div className="stage-wrapper">
      {showTopBar && (
        <div className="stage-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {onGoHome && (
              <button
                type="button"
                id="btn-topbar-home"
                className="stage-pill-btn"
                onClick={onGoHome}
              >
                <Home size={16} />
                Início
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              id="btn-topbar-mute"
              className="stage-pill-btn"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Ativar sons' : 'Silenciar sons'}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              {isMuted ? 'Mudo' : 'Som ON'}
            </button>
          </div>
        </div>
      )}

      <main className="notebook-sheet">
        <svg className="notebook-pins" viewBox="0 0 220 28" aria-hidden="true">
          <path
            d="M28 14 Q110 22 192 12"
            stroke="#B9FC01"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="28" cy="14" r="7" fill="#0131CD" stroke="#0C1538" strokeWidth="2.5" />
          <circle cx="26" cy="12" r="2" fill="#FFFFFF" />
          <circle cx="192" cy="12" r="7" fill="#0131CD" stroke="#0C1538" strokeWidth="2.5" />
          <circle cx="190" cy="10" r="2" fill="#FFFFFF" />
        </svg>

        <div className="notebook-holes" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} className="notebook-hole" />
          ))}
        </div>

        <svg
          style={{
            position: 'absolute',
            top: 44,
            right: 18,
            width: 56,
            height: 56,
            pointerEvents: 'none',
            opacity: 0.2,
          }}
          viewBox="0 0 60 60"
          aria-hidden="true"
        >
          <path
            d="M30 6 L34 22 L50 18 L37 30 L48 44 L31 37 L22 52 L24 35 L8 32 L23 24 Z"
            stroke="#0131CD"
            strokeWidth="2.6"
            fill="none"
            strokeLinejoin="round"
          />
        </svg>

        {children}
      </main>
    </div>
  );
};
