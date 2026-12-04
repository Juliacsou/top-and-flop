import React from 'react';

interface TornPaperLogoProps {
  compact?: boolean;
}

const LETTERS_TOP = [
  { char: 'T', bg: '#B9FC01', fg: '#0131CD', rot: '-4deg' },
  { char: 'O', bg: '#0131CD', fg: '#B9FC01', rot: '3deg' },
  { char: 'P', bg: '#B9FC01', fg: '#0131CD', rot: '-2deg' },
];

const LETTERS_FLOP = [
  { char: 'F', bg: '#0131CD', fg: '#FFFFFF', rot: '-3deg' },
  { char: 'L', bg: '#B9FC01', fg: '#0131CD', rot: '4deg' },
  { char: 'O', bg: '#FFFFFF', fg: '#0131CD', rot: '-2deg' },
  { char: 'P', bg: '#FF3358', fg: '#FFFFFF', rot: '3deg' },
];

export const TornPaperLogo: React.FC<TornPaperLogoProps> = ({ compact = false }) => {
  const tileSize = compact ? 38 : 54;
  const fontSize = compact ? '1.35rem' : '2.05rem';

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        padding: compact ? '6px 10px' : '12px 18px',
      }}
    >
      {/* Rabiscos azul e verde cana em volta do logo (igual print 2 do Aculturados) */}
      {!compact && (
        <>
          <svg
            style={{ position: 'absolute', left: -18, top: -6, width: 34, height: 34 }}
            viewBox="0 0 40 40"
            aria-hidden="true"
          >
            <path
              d="M20 4 L23 15 L35 14 L25 22 L30 34 L20 26 L10 34 L15 22 L5 14 L17 15 Z"
              fill="none"
              stroke="#0131CD"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            style={{ position: 'absolute', right: -22, top: 6, width: 42, height: 42 }}
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              d="M6 22 L18 16 L16 4 L26 15 L40 8 L30 22 L44 30 L28 32 L30 44 L20 33 L8 38 L15 26 Z"
              fill="none"
              stroke="#0131CD"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </svg>
        </>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: compact ? 5 : 8,
        }}
      >
        <div style={{ display: 'flex', gap: compact ? 4 : 6 }}>
          {LETTERS_TOP.map((l, idx) => (
            <span
              key={idx}
              style={{
                width: tileSize,
                height: tileSize + 6,
                backgroundColor: l.bg,
                color: l.fg,
                fontFamily: 'var(--font-display)',
                fontSize,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '3px solid #0C1538',
                boxShadow: '3px 3px 0 #0C1538',
                transform: `rotate(${l.rot})`,
                borderRadius: 4,
              }}
            >
              {l.char}
            </span>
          ))}
        </div>

        <span
          style={{
            fontFamily: 'var(--font-hand)',
            fontSize: compact ? '1.6rem' : '2.3rem',
            fontWeight: 700,
            color: '#0131CD',
            margin: '0 2px',
            transform: 'rotate(-6deg)',
          }}
        >
          &amp;
        </span>

        <div style={{ display: 'flex', gap: compact ? 4 : 6 }}>
          {LETTERS_FLOP.map((l, idx) => (
            <span
              key={idx}
              style={{
                width: tileSize,
                height: tileSize + 6,
                backgroundColor: l.bg,
                color: l.fg,
                fontFamily: 'var(--font-display)',
                fontSize,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '3px solid #0C1538',
                boxShadow: '3px 3px 0 #0C1538',
                transform: `rotate(${l.rot})`,
                borderRadius: 4,
              }}
            >
              {l.char}
            </span>
          ))}
        </div>
      </div>

      {/* Sublinhado rabiscado estilo caneta */}
      <svg
        width={compact ? 180 : 280}
        height="14"
        viewBox="0 0 280 14"
        style={{ marginTop: 6 }}
        aria-hidden="true"
      >
        <path
          d="M8 8 Q90 3 185 8 T272 6"
          stroke="#0131CD"
          strokeWidth="4.2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
