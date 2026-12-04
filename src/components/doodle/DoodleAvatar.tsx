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
    strokeWidth: 1.85,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  switch (id) {
    case 'pizza':
      return (
        <g {...common}>
          <path d="M9 11 Q20 6 31 11 L20 33 Z" fill="#FFD400" />
          <path d="M9 11 Q20 7 31 11" strokeWidth="2.6" />
          <circle cx="18" cy="18" r="2" fill="#FF3358" />
          <circle cx="24" cy="16" r="1.8" fill="#FF3358" />
          <circle cx="20" cy="24.5" r="1.8" fill="#FF3358" />
        </g>
      );
    case 'crown':
      return (
        <g {...common}>
          <path d="M8 28 L10 14 L16 20 L20 11 L24 20 L30 14 L32 28 Z" fill="#FFD400" />
          <line x1="8" y1="31.5" x2="32" y2="31.5" strokeWidth="2.1" />
          <circle cx="20" cy="8.5" r="1.5" fill={stroke} />
        </g>
      );
    case 'bolt':
      return (
        <g {...common}>
          <polygon points="23,6 11,22 19,22 16,34 29,17 21,17" fill="#FFD400" />
        </g>
      );
    case 'skull':
      return (
        <g {...common}>
          <path d="M12 22 C12 13 28 13 28 22 C28 26 25.5 27.5 25.5 31.5 L14.5 31.5 C14.5 27.5 12 26 12 22 Z" fill="#FFFFFF" />
          <circle cx="16.2" cy="20" r="2" fill={stroke} />
          <circle cx="23.8" cy="20" r="2" fill={stroke} />
          <line x1="17.2" y1="28" x2="17.2" y2="31.5" />
          <line x1="20" y1="28" x2="20" y2="31.5" />
          <line x1="22.8" y1="28" x2="22.8" y2="31.5" />
        </g>
      );
    case 'rocket':
      return (
        <g {...common}>
          <path d="M20 7 C25.5 12 27.5 20 24.5 27.5 L15.5 27.5 C12.5 20 14.5 12 20 7 Z" fill="#FFFFFF" />
          <path d="M14.5 22 L9 27.5 L14.5 27.5" fill="#FF3358" />
          <path d="M25.5 22 L31 27.5 L25.5 27.5" fill="#FF3358" />
          <circle cx="20" cy="17" r="2.7" fill="#0131CD" />
          <path d="M17.5 28.5 L20 34 L22.5 28.5" fill="#FFD400" />
        </g>
      );
    case 'duck':
      return (
        <g {...common}>
          <path d="M12.5 24 C10.5 17 15 12.5 21 12.5 C25 12.5 26.5 16 25.5 19 C29.5 20 31.5 25 28.5 28.5 C25.5 31.5 13.5 31.5 11.5 27.5 Z" fill="#FFD400" />
          <path d="M25.8 16 L32.5 17 L26.5 19.8" fill="#FF6B35" />
          <circle cx="21" cy="16" r="1.4" fill={stroke} />
        </g>
      );
    case 'alien':
      return (
        <g {...common}>
          <path d="M11.5 18 C11.5 10 28.5 10 28.5 18 C28.5 25.5 23 32.5 20 32.5 C17 32.5 11.5 25.5 11.5 18 Z" fill="#B9FC01" />
          <ellipse cx="16.2" cy="19" rx="2.2" ry="3.1" transform="rotate(-18 16.2 19)" fill={stroke} />
          <ellipse cx="23.8" cy="19" rx="2.2" ry="3.1" transform="rotate(18 23.8 19)" fill={stroke} />
          <path d="M17.2 26 Q20 27.8 22.8 26" />
        </g>
      );
    case 'ghost':
      return (
        <g {...common}>
          <path d="M11.5 31.5 L11.5 18 C11.5 10.5 28.5 10.5 28.5 18 L28.5 31.5 L24.8 28.5 L20 32.5 L15.2 28.5 Z" fill="#FFFFFF" />
          <circle cx="16.8" cy="18" r="1.8" fill={stroke} />
          <circle cx="23.2" cy="18" r="1.8" fill={stroke} />
          <ellipse cx="20" cy="23.8" rx="2.2" ry="1.6" fill={stroke} />
        </g>
      );
    case 'brain':
      return (
        <g {...common}>
          <path d="M19.2 10.5 C12.5 10.5 9.5 16 11.5 21 C9.5 25 13.5 29.5 19.2 29.5 L19.2 10.5 Z" fill="#FF99C8" />
          <path d="M20.8 10.5 C27.5 10.5 30.5 16 28.5 21 C30.5 25 26.5 29.5 20.8 29.5 L20.8 10.5 Z" fill="#FF99C8" />
          <path d="M14.5 17 Q17 19 14.5 22" />
          <path d="M25.5 17 Q23 19 25.5 22" />
        </g>
      );
    case 'banana':
      return (
        <g {...common}>
          <path d="M11.5 26.5 C17 31.5 28.5 24.5 29.5 11 C26.5 12 24.5 14.5 22.5 18 C19 23 14.5 24 11.5 26.5 Z" fill="#FFD400" />
          <path d="M28.5 11 L30.5 8" />
        </g>
      );
    case 'shades':
      return (
        <g {...common}>
          <rect x="7" y="15.5" width="11" height="8.5" rx="2.5" fill={stroke} />
          <rect x="22" y="15.5" width="11" height="8.5" rx="2.5" fill={stroke} />
          <line x1="18" y1="18.5" x2="22" y2="18.5" strokeWidth="2.2" />
          <line x1="9.5" y1="18" x2="12" y2="20.5" stroke="#FFFFFF" strokeWidth="1.4" />
          <line x1="24.5" y1="18" x2="27" y2="20.5" stroke="#FFFFFF" strokeWidth="1.4" />
        </g>
      );
    case 'bomb':
      return (
        <g {...common}>
          <circle cx="19" cy="23" r="8.8" fill={stroke} />
          <path d="M24.5 15.5 L28.5 10.5" stroke={stroke} />
          <path d="M28.5 10.5 L32 8 M29.5 12.2 L33 12.2 M27.5 8 L27 5" stroke="#FF6B35" />
          <path d="M14.5 19.5 A4.5 4.5 0 0 1 19 16.5" stroke="#FFFFFF" strokeWidth="1.6" />
        </g>
      );
    case 'trophy':
      return (
        <g {...common}>
          <path d="M12.5 10.5 L27.5 10.5 L25.5 21.5 C24.5 24.5 15.5 24.5 14.5 21.5 Z" fill="#FFD400" />
          <path d="M12.5 12.5 C8 12.5 8 19 13 19" />
          <path d="M27.5 12.5 C32 12.5 32 19 27 19" />
          <line x1="20" y1="24" x2="20" y2="29.5" />
          <rect x="14.5" y="29.5" width="11" height="3.2" rx="1" fill="#FFD400" />
        </g>
      );
    case 'eye':
      return (
        <g {...common}>
          <path d="M7 20 Q20 9 33 20 Q20 31 7 20 Z" fill="#FFFFFF" />
          <circle cx="20" cy="20" r="4.6" fill="#0131CD" />
          <circle cx="20" cy="20" r="1.8" fill={stroke} />
          <circle cx="21.8" cy="18.2" r="1" fill="#FFFFFF" stroke="none" />
        </g>
      );
    case 'flame':
      return (
        <g {...common}>
          <path d="M20 8 C25.5 14.5 29 19 27.5 25.5 C26.5 30.5 23 32.5 20 32.5 C14.5 32.5 11.8 27.5 12.8 22 C13.5 18 16.2 16 16.2 12.5 C18 14.5 19 11 20 8 Z" fill="#FF6B35" />
          <path d="M20 19 C22.5 22 22.5 27.5 20 29.5 C17.5 28.5 16.5 24 20 19 Z" fill="#FFD400" />
        </g>
      );
    case 'gamepad':
    default:
      return (
        <g {...common}>
          <rect x="7.5" y="14.5" width="25" height="13" rx="6.5" fill="#FFFFFF" />
          <line x1="13" y1="18.2" x2="13" y2="23.8" />
          <line x1="10.2" y1="21" x2="15.8" y2="21" />
          <circle cx="25" cy="19.2" r="1.3" fill="#FF3358" />
          <circle cx="28" cy="22" r="1.3" fill="#0131CD" />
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
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(10, Math.round(size * 0.24)),
        backgroundColor: colorHex,
        border: '2.5px solid #0C1538',
        boxShadow: '2.5px 2.5px 0 #0C1538',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg
        width={Math.round(size * 0.72)}
        height={Math.round(size * 0.72)}
        viewBox="0 0 40 40"
        aria-hidden="true"
      >
        {renderPopSvg(avatarId, strokeColor)}
      </svg>
    </div>
  );
};
