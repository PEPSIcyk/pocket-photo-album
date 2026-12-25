import { useRef } from 'react';
import { Pencil, RotateCw } from 'lucide-react';
import { getFontFamily } from '../constants/fonts';
import type {
  DoodleKind,
  PhotoCornerAccent,
  PhotoItem,
  StampKind,
  WeatherKind,
} from '../types/album';

export interface LiftedPhotoModalProps {
  photo: PhotoItem | null;
  canPrev: boolean;
  canNext: boolean;
  isFlipped: boolean;
  onToggleFlip: () => void;
  onPrev: () => void;
  onNext: () => void;
  onPutBack: () => void;
  onOpenEditor: () => void;
}

function CornerAccentSvg({ accent }: { accent: PhotoCornerAccent }) {
  if (accent === 'none') {
    return null;
  }

  if (accent === 'gingham-tape') {
    return (
      <span
        className="washi-tape washi-tape--gingham"
        aria-hidden="true"
        style={{
          top: 4,
          left: -8,
          width: 74,
          height: 20,
          transform: 'rotate(-26deg)',
          zIndex: 5,
        }}
      />
    );
  }

  if (accent === 'heart-sticker') {
    return (
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: -6,
          left: -6,
          zIndex: 5,
          transform: 'rotate(-14deg)',
          filter: 'drop-shadow(0 2px 4px rgba(85,52,55,0.22))',
          pointerEvents: 'none',
        }}
      >
        <path
          d="M18 31C18 31 5.5 22.8 5.5 13.8C5.5 9.6 8.8 6.5 12.8 6.5C15.2 6.5 17 7.8 18 9.6C19 7.8 20.8 6.5 23.2 6.5C27.2 6.5 30.5 9.6 30.5 13.8C30.5 22.8 18 31 18 31Z"
          fill="#F2B8BE"
          stroke="#FFFDF9"
          strokeWidth="2"
        />
      </svg>
    );
  }

  // Default: pink-bow matching Reference 2
  return (
    <svg
      width="74"
      height="58"
      viewBox="0 0 84 66"
      fill="none"
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: -12,
        left: -12,
        zIndex: 5,
        transform: 'rotate(-10deg)',
        filter: 'drop-shadow(0 3px 6px rgba(96, 56, 60, 0.24))',
        pointerEvents: 'none',
      }}
    >
      <defs>
        <linearGradient id="pinkBowA" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FAD7DC" />
          <stop offset="55%" stopColor="#EEB2BA" />
          <stop offset="100%" stopColor="#D68C96" />
        </linearGradient>
        <linearGradient id="pinkBowB" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FCE4E7" />
          <stop offset="60%" stopColor="#E9A8B0" />
          <stop offset="100%" stopColor="#CE828D" />
        </linearGradient>
      </defs>
      {/* Left ribbon tail */}
      <path
        d="M39 30 C30 42 23 53 19 61 L28 58 C32 49 36 40 42 31 Z"
        fill="url(#pinkBowA)"
        stroke="#C77B86"
        strokeWidth="0.9"
      />
      {/* Right ribbon tail */}
      <path
        d="M44 30 C54 41 64 51 73 57 L65 60 C56 52 47 42 40 31 Z"
        fill="url(#pinkBowB)"
        stroke="#C77B86"
        strokeWidth="0.9"
      />
      {/* Left loop */}
      <path
        d="M39 27 C24 14 8 15 9 27 C10 38 26 35 39 29 Z"
        fill="url(#pinkBowB)"
        stroke="#C77B86"
        strokeWidth="0.9"
      />
      {/* Right loop */}
      <path
        d="M43 27 C58 14 75 15 74 27 C73 38 56 35 43 29 Z"
        fill="url(#pinkBowA)"
        stroke="#C77B86"
        strokeWidth="0.9"
      />
      {/* Loop inner creases */}
      <path
        d="M36 27 C26 23 19 24 15 27"
        stroke="#FFF5F6"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M46 27 C56 23 64 24 68 27"
        stroke="#FFF5F6"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.75"
      />
      {/* Center knot */}
      <rect
        x="36"
        y="22"
        width="10"
        height="11"
        rx="4"
        fill="url(#pinkBowA)"
        stroke="#C47883"
        strokeWidth="0.9"
      />
    </svg>
  );
}

