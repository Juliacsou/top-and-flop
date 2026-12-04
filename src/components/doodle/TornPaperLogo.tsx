import React from 'react';

interface TornPaperLogoProps {
  compact?: boolean;
}

const LETTERS_TOP = [
  { char: 'T', bg: '#B9FC01', fg: '#0131CD', rot: '-3.5deg' },
  { char: 'O', bg: '#0131CD', fg: '#B9FC01', rot: '2.5deg' },
  { char: 'P', bg: '#B9FC01', fg: '#0131CD', rot: '-2deg' },
];

const LETTERS_FLOP = [
  { char: 'F', bg: '#0131CD', fg: '#FFFFFF', rot: '-2.5deg' },
  { char: 'L', bg: '#B9FC01', fg: '#0131CD', rot: '3deg' },
  { char: 'O', bg: '#FFFFFF', fg: '#0131CD', rot: '-2deg' },
  { char: 'P', bg: '#0131CD', fg: '#B9FC01', rot: '2.5deg' },
];

export const TornPaperLogo: React.FC<TornPaperLogoProps> = ({ compact = false }) => {
  const tileSize = compact ? 38 : 54;
  const fontSize = compact ? '1.45rem' : '2.1rem';

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        padding: compact ? '6px 36px' : '12px 54px',
      }}
    >
      {!compact && (
        <>
          <svg
            style={{ position: 'absolute', left: 2, top: -2, width: 32, height: 32 }}
            viewBox="0 0 40 40"
            aria-hidden="true"
          >
            <path
              d="M20 4 L23 15 L35 14 L25 22 L30 34 L20 26 L10 34 L15 22 L5 14 L17 15 Z"
              fill="none"
              stroke="#0131CD"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            style={{ position: 'absolute', right: 2, top: -2, width: 32, height: 32 }}
            viewBox="0 0 40 40"
            aria-hidden="true"
          >
            <path
              d="M20 4 L23 15 L35 14 L25 22 L30 34 L20 26 L10 34 L15 22 L5 14 L17 15 Z"
              fill="none"
              stroke="#0131CD"
              strokeWidth="2.4"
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
        <div style={{ display: 'flex', gap: compact ? 4 : 7 }}>
          {LETTERS_TOP.map((l, idx) => (
            <span
              key={idx}
              style={{
                width: tileSize,
                height: tileSize + 6,
                backgroundColor: l.bg,
                color: l.fg,
                fontFamily: 'var(--font-round)',
                fontWeight: 700,
                fontSize,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2.5px solid #0C1538',
                boxShadow: '3px 3px 0 #0C1538',
                transform: `rotate(${l.rot})`,
                borderRadius: 6,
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
            margin: '0 4px',
            transform: 'rotate(-5deg)',
          }}
        >
          &amp;
        </span>

        <div style={{ display: 'flex', gap: compact ? 4 : 7 }}>
          {LETTERS_FLOP.map((l, idx) => (
            <span
              key={idx}
              style={{
                width: tileSize,
                height: tileSize + 6,
                backgroundColor: l.bg,
                color: l.fg,
                fontFamily: 'var(--font-round)',
                fontWeight: 700,
                fontSize,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2.5px solid #0C1538',
                boxShadow: '3px 3px 0 #0C1538',
                transform: `rotate(${l.rot})`,
                borderRadius: 6,
              }}
            >
              {l.char}
            </span>
          ))}
        </div>
      </div>

      <svg
        width={compact ? 180 : 280}
        height="14"
        viewBox="0 0 280 14"
        style={{ marginTop: 8 }}
        aria-hidden="true"
      >
        <path
          d="M8 8 Q90 3 185 8 T272 6"
          stroke="#0131CD"
          strokeWidth="3.6"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
