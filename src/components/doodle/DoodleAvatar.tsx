import React from 'react';
import { getContrastTextForHex } from '../../data/avatars';

interface DoodleAvatarProps {
  avatarId: string;
  colorHex: string;
  size?: number;
  className?: string;
}

function renderPopSvg(id: string, stroke: string) {
  const common = {
    stroke,
    strokeWidth: 2.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  switch (id) {
    case 'pizza':
      return (
        <g {...common}>
          <path d="M8 10 Q20 5 32 10 L20 34 Z" fill="#FFD400" />
          <path d="M8 10 Q20 6 32 10" strokeWidth="4" />
          <circle cx="18" cy="18" r="2.2" fill="#FF3358" />
          <circle cx="24" cy="16" r="2" fill="#FF3358" />
          <circle cx="20" cy="25" r="2" fill="#FF3358" />
        </g>
      );
    case 'crown':
      return (
        <g {...common}>
          <path d="M7 29 L9 13 L16 20 L20 10 L24 20 L31 13 L33 29 Z" fill="#FFD400" />
          <line x1="7" y1="32" x2="33" y2="32" strokeWidth="3" />
          <circle cx="20" cy="8" r="1.8" fill={stroke} />
        </g>
      );
    case 'bolt':
      return (
        <g {...common}>
          <polygon points="23,5 10,22 19,22 16,35 30,17 21,17" fill="#FFD400" />
        </g>
      );
    case 'skull':
      return (
        <g {...common}>
          <path d="M11 22 C11 12 29 12 29 22 C29 26 26 28 26 32 L14 32 C14 28 11 26 11 22 Z" fill="#FFFFFF" />
          <circle cx="16" cy="20" r="2.4" fill={stroke} />
          <circle cx="24" cy="20" r="2.4" fill={stroke} />
          <line x1="17" y1="28" x2="17" y2="32" />
          <line x1="20" y1="28" x2="20" y2="32" />
          <line x1="23" y1="28" x2="23" y2="32" />
        </g>
      );
    case 'rocket':
      return (
        <g {...common}>
          <path d="M20 6 C26 11 28 20 25 28 L15 28 C12 20 14 11 20 6 Z" fill="#FFFFFF" />
          <path d="M14 22 L8 28 L14 28" fill="#FF3358" />
          <path d="M26 22 L32 28 L26 28" fill="#FF3358" />
          <circle cx="20" cy="17" r="3" fill="#0131CD" />
          <path d="M17 29 L20 35 L23 29" fill="#FFD400" />
        </g>
      );
    case 'duck':
      return (
        <g {...common}>
          <path d="M12 24 C10 17 15 12 21 12 C25 12 27 16 26 19 C30 20 32 25 29 29 C26 32 13 32 11 28 Z" fill="#FFD400" />
          <path d="M26 16 L33 17 L27 20" fill="#FF6B35" />
          <circle cx="21" cy="16" r="1.5" fill={stroke} />
        </g>
      );
    case 'alien':
      return (
        <g {...common}>
          <path d="M11 18 C11 9 29 9 29 18 C29 26 23 33 20 33 C17 33 11 26 11 18 Z" fill="#B9FC01" />
          <ellipse cx="16" cy="19" rx="2.6" ry="3.6" transform="rotate(-18 16 19)" fill={stroke} />
          <ellipse cx="24" cy="19" rx="2.6" ry="3.6" transform="rotate(18 24 19)" fill={stroke} />
          <path d="M17 26 Q20 28 23 26" />
        </g>
      );
    case 'ghost':
      return (
        <g {...common}>
          <path d="M11 32 L11 18 C11 10 29 10 29 18 L29 32 L25 29 L20 33 L15 29 Z" fill="#FFFFFF" />
          <circle cx="16.5" cy="18" r="2" fill={stroke} />
          <circle cx="23.5" cy="18" r="2" fill={stroke} />
          <ellipse cx="20" cy="24" rx="2.5" ry="1.8" fill={stroke} />
        </g>
      );
    case 'brain':
      return (
        <g {...common}>
          <path d="M19 10 C12 10 9 16 11 21 C9 25 13 30 19 30 L19 10 Z" fill="#FF99C8" />
          <path d="M21 10 C28 10 31 16 29 21 C31 25 27 30 21 30 L21 10 Z" fill="#FF99C8" />
          <path d="M14 17 Q17 19 14 22" />
          <path d="M26 17 Q23 19 26 22" />
        </g>
      );
    case 'banana':
      return (
        <g {...common}>
          <path d="M11 27 C17 32 29 25 30 10 C27 11 25 14 23 18 C19 23 14 24 11 27 Z" fill="#FFD400" />
          <path d="M29 10 L31 7" />
        </g>
      );
    case 'shades':
      return (
        <g {...common}>
          <rect x="6" y="15" width="12" height="9" rx="2.5" fill={stroke} />
          <rect x="22" y="15" width="12" height="9" rx="2.5" fill={stroke} />
          <line x1="18" y1="18" x2="22" y2="18" strokeWidth="3" />
          <line x1="9" y1="18" x2="12" y2="21" stroke="#FFFFFF" strokeWidth="1.8" />
          <line x1="25" y1="18" x2="28" y2="21" stroke="#FFFFFF" strokeWidth="1.8" />
        </g>
      );
    case 'bomb':
      return (
        <g {...common}>
          <circle cx="19" cy="23" r="9.5" fill={stroke} />
          <path d="M25 15 L29 10" stroke={stroke} />
          <path d="M29 10 L33 7 M30 12 L34 12 M28 7 L27 4" stroke="#FF6B35" />
          <path d="M14 19 A5 5 0 0 1 19 16" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      );
    case 'trophy':
      return (
        <g {...common}>
          <path d="M12 10 L28 10 L26 22 C25 25 15 25 14 22 Z" fill="#FFD400" />
          <path d="M12 12 C7 12 7 19 13 19" />
          <path d="M28 12 C33 12 33 19 27 19" />
          <line x1="20" y1="24" x2="20" y2="30" />
          <rect x="14" y="30" width="12" height="3.5" rx="1" fill="#FFD400" />
        </g>
      );
    case 'eye':
      return (
        <g {...common}>
          <path d="M6 20 Q20 8 34 20 Q20 32 6 20 Z" fill="#FFFFFF" />
          <circle cx="20" cy="20" r="5" fill="#0131CD" />
          <circle cx="20" cy="20" r="2" fill={stroke} />
          <circle cx="22" cy="18" r="1.1" fill="#FFFFFF" stroke="none" />
        </g>
      );
    case 'flame':
      return (
        <g {...common}>
          <path d="M20 7 C26 14 30 19 28 26 C27 31 23 33 20 33 C14 33 11 28 12 22 C13 18 16 16 16 12 C18 14 19 10 20 7 Z" fill="#FF6B35" />
          <path d="M20 19 C23 22 23 28 20 30 C17 29 16 24 20 19 Z" fill="#FFD400" />
        </g>
      );
    case 'gamepad':
    default:
      return (
        <g {...common}>
          <rect x="7" y="14" width="26" height="14" rx="7" fill="#FFFFFF" />
          <line x1="13" y1="18" x2="13" y2="24" />
          <line x1="10" y1="21" x2="16" y2="21" />
          <circle cx="25" cy="19" r="1.4" fill="#FF3358" />
          <circle cx="28" cy="22" r="1.4" fill="#0131CD" />
        </g>
      );
  }
}

export const DoodleAvatar: React.FC<DoodleAvatarProps> = ({
  avatarId,
  colorHex,
  size = 54,
  className = '',
}) => {
  const contrast = getContrastTextForHex(colorHex);
  const strokeColor = contrast === '#FFFFFF' ? '#0C1538' : '#0C1538';

  return (
    <div
      className={`sticker-fold ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(10, Math.round(size * 0.24)),
        backgroundColor: colorHex,
        border: '3px solid #0C1538',
        boxShadow: '3px 3px 0 #0C1538',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg
        width={Math.round(size * 0.76)}
        height={Math.round(size * 0.76)}
        viewBox="0 0 40 40"
        aria-hidden="true"
      >
        {renderPopSvg(avatarId, strokeColor)}
      </svg>
    </div>
  );
};