function WeatherIconSvg({ weather }: { weather: WeatherKind }) {
  if (weather === 'partly-cloudy') {
    return (
      <svg width="24" height="22" viewBox="0 0 28 26" fill="none" aria-label="微云">
        <circle cx="10.5" cy="10.5" r="4.2" stroke="#4B3E37" strokeWidth="1.5" fill="#FBE5B6" />
        <path d="M10.5 3.5V5.2M4.5 10.5H2.8M6.2 5.8L7.4 7M14.8 5.8L13.6 7" stroke="#4B3E37" strokeWidth="1.3" strokeLinecap="round" />
        <path
          d="M9 19.5H21.2C23.1 19.5 24.5 18.1 24.5 16.4C24.5 14.8 23.3 13.5 21.7 13.3C21.2 10.8 19 9 16.4 9C13.6 9 11.4 11.1 11.1 13.8C9.3 14 8 15.3 8 17C8 18.4 8.4 19.5 9 19.5Z"
          fill="#FFFDF9"
          stroke="#4B3E37"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (weather === 'rainy') {
    return (
      <svg width="24" height="22" viewBox="0 0 28 26" fill="none" aria-label="细雨">
        <path
          d="M7.5 15.5H20.5C22.4 15.5 23.8 14.1 23.8 12.4C23.8 10.8 22.6 9.5 21 9.3C20.5 6.8 18.3 5 15.7 5C12.9 5 10.7 7.1 10.4 9.8C8.6 10 7.2 11.3 7.2 13C7.2 14.4 7.5 15.5 7.5 15.5Z"
          fill="#F5F1EA"
          stroke="#4B3E37"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M10 18.5L8.6 22M14.5 18.5L13.1 22M19 18.5L17.6 22" stroke="#6E92A8" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (weather === 'snowy') {
    return (
      <svg width="22" height="22" viewBox="0 0 26 26" fill="none" aria-label="初雪">
        <path d="M13 3V23M4.3 8L21.7 18M21.7 8L4.3 18" stroke="#6D8CA0" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="13" cy="13" r="2.2" fill="#FCF8F0" stroke="#6D8CA0" strokeWidth="1.3" />
      </svg>
    );
  }
  if (weather === 'night') {
    return (
      <svg width="22" height="22" viewBox="0 0 26 26" fill="none" aria-label="星夜">
        <path
          d="M17.5 17.5C13.6 17.5 10.5 14.4 10.5 10.5C10.5 8.2 11.6 6.2 13.3 4.9C8.9 5.3 5.5 9 5.5 13.5C5.5 18.2 9.3 22 14 22C17.4 22 20.3 20 21.6 17.1C20.4 17.4 19 17.5 17.5 17.5Z"
          fill="#F9E5A8"
          stroke="#4B3E37"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M19.5 6.5L20.1 8.1L21.7 8.7L20.1 9.3L19.5 10.9L18.9 9.3L17.3 8.7L18.9 8.1Z" fill="#4B3E37" />
      </svg>
    );
  }
  // sunny (Reference 3 style hand-drawn sun)
  return (
    <svg width="23" height="23" viewBox="0 0 28 28" fill="none" aria-label="晴朗">
      <circle cx="14" cy="14" r="5" fill="#FBE5B6" stroke="#4B3E37" strokeWidth="1.5" />
      <path
        d="M14 3.5V6.2M14 21.8V24.5M3.5 14H6.2M21.8 14H24.5M6.6 6.6L8.5 8.5M19.5 19.5L21.4 21.4M21.4 6.6L19.5 8.5M8.5 19.5L6.6 21.4"
        stroke="#4B3E37"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StampIllustration({ stamp }: { stamp: StampKind }) {
  if (stamp === 'coffee') {
    return (
      <svg width="34" height="38" viewBox="0 0 38 42" fill="none" aria-hidden="true">
        <ellipse cx="19" cy="33" rx="12" ry="3" fill="#EFE4D7" stroke="#5B463E" strokeWidth="1.2" />
        <path d="M10 17 H26 L24.5 30.5 C24.2 32 11.8 32 11.5 30.5 Z" fill="#FFFDF9" stroke="#5B463E" strokeWidth="1.3" />
        <path d="M26 19.5 C29.5 19.5 29.5 26 25.5 26" stroke="#5B463E" strokeWidth="1.3" fill="none" />
        <path d="M15 12 C14 9.5 16.5 8 15.5 5.5M20 12 C19 9.5 21.5 8 20.5 5.5" stroke="#B6998A" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (stamp === 'blossom') {
    return (
      <svg width="34" height="38" viewBox="0 0 38 42" fill="none" aria-hidden="true">
        <circle cx="19" cy="14" r="5" fill="#F6CDD2" stroke="#9C656C" strokeWidth="1" />
        <circle cx="26" cy="19" r="5" fill="#F6CDD2" stroke="#9C656C" strokeWidth="1" />
        <circle cx="23" cy="27" r="5" fill="#F6CDD2" stroke="#9C656C" strokeWidth="1" />
        <circle cx="15" cy="27" r="5" fill="#F6CDD2" stroke="#9C656C" strokeWidth="1" />
        <circle cx="12" cy="19" r="5" fill="#F6CDD2" stroke="#9C656C" strokeWidth="1" />
        <circle cx="19" cy="21" r="3.2" fill="#F9DF9B" />
      </svg>
    );
  }
  if (stamp === 'star') {
    return (
      <svg width="34" height="38" viewBox="0 0 38 42" fill="none" aria-hidden="true">
        <path
          d="M19 7 L22.4 15.2 L31.2 15.9 L24.5 21.7 L26.5 30.3 L19 25.6 L11.5 30.3 L13.5 21.7 L6.8 15.9 L15.6 15.2 Z"
          fill="#F9E09C"
          stroke="#7A5F3D"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (stamp === 'camera') {
    return (
      <svg width="34" height="38" viewBox="0 0 38 42" fill="none" aria-hidden="true">
        <rect x="6" y="13" width="26" height="18" rx="3.5" fill="#EAE0D2" stroke="#5B463E" strokeWidth="1.3" />
        <path d="M13 13 L15 9.5 H23 L25 13" fill="#EAE0D2" stroke="#5B463E" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="19" cy="22" r="5" fill="#FFFDF9" stroke="#5B463E" strokeWidth="1.3" />
        <circle cx="19" cy="22" r="2.2" fill="#D99B9F" />
      </svg>
    );
  }
  // strawberry (Reference 3 style)
  return (
    <svg width="34" height="38" viewBox="0 0 38 42" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="34" height="38" rx="2" fill="#FBECEF" />
      <path
        d="M19 13 C14 13 10.5 17 11.5 23 C12.5 29 16.2 33.5 19 34 C21.8 33.5 25.5 29 26.5 23 C27.5 17 24 13 19 13 Z"
        fill="#EA8E98"
        stroke="#8B4D54"
        strokeWidth="1.3"
      />
      <path
        d="M14 14 C16 10.5 19 10.5 19 13.5 C19 10.5 22 10.5 24 14 C21.5 15 16.5 15 14 14 Z"
        fill="#7DA075"
        stroke="#4D6847"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="19.5" r="0.8" fill="#FFF6F7" />
      <circle cx="21.5" cy="19" r="0.8" fill="#FFF6F7" />
      <circle cx="18.5" cy="24" r="0.8" fill="#FFF6F7" />
      <circle cx="15.5" cy="26.5" r="0.8" fill="#FFF6F7" />
      <circle cx="22" cy="26" r="0.8" fill="#FFF6F7" />
    </svg>
  );
}

function PostmarkSvg({ dateLabel }: { dateLabel: string }) {
  const shortDate = dateLabel.replace(/\s*\([^)]*\)/, '').trim().slice(0, 12);
  return (
    <svg
      width="86"
      height="50"
      viewBox="0 0 96 54"
      fill="none"
      aria-hidden="true"
      style={{
        position: 'absolute',
        right: 26,
        top: 8,
        pointerEvents: 'none',
        opacity: 0.72,
      }}
    >
      {/* Wavy cancellation lines */}
      <path
        d="M4 14 Q16 10 28 14 T52 14"
        stroke="#7D6C63"
        strokeWidth="1.1"
        fill="none"
      />
      <path
        d="M2 22 Q14 18 26 22 T50 22"
        stroke="#7D6C63"
        strokeWidth="1.1"
        fill="none"
      />
      <path
        d="M4 30 Q16 26 28 30 T52 30"
        stroke="#7D6C63"
        strokeWidth="1.1"
        fill="none"
      />
      {/* Circular postmark */}
      <circle cx="67" cy="27" r="20" stroke="#7D6C63" strokeWidth="1.2" />
      <circle cx="67" cy="27" r="16" stroke="#7D6C63" strokeWidth="0.8" strokeDasharray="2 2" />
      <text
        x="67"
        y="25"
        textAnchor="middle"
        fill="#6A5A52"
        fontSize="6.2"
        fontFamily="monospace"
      >
        {shortDate}
      </text>
      <text
        x="67"
        y="35"
        textAnchor="middle"
        fill="#6A5A52"
        fontSize="5.2"
        letterSpacing="0.5"
      >
        PIECES OF US
      </text>
    </svg>
  );
}

function DoodleSvg({ doodle }: { doodle: DoodleKind }) {
  if (doodle === 'heart') {
    return (
      <svg width="46" height="36" viewBox="0 0 54 42" fill="none" aria-hidden="true">
        <path
          d="M20 33 C20 33 8 24.5 8 16.5 C8 12.6 11 9.8 14.6 9.8 C17 9.8 18.8 11 20 12.8 C21.2 11 23 9.8 25.4 9.8 C29 9.8 32 12.6 32 16.5 C32 24.5 20 33 20 33 Z"
          fill="#F5C7CC"
          stroke="#4A3C35"
          strokeWidth="1.5"
        />
        <path
          d="M39 20 C39 20 33 15.6 33 11.6 C33 9.6 34.5 8.2 36.4 8.2 C37.6 8.2 38.5 8.8 39 9.7 C39.5 8.8 40.4 8.2 41.6 8.2 C43.5 8.2 45 9.6 45 11.6 C45 15.6 39 20 39 20 Z"
          fill="#F9DDE0"
          stroke="#4A3C35"
          strokeWidth="1.3"
        />
      </svg>
    );
  }
  if (doodle === 'coffee') {
    return (
      <svg width="46" height="38" viewBox="0 0 52 44" fill="none" aria-hidden="true">
        <ellipse cx="24" cy="36" rx="15" ry="4" fill="#FAF4EA" stroke="#4A3C35" strokeWidth="1.4" />
        <path d="M13 18 H33 L31 33 C30.5 34.8 15.5 34.8 15 33 Z" fill="#FFFDF9" stroke="#4A3C35" strokeWidth="1.5" />
        <path d="M33 20.5 C37.5 20.5 37.5 28 32 28" stroke="#4A3C35" strokeWidth="1.5" />
        <path d="M19 13 C18 10 21 8.5 19.5 5.5M26 13 C25 10 28 8.5 26.5 5.5" stroke="#8C7466" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (doodle === 'sparkles') {
    return (
      <svg width="46" height="36" viewBox="0 0 54 42" fill="none" aria-hidden="true">
        <path d="M22 6 L24.8 15.2 L34 18 L24.8 20.8 L22 30 L19.2 20.8 L10 18 L19.2 15.2 Z" fill="#FBE5A6" stroke="#4A3C35" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M40 16 L41.5 20.5 L46 22 L41.5 23.5 L40 28 L38.5 23.5 L34 22 L38.5 20.5 Z" fill="#F5C7CC" stroke="#4A3C35" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    );
  }
  if (doodle === 'flower') {
    return (
      <svg width="44" height="38" viewBox="0 0 50 44" fill="none" aria-hidden="true">
        <path d="M25 22 V39" stroke="#6E8E68" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M25 32 C29 29 33 29 34 32 C31 34 28 34 25 32 Z" fill="#A9C49E" stroke="#4A3C35" strokeWidth="1.2" />
        <circle cx="25" cy="11" r="4.5" fill="#FFFDF9" stroke="#4A3C35" strokeWidth="1.3" />
        <circle cx="31.5" cy="15.5" r="4.5" fill="#FFFDF9" stroke="#4A3C35" strokeWidth="1.3" />
        <circle cx="29" cy="22.5" r="4.5" fill="#FFFDF9" stroke="#4A3C35" strokeWidth="1.3" />
        <circle cx="21" cy="22.5" r="4.5" fill="#FFFDF9" stroke="#4A3C35" strokeWidth="1.3" />
        <circle cx="18.5" cy="15.5" r="4.5" fill="#FFFDF9" stroke="#4A3C35" strokeWidth="1.3" />
        <circle cx="25" cy="17.5" r="3.6" fill="#F7D77F" stroke="#4A3C35" strokeWidth="1.3" />
      </svg>
    );
  }
  // cake (Reference 3 style strawberry cake + heart)
  return (
    <svg width="50" height="44" viewBox="0 0 56 50" fill="none" aria-hidden="true">
      <path
        d="M42.5 14C42.5 12.1 44.1 10.9 45.7 11.5C46.6 11.8 47.2 12.6 47.4 13.4C47.7 12.2 48.7 11.3 50 11.5C51.7 11.8 52.6 13.5 51.8 15.3C50.9 17.3 47.4 20 47.4 20C47.4 20 43.3 17.1 42.5 14.9C42.4 14.6 42.5 14.3 42.5 14Z"
        fill="#F4C7CB"
        stroke="#4A3C35"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <ellipse cx="23" cy="40" rx="16" ry="4.2" fill="#FAF4EA" stroke="#4A3C35" strokeWidth="1.5" />
      <path d="M12 27 L34 23 L35 37.5 C35 39 12 40 12 37.5 Z" fill="#F5DFC6" stroke="#4A3C35" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 32.5 Q18 31 23.5 32 Q29 33 34.5 30.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12 32.5 Q18 31 23.5 32 Q29 33 34.5 30.5" stroke="#4A3C35" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M10.5 27 C10.5 23.5 18 20.5 24 20.5 C30 20.5 35.5 22.5 35.5 25 C35.5 27 32 28.5 29.5 27 C27.5 25.8 25.5 28.8 22.5 27.6 C19.5 26.4 17 29.5 14 28 C12 27 10.5 28 10.5 27 Z" fill="#FFFDF9" stroke="#4A3C35" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M21 18.5 C21 15 24 12.8 26.5 13.5 C29 14.2 29.5 17.8 27.5 20.5 C26 22.5 21 21.5 21 18.5 Z" fill="#E58B94" stroke="#4A3C35" strokeWidth="1.4" />
      <path d="M24 13.5 C25 11.5 27.5 11.5 28 13.5" stroke="#6B8E67" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="24.5" cy="17" r="0.7" fill="#FFF7F8" />
      <circle cx="26.8" cy="18.2" r="0.7" fill="#FFF7F8" />
    </svg>
  );
}

export function LiftedPhotoModal({
  photo,
  canPrev,
  canNext,
  isFlipped,
  onToggleFlip,
  onPrev,
  onNext,
  onPutBack,
  onOpenEditor,
}: LiftedPhotoModalProps) {
  const gestureStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);
  const lastSwipeAtRef = useRef<number>(0);

  if (!photo) {
    return null;
  }

  const fontFamily = getFontFamily(photo.fontId);

  const startGesture = (x: number, y: number) => {
    gestureStartRef.current = { x, y };
    suppressNextClickRef.current = false;
  };

  const endGesture = (x: number, y: number) => {
    const start = gestureStartRef.current;
    gestureStartRef.current = null;
    if (!start) {
      return;
    }
    const dx = x - start.x;
    const dy = y - start.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 8) {
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);
    }

    const now = Date.now();
    if (
      now - lastSwipeAtRef.current >= 120 &&
      Math.abs(dx) >= 48 &&
      Math.abs(dx) > Math.abs(dy) * 1.4
    ) {
      lastSwipeAtRef.current = now;
      if (dx < 0 && canNext) {
        onNext();
      } else if (dx > 0 && canPrev) {
        onPrev();
      }
    }
  };

  return (
    <div
      className="lifted-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`查看照片：${photo.caption}`}
      onClick={onPutBack}
    >
      <div
        className="lifted-flip-scene"
        onClick={(e) => {
          e.stopPropagation();
          if (suppressNextClickRef.current) {
            suppressNextClickRef.current = false;
            return;
          }
          onToggleFlip();
        }}
        onPointerDown={(e) => {
          if (e.button === 0 || e.pointerType === 'touch') {
            startGesture(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          endGesture(e.clientX, e.clientY);
        }}
        onPointerCancel={() => {
          gestureStartRef.current = null;
        }}
        onTouchStart={(e) => {
          const touch = e.touches[0];
          if (touch) {
            startGesture(touch.clientX, touch.clientY);
          }
        }}
        onTouchEnd={(e) => {
          const touch = e.changedTouches[0];
          if (touch) {
            endGesture(touch.clientX, touch.clientY);
          }
        }}
      >
        <div
          className={`lifted-flip-card${isFlipped ? ' is-flipped' : ''}`}
          data-testid="lifted-card"
          data-flipped={isFlipped ? 'true' : 'false'}
        >
          {/* Front Face */}
          <div
            className={`lifted-face lifted-face--front scallop-frame${
              isFlipped ? ' lifted-face--inactive' : ''
            }`}
            aria-hidden={isFlipped}
          >
            <CornerAccentSvg accent={photo.cornerAccent} />
            <div className="lifted-front__photo-wrap">
              <img
                className="lifted-front__img"
                src={photo.imageUrl}
                alt={photo.caption}
                draggable={false}
              />
            </div>
            <p
              className="lifted-front__caption"
              data-testid="lifted-front-caption"
              style={{ fontFamily }}
            >
              {photo.caption}
            </p>
          </div>

          {/* Back Face */}
          <div
            className={`lifted-face lifted-face--back scallop-frame dotgrid-surface${
              !isFlipped ? ' lifted-face--inactive' : ''
            }`}
            aria-hidden={!isFlipped}
          >
            <div className="lifted-back__header">
              <div className="lifted-back__date" style={{ fontFamily }}>
                <span>{photo.dateLabel}</span>
                <WeatherIconSvg weather={photo.weather} />
              </div>

              <div className="postage-stamp-group">
                <PostmarkSvg dateLabel={photo.dateLabel} />
                <div className="postage-stamp">
                  <StampIllustration stamp={photo.stampKind} />
                </div>
              </div>
            </div>

            <div
              className="lifted-back__diary"
              data-testid="lifted-back-diary"
              style={{ fontFamily }}
              onWheel={(e) => e.stopPropagation()}
            >
              {photo.diaryText}
            </div>

            <div className="lifted-back__footer">
              <DoodleSvg doodle={photo.doodleKind} />
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          maxWidth: '94vw',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="pill-btn"
          onClick={onToggleFlip}
          data-testid="flip-card-btn"
          style={{ padding: '8px 20px' }}
        >
          <RotateCw size={15} />
          <span>{isFlipped ? '翻回正面' : '翻看背面'}</span>
        </button>

        <div className="lifted-controls-bar">
          <div className="lifted-segmented-pill">
            <button
              type="button"
              className="lifted-segmented-pill__btn"
              onClick={onPrev}
              disabled={!canPrev}
              data-testid="prev-photo-btn"
            >
              ← 上一张
            </button>
            <button
              type="button"
              className="lifted-segmented-pill__btn"
              onClick={onOpenEditor}
              data-testid="edit-photo-btn"
            >
              <Pencil size={14} />
              <span>编辑</span>
            </button>
            <button
              type="button"
              className="lifted-segmented-pill__btn"
              onClick={onNext}
              disabled={!canNext}
              data-testid="next-photo-btn"
            >
              下一张 →
            </button>
          </div>

          <button
            type="button"
            className="pill-btn"
            onClick={onPutBack}
            data-testid="put-back-btn"
          >
            放回原页
          </button>
        </div>
      </div>
    </div>
  );
}
