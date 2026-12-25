import { BookOpen, Smartphone } from 'lucide-react';
import type { AlbumCover as AlbumCoverType } from '../types/album';

export interface AlbumCoverProps {
  cover: AlbumCoverType;
  showInstallButton?: boolean;
  onOpenBook: () => void;
  onOpenInstallGuide?: () => void;
}

function CornerFlourish({
  corner,
}: {
  corner: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const positionStyle: React.CSSProperties = {
    position: 'absolute',
    width: 34,
    height: 34,
    pointerEvents: 'none',
    opacity: 0.78,
  };

  if (corner === 'tl') {
    positionStyle.top = 7;
    positionStyle.left = 7;
  } else if (corner === 'tr') {
    positionStyle.top = 7;
    positionStyle.right = 7;
    positionStyle.transform = 'scaleX(-1)';
  } else if (corner === 'bl') {
    positionStyle.bottom = 7;
    positionStyle.left = 7;
    positionStyle.transform = 'scaleY(-1)';
  } else {
    positionStyle.bottom = 7;
    positionStyle.right = 7;
    positionStyle.transform = 'scale(-1, -1)';
  }

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      style={positionStyle}
      aria-hidden="true"
    >
      {/* Debossed floral acanthus scroll */}
      <path
        d="M5 32C5 20 10 10 24 6C17 10 13 17 12 25"
        stroke="#B9918F"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M8 18C12 14 18 13 24 15C18 16 14 19 12 23"
        stroke="#B9918F"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M14 9C16 12 16 15 14 17C12 15 12 12 14 9Z"
        fill="rgba(185, 145, 143, 0.35)"
        stroke="#B9918F"
        strokeWidth="1"
      />
      <path
        d="M6 26C9 24 12 24 14 26C12 28 9 28 6 26Z"
        fill="rgba(185, 145, 143, 0.32)"
        stroke="#B9918F"
        strokeWidth="1"
      />
      <circle cx="27" cy="9" r="1.4" fill="#B9918F" />
    </svg>
  );
}

function SatinIvoryBow() {
  return (
    <svg
      className="album-cover__bow"
      width="112"
      height="164"
      viewBox="0 0 120 176"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ivoryLoopA" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="52%" stopColor="#F5ECE0" />
          <stop offset="100%" stopColor="#DDD0C1" />
        </linearGradient>
        <linearGradient id="ivoryLoopB" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#F3EADF" />
          <stop offset="100%" stopColor="#D6C6B6" />
        </linearGradient>
        <linearGradient id="ivoryTail" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F9F2E8" />
          <stop offset="50%" stopColor="#FFFDF9" />
          <stop offset="100%" stopColor="#D9C9B8" />
        </linearGradient>
      </defs>

      {/* Left lower tail */}
      <path
        d="M52 79 C42 104 34 128 29 156 L42 151 C47 128 53 105 60 82 Z"
        fill="url(#ivoryTail)"
        stroke="#D4C4B4"
        strokeWidth="0.9"
      />
      {/* Right lower flowing tail */}
      <path
        d="M61 81 C74 108 90 135 107 159 L95 162 C79 138 66 111 55 83 Z"
        fill="url(#ivoryTail)"
        stroke="#D4C4B4"
        strokeWidth="0.9"
      />

      {/* Upper-left loop */}
      <path
        d="M55 75 C38 65 20 55 18 67 C16 78 33 83 54 78 Z"
        fill="url(#ivoryLoopA)"
        stroke="#D6C6B6"
        strokeWidth="0.9"
      />
      {/* Lower-left fuller loop */}
      <path
        d="M55 77 C32 82 14 96 19 109 C24 121 44 102 57 81 Z"
        fill="url(#ivoryLoopB)"
        stroke="#D4C4B4"
        strokeWidth="0.9"
      />
      {/* Inner left crease */}
      <path
        d="M51 79 C38 86 28 96 27 103"
        stroke="#CEBDAC"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Upper-right satin loop */}
      <path
        d="M60 74 C72 48 92 31 101 40 C110 49 87 68 62 76 Z"
        fill="url(#ivoryLoopB)"
        stroke="#D4C4B4"
        strokeWidth="0.9"
      />
      {/* Lower-right side loop */}
      <path
        d="M61 77 C79 74 96 81 95 92 C94 102 74 92 59 80 Z"
        fill="url(#ivoryLoopA)"
        stroke="#D4C4B4"
        strokeWidth="0.9"
      />
      {/* Inner right crease */}
      <path
        d="M64 72 C76 59 87 48 93 45"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.8"
      />

      {/* Center satin knot */}
      <rect
        x="51"
        y="69"
        width="14"
        height="15"
        rx="5"
        fill="url(#ivoryLoopA)"
        stroke="#D0C0B0"
        strokeWidth="0.9"
      />
      <path
        d="M54 73 H62"
        stroke="#FFFDF9"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

function CoverCakeDoodle() {
  return (
    <svg
      className="album-cover__doodle"
      width="46"
      height="44"
      viewBox="0 0 54 50"
      fill="none"
      aria-hidden="true"
    >
      {/* Small heart */}
      <path
        d="M41.5 14.5C41.5 12.6 43.1 11.4 44.7 12C45.6 12.3 46.2 13.1 46.4 13.9C46.7 12.7 47.7 11.8 49 12C50.7 12.3 51.6 14 50.8 15.8C49.9 17.8 46.4 20.5 46.4 20.5C46.4 20.5 42.3 17.6 41.5 15.4C41.4 15.1 41.5 14.8 41.5 14.5Z"
        fill="#F4C7CB"
        stroke="#4A3C35"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Plate */}
      <ellipse
        cx="23"
        cy="40"
        rx="16"
        ry="4.2"
        fill="#FAF4EA"
        stroke="#4A3C35"
        strokeWidth="1.5"
      />
      {/* Cake body */}
      <path
        d="M12 27 L34 23 L35 37.5 C35 39 12 40 12 37.5 Z"
        fill="#F5DFC6"
        stroke="#4A3C35"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Cream filling stripe */}
      <path
        d="M12 32.5 Q18 31 23.5 32 Q29 33 34.5 30.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M12 32.5 Q18 31 23.5 32 Q29 33 34.5 30.5"
        stroke="#4A3C35"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      {/* Top cream frosting */}
      <path
        d="M10.5 27 C10.5 23.5 18 20.5 24 20.5 C30 20.5 35.5 22.5 35.5 25 C35.5 27 32 28.5 29.5 27 C27.5 25.8 25.5 28.8 22.5 27.6 C19.5 26.4 17 29.5 14 28 C12 27 10.5 28 10.5 27 Z"
        fill="#FFFDF9"
        stroke="#4A3C35"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Strawberry on top */}
      <path
        d="M21 18.5 C21 15 24 12.8 26.5 13.5 C29 14.2 29.5 17.8 27.5 20.5 C26 22.5 21 21.5 21 18.5 Z"
        fill="#E58B94"
        stroke="#4A3C35"
        strokeWidth="1.4"
      />
      {/* Strawberry leaf */}
      <path
        d="M24 13.5 C25 11.5 27.5 11.5 28 13.5"
        stroke="#6B8E67"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="24.5" cy="17" r="0.7" fill="#FFF7F8" />
      <circle cx="26.8" cy="18.2" r="0.7" fill="#FFF7F8" />
    </svg>
  );
}

