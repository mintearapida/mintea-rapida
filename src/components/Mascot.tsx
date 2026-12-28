import { tr } from '../lib/i18n';
import React from 'react';

/**
 * P26 — expresiile mascotei. Corpul, pălăria și obrajii sunt aceleași în toate variantele
 * (proporțiile modelului de bază); se schimbă doar ochii, sprâncenele și gura.
 * - welcome: zâmbetul de bază (bun venit), identic cu varianta dinainte de P26;
 * - encourage: zâmbet calm, sprâncene ușor ridicate (încurajare, fără ironie);
 * - success: ochi arcuiți de bucurie și gură deschisă (reușită).
 * Nicio expresie nu ridiculizează copilul (fără limbă scoasă, plâns sau dezaprobare).
 */
export type MascotMood = 'welcome' | 'encourage' | 'success';

const FACE_INK = '#253358';

function MascotFace({ mood }: { mood: MascotMood }) {
  if (mood === 'success') {
    return (
      <>
        {/* ochi arcuiți de bucurie */}
        <path d="M26.5 43.5Q31 38.5 35.5 43.5" stroke={FACE_INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M44.5 43.5Q49 38.5 53.5 43.5" stroke={FACE_INK} strokeWidth="2.8" strokeLinecap="round" fill="none" />
        {/* gura deschisă, zâmbet mare */}
        <path d="M32 48.5Q40 60 48 48.5Z" fill={FACE_INK} stroke={FACE_INK} strokeWidth="2" strokeLinejoin="round" />
      </>
    );
  }
  return (
    <>
      {mood === 'encourage' && (
        <>
          {/* sprâncene blânde, ridicate ușor */}
          <path d="M27 36.5Q31 34.2 35 36.5" stroke={FACE_INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M45 36.5Q49 34.2 53 36.5" stroke={FACE_INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </>
      )}
      {/* ochi */}
      <circle cx="31" cy="43" r="4" fill={FACE_INK} />
      <circle cx="49" cy="43" r="4" fill={FACE_INK} />
      <circle cx="32.4" cy="41.5" r="1.4" fill="#FFFFFF" />
      <circle cx="50.4" cy="41.5" r="1.4" fill="#FFFFFF" />
      {/* gura */}
      {mood === 'welcome' ? (
        <path d="M34 50.5C36.2 53.8 43.8 53.8 46 50.5" stroke={FACE_INK} strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M35 51.4C37 52.9 43 52.9 45 51.4" stroke={FACE_INK} strokeWidth="2.8" strokeLinecap="round" />
      )}
    </>
  );
}

export const BrainMascot: React.FC<{ size?: number; className?: string; mood?: MascotMood }> = ({
  size = 56,
  className = '',
  mood = 'welcome',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Winter snowflake sparkle */}
    <g stroke="#7BB9FF" strokeWidth="2" strokeLinecap="round">
      <path d="M14 3.5V12.5" />
      <path d="M10 5.75L18 10.25" />
      <path d="M10 10.25L18 5.75" />
    </g>
    <circle cx="21" cy="19" r="3" fill="#FFD43B" />
    {/* Brain body */}
    <path
      d="M40 24C34 21 25 22 21 28C15 29 11 35 13 42C10 48 14 56 21 57C24 63 33 65 40 61C47 65 56 63 59 57C66 56 70 48 67 42C69 35 65 29 59 28C55 22 46 21 40 24Z"
      fill="#FF78A9"
      stroke="#253358"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    {/* Soft top highlight */}
    <path
      d="M24 31C26 27 32 26 36 28"
      stroke="#FFB8D2"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M46 28C50 26 55 27 57 31"
      stroke="#FFB8D2"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Center wave */}
    <path
      d="M40 25V33"
      stroke="#D9457A"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    {/* Santa hat, perched jauntily on the right */}
    <g transform="rotate(14 56 22)">
      <path
        d="M44 25 C45 14 49 8 55.5 7 C62 6 66.5 13 68 25 Z"
        fill="#e23b48"
        stroke="#253358"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M50.5 14 C52.5 11.5 55 10.5 57.5 10.8"
        stroke="#ffffff"
        strokeWidth="2.2"
        opacity="0.65"
        strokeLinecap="round"
      />
      <rect
        x="41.5"
        y="21"
        width="29"
        height="8.5"
        rx="4.25"
        fill="#FFFFFF"
        stroke="#253358"
        strokeWidth="2.8"
      />
      <circle cx="56" cy="6.5" r="4.3" fill="#FFFFFF" stroke="#253358" strokeWidth="2.4" />
    </g>
    {/* Rosy cheeks */}
    <ellipse cx="24" cy="48" rx="4.5" ry="2.8" fill="#e2485c" opacity={mood === 'success' ? 0.7 : 0.5} />
    <ellipse cx="56" cy="48" rx="4.5" ry="2.8" fill="#e2485c" opacity={mood === 'success' ? 0.7 : 0.5} />
    {/* Expresia (P26) */}
    <MascotFace mood={mood} />
    {/* Bottom shadow pill */}
    <ellipse cx="40" cy="72" rx="18" ry="3.5" fill="#253358" opacity="0.1" />
  </svg>
);

const CONFETTI_COLORS = ['#e23b48', '#ffd43b', '#26cc6b', '#54a0ff', '#f0a12c', '#a78bfa'];

export const ConfettiBurst: React.FC = () => {
  const pieces = React.useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 39) % 88)}%`,
        delay: `${(i % 7) * 90}ms`,
        dur: `${1250 + (i % 5) * 240}ms`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 7 + (i % 4) * 2.5,
        round: i % 3 === 0,
      })),
    []
  );

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-60 overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            position: 'absolute',
            top: 0,
            left: p.left,
            width: p.size,
            height: p.round ? p.size : p.size * 0.58,
            borderRadius: p.round ? '9999px' : '2px',
            backgroundColor: p.color,
            animation: `confettiFall ${p.dur} ease-in ${p.delay} both`,
          }}
        />
      ))}
    </div>
  );
};

/** Scalloped garland with twinkling Christmas lights (decorative). */
export const FestiveLights: React.FC<{ className?: string }> = ({ className = '' }) => {
  const BULBS = ['#e23b48', '#f0b429', '#2fae5e', '#58a6e8'];
  const segs = Array.from({ length: 10 }, (_, i) => i);
  return (
    <div className={`flex items-start pointer-events-none select-none ${className}`} aria-hidden="true">
      {segs.map((i) => (
        <div
          key={i}
          className="relative flex-1 h-5 border-[2.5px] border-t-0 border-[#2e7d4f] rounded-b-full"
        >
          <span
            className="anim-twinkle absolute left-1/2 -translate-x-1/2 bottom-[-7px] w-[9px] h-[11px] rounded-full"
            style={{
              background: BULBS[i % BULBS.length],
              boxShadow: `0 0 7px ${BULBS[i % BULBS.length]}99`,
              animationDelay: `${(i % 5) * 0.32}s`,
            }}
          />
        </div>
      ))}
    </div>
  );
};

const DIE_PIPS: number[][] = [
  [4],
  [0, 8],
  [0, 4, 8],
  [0, 2, 6, 8],
  [0, 2, 4, 6, 8],
  [0, 2, 3, 5, 6, 8],
];

export const DieFace: React.FC<{ value: number }> = ({ value }) => {
  const pips = DIE_PIPS[Math.max(0, Math.min(5, value - 1))];
  return (
    <span
      className="inline-grid grid-cols-3 grid-rows-3 w-14 h-14 bg-white rounded-2xl p-2 gap-1 border-[3px] border-[#ff9f43]"
      style={{ boxShadow: '0 4px 0 #e0822a, inset 0 2px 0 #fff7ed' }}
      aria-label={tr('Zar {n}').replace('{n}', String(value))}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <i
          key={i}
          className={`block rounded-full transition-transform ${
            pips.includes(i) ? 'bg-[#253358] scale-95' : 'bg-transparent'
          }`}
        />
      ))}
    </span>
  );
};

export const AnalogClock: React.FC<{ hour: number; minute: number }> = ({ hour, minute }) => {
  const xy = (deg: number, len: number): [number, number] => {
    const r = (deg * Math.PI) / 180;
    return [100 + len * Math.sin(r), 100 - len * Math.cos(r)];
  };

  const [hx, hy] = xy(((hour % 12) + minute / 60) * 30, 46);
  const [mx, my] = xy(minute * 6, 70);

  return (
    <svg viewBox="0 0 200 200" className="w-44 h-44 drop-shadow-md select-none" aria-hidden="true">
      {/* Outer rim */}
      <circle cx="100" cy="100" r="96" fill="#ff9f43" />
      <circle cx="100" cy="100" r="89" fill="#ffffff" stroke="#ffe4c4" strokeWidth="3" />
      {/* Minute ticks */}
      {Array.from({ length: 60 }, (_, i) => {
        const major = i % 5 === 0;
        const [x1, y1] = xy(i * 6, major ? 81 : 84);
        const [x2, y2] = xy(i * 6, 87.5);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={major ? '#ff9f43' : '#c9d8e6'}
            strokeWidth={major ? 3 : 1.4}
            strokeLinecap="round"
          />
        );
      })}
      {/* Numbers */}
      {Array.from({ length: 12 }, (_, i) => {
        const [tx, ty] = xy(i * 30, 68);
        return (
          <text
            key={i}
            x={tx}
            y={ty + 6}
            textAnchor="middle"
            fontSize="17"
            fontWeight="800"
            fill="#253358"
            fontFamily="Baloo 2, sans-serif"
          >
            {i === 0 ? 12 : i}
          </text>
        );
      })}
      {/* Hour hand */}
      <line
        x1="100"
        y1="100"
        x2={hx}
        y2={hy}
        stroke="#253358"
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      {/* Minute hand */}
      <line
        x1="100"
        y1="100"
        x2={mx}
        y2={my}
        stroke="#e23b48"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      {/* Center pin */}
      <circle cx="100" cy="100" r="7" fill="#ffd43b" stroke="#253358" strokeWidth="2.5" />
    </svg>
  );
};

export const ChessPieceSvg: React.FC<{ piece: string; className?: string }> = ({
  piece,
  className = 'w-[84%] h-[84%]',
}) => {
  const isWhite = piece === piece.toUpperCase();
  const type = piece.toLowerCase();
  const fill = isWhite ? '#fffdf8' : '#2c2235';
  const stroke = isWhite ? '#253358' : '#140e1a';
  const detail = isWhite ? '#253358' : '#f3e5cc';
  const hi = isWhite ? '#f1e4cb' : '#4f3f5e';

  return (
    <svg
      viewBox="0 0 45 45"
      className={`${className} drop-shadow-[0_2px_1.5px_rgba(0,0,0,0.28)] pointer-events-none select-none`}
      aria-hidden="true"
    >
      {type === 'p' && (
        <g stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
            fill={fill}
          />
          <path d="M14.5 36.5h16" stroke={detail} strokeWidth="1.5" opacity="0.55" />
        </g>
      )}
      {type === 'r' && (
        <g stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill={fill}>
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
          <path d="M34 14l-3 3H14l-3-3" />
          <path d="M31 17v12.5H14V17" />
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
          <path d="M14 17h17M14 29.5h17" stroke={detail} strokeWidth="1.3" fill="none" opacity="0.7" />
        </g>
      )}
      {type === 'n' && (
        <g stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"
            fill={fill}
          />
          <path
            d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"
            fill={fill}
          />
          <circle cx="15" cy="15.5" r="1.2" fill={detail} stroke="none" />
          <path
            d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z"
            fill={hi}
            stroke="none"
            opacity="0.45"
          />
        </g>
      )}
      {type === 'b' && (
        <g stroke={stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"
            fill={fill}
          />
          <path
            d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"
            fill={fill}
          />
          <circle cx="22.5" cy="8" r="2.7" fill={fill} />
          <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" stroke={detail} strokeWidth="1.6" fill="none" />
        </g>
      )}
      {type === 'q' && (
        <g stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="12" r="2.5" fill={fill} />
          <circle cx="14" cy="9" r="2.5" fill={fill} />
          <circle cx="22.5" cy="8" r="2.5" fill={fill} />
          <circle cx="31" cy="9" r="2.5" fill={fill} />
          <circle cx="39" cy="12" r="2.5" fill={fill} />
          <path
            d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"
            fill={fill}
          />
          <path
            d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"
            fill={fill}
          />
          <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" stroke={detail} strokeWidth="1.4" fill="none" />
        </g>
      )}
      {type === 'k' && (
        <g stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.5 11.63V6M20 8h5" stroke={stroke} strokeWidth="2.2" fill="none" />
          <path
            d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"
            fill={fill}
          />
          <path
            d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"
            fill={fill}
          />
          <path
            d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0"
            stroke={detail}
            strokeWidth="1.35"
            fill="none"
          />
        </g>
      )}
    </svg>
  );
};

export const CheckerDisc: React.FC<{ isWhite: boolean; isKing: boolean }> = ({
  isWhite,
  isKing,
}) => (
  <span
    className="w-[78%] h-[78%] rounded-full flex items-center justify-center relative pointer-events-none select-none"
    style={{
      background: isWhite
        ? 'radial-gradient(circle at 32% 28%, #ffffff 0%, #f5ebd4 65%, #d9c8a4 100%)'
        : 'radial-gradient(circle at 32% 28%, #70494f 0%, #331e24 68%, #1a0d11 100%)',
      border: isWhite ? '2px solid #bfa97f' : '2px solid #14080c',
      boxShadow:
        'inset 0 -3px 2px rgba(0,0,0,0.25), inset 0 2px 3px rgba(255,255,255,0.35), 0 3px 4px rgba(0,0,0,0.38)',
    }}
  >
    <span
      className="w-[72%] h-[72%] rounded-full flex items-center justify-center"
      style={{
        border: isWhite ? '1.5px solid rgba(155,130,85,0.38)' : '1.5px solid rgba(255,220,200,0.18)',
      }}
    >
      {isKing && (
        <svg viewBox="0 0 24 24" className="w-[78%] h-[78%] drop-shadow" aria-hidden="true">
          <path
            d="M3 18h18l-1.5-9-4.5 3.5L12 6l-3 6.5L4.5 9 3 18zm1 2.5h16v-1.5H4v1.5z"
            fill="#ffd43b"
            stroke="#9c6500"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  </span>
);