export function AlbumCover({
  cover,
  showInstallButton = false,
  onOpenBook,
  onOpenInstallGuide,
}: AlbumCoverProps) {
  return (
    <div className="cover-stage">
      <style>{`
        .album-cover__frame--cleared {
          left: 62px;
        }
        @media (min-width: 640px) {
          .album-cover__frame--cleared {
            left: 80px;
          }
        }
      `}</style>
      <div
        className="album-cover linen-surface"
        onClick={onOpenBook}
        style={{ cursor: 'pointer' }}
      >
        <div className="album-cover__spine" aria-hidden="true" />
        <div
          className="album-cover__frame album-cover__frame--cleared"
          aria-hidden="true"
        >
          <CornerFlourish corner="tl" />
          <CornerFlourish corner="tr" />
          <CornerFlourish corner="bl" />
          <CornerFlourish corner="br" />
        </div>
        <div className="album-cover__ribbon" aria-hidden="true" />
        <SatinIvoryBow />

        <div className="album-cover__well">
          <div className="album-cover__label polka-surface">
            <h1 className="album-cover__title">{cover.title}</h1>
            <p className="album-cover__subtitle">{cover.subtitle}</p>
            <CoverCakeDoodle />
          </div>
        </div>
      </div>

      <button
        type="button"
        className="pill-btn"
        onClick={onOpenBook}
        data-testid="open-book-btn"
      >
        <BookOpen size={16} />
        <span>翻开相册</span>
      </button>

      {showInstallButton && onOpenInstallGuide && (
        <button
          type="button"
          className="pill-btn"
          onClick={onOpenInstallGuide}
          data-testid="install-app-btn"
          style={{
            minHeight: 38,
            padding: '6px 14px',
            fontSize: 12.5,
            background: 'rgba(255, 252, 246, 0.78)',
            borderColor: '#E5D8CA',
            color: 'var(--ink-muted)',
          }}
        >
          <Smartphone size={14} />
          <span>添加到手机桌面（App 体验）</span>
        </button>
      )}
    </div>
  );
}
