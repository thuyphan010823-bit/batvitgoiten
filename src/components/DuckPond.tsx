import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Student } from '../types';
import { DUCK_IMAGES_3D, DuckImage3D, SwimmingDuck3D } from './DuckImage3D';
import { soundEngine } from '../utils/sound';

interface DuckPondProps {
  uncalledStudents: Student[];
  isSwimming: boolean;
  onStartCatch: () => void;
  totalStudents: number;
}

interface DuckAgent {
  id: string;
  label: number;
  name: string;
  styleVariant: number;
  x: number; // percentage aligned to 3D pond open water
  y: number; // percentage aligned to 3D pond open water
  vx: number;
  vy: number;
  facingRight: boolean;
  bobOffset: number;
  nextTurnAt: number;
}

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

const MAX_VISIBLE_DUCKS = 14;

// Open turquoise water center ellipse inside pond_bg_3d (percentages of full image)
const WATER_CENTER_X = 50;
const WATER_CENTER_Y = 63;
const WATER_RX = 25;
const WATER_RY = 18;

/** Soft 3D-style fluttering butterfly */
const Butterfly: React.FC<{ color: string; accent: string }> = ({ color, accent }) => (
  <svg width="34" height="28" viewBox="0 0 38 30" fill="none" aria-hidden="true">
    <g className="animate-butterfly-wing">
      <ellipse cx="11" cy="11" rx="9" ry="7" fill={color} stroke={accent} strokeWidth="1.2" transform="rotate(-18 11 11)" />
      <ellipse cx="12" cy="20" rx="6" ry="5" fill={color} stroke={accent} strokeWidth="1.2" transform="rotate(15 12 20)" />
      <ellipse cx="27" cy="11" rx="9" ry="7" fill={color} stroke={accent} strokeWidth="1.2" transform="rotate(18 27 11)" />
      <ellipse cx="26" cy="20" rx="6" ry="5" fill={color} stroke={accent} strokeWidth="1.2" transform="rotate(-15 26 20)" />
    </g>
    <ellipse cx="19" cy="15" rx="2.1" ry="8" fill="#451A03" />
    <path d="M18 8 Q14 2 12 3" stroke="#451A03" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M20 8 Q24 2 26 3" stroke="#451A03" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const DuckPond: React.FC<DuckPondProps> = ({
  uncalledStudents,
  isSwimming,
  onStartCatch,
  totalStudents,
}) => {
  const displayedStudents = useMemo(
    () => uncalledStudents.slice(0, MAX_VISIBLE_DUCKS),
    [uncalledStudents]
  );

  const agentsRef = useRef<DuckAgent[]>([]);
  const [, setTick] = useState(0);
  const [clickRipples, setClickRipples] = useState<ClickRipple[]>([]);
  const [bgFailed, setBgFailed] = useState(false);
  const rippleCounterRef = useRef(0);
  const isSwimmingRef = useRef(isSwimming);
  isSwimmingRef.current = isSwimming;

  // Sync agents when uncalled students change
  useEffect(() => {
    const existing = new Map(agentsRef.current.map((a) => [a.id, a]));
    const count = displayedStudents.length;

    agentsRef.current = displayedStudents.map((s, idx) => {
      const prev = existing.get(s.id);
      if (prev) {
        return { ...prev, label: idx + 1, name: s.name, styleVariant: s.duckStyle };
      }
      const angle = (idx / Math.max(count, 1)) * Math.PI * 2 + 0.3;
      const radiusFactor = count <= 4 ? 0.52 : 0.42 + (idx % 3) * 0.24;
      const x = WATER_CENTER_X + Math.cos(angle) * WATER_RX * radiusFactor;
      const y = WATER_CENTER_Y + Math.sin(angle) * WATER_RY * radiusFactor;
      const dirX = Math.random() > 0.5 ? 1 : -1;
      const speed = 2.4 + Math.random() * 1.9;
      return {
        id: s.id,
        label: idx + 1,
        name: s.name,
        styleVariant: s.duckStyle,
        x,
        y,
        vx: dirX * speed,
        vy: (Math.random() - 0.5) * 1.8,
        facingRight: dirX > 0,
        bobOffset: idx * 0.25,
        nextTurnAt: performance.now() + 1800 + Math.random() * 2500,
      };
    });
    setTick((t) => t + 1);
  }, [displayedStudents]);

  // Smooth requestAnimationFrame swimming simulation bounded to the 3D water surface
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const fast = isSwimmingRef.current;
      const agents = agentsRef.current;

      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];

        if (now >= a.nextTurnAt) {
          const speed = fast ? 22 + Math.random() * 15 : 2.8 + Math.random() * 2.1;
          const angle = Math.random() * Math.PI * 2;
          a.vx = Math.cos(angle) * speed;
          a.vy = Math.sin(angle) * speed * 0.65;
          a.nextTurnAt = now + (fast ? 320 + Math.random() * 350 : 2200 + Math.random() * 3000);
        }

        const currentSpeed = Math.hypot(a.vx, a.vy);
        if (fast && currentSpeed < 18) {
          const factor = 25 / Math.max(currentSpeed, 0.5);
          a.vx *= factor;
          a.vy *= factor;
        } else if (!fast && currentSpeed > 7.5) {
          a.vx *= 0.88;
          a.vy *= 0.88;
        }

        a.x += a.vx * dt;
        a.y += a.vy * dt;

        // Soft elliptical water boundary matching the 3D pond render
        const dx = (a.x - WATER_CENTER_X) / WATER_RX;
        const dy = (a.y - WATER_CENTER_Y) / WATER_RY;
        const dist = Math.hypot(dx, dy);
        if (dist > 1) {
          const nx = dx / dist;
          const ny = dy / dist;
          a.x = WATER_CENTER_X + nx * (WATER_RX * 0.96);
          a.y = WATER_CENTER_Y + ny * (WATER_RY * 0.96);
          const dot = a.vx * nx + a.vy * ny;
          if (dot > 0) {
            a.vx -= 2 * dot * nx;
            a.vy -= 2 * dot * ny;
          }
          if (fast) {
            a.vx += (Math.random() - 0.5) * 7;
            a.vy += (Math.random() - 0.5) * 5;
          }
        }

        if (Math.abs(a.vx) > 0.2) {
          a.facingRight = a.vx > 0;
        }
      }

      setTick((t) => (t + 1) % 100000);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const spawnRipple = (clientX: number, clientY: number, rect: DOMRect) => {
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    const id = ++rippleCounterRef.current;
    setClickRipples((prev) => [...prev.slice(-6), { id, x, y }]);
    window.setTimeout(() => {
      setClickRipples((prev) => prev.filter((r) => r.id !== id));
    }, 1500);
  };

  const handleDuckClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    soundEngine.playQuack(0.95 + Math.random() * 0.35);
    const parent = e.currentTarget.closest('[data-pond-water]');
    if (parent) {
      spawnRipple(e.clientX, e.clientY, parent.getBoundingClientRect());
    }
  };

  const handleWaterClick = (e: React.MouseEvent<HTMLDivElement>) => {
    soundEngine.playSplash();
    spawnRipple(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
  };

  const hiddenExtraCount = Math.max(0, uncalledStudents.length - MAX_VISIBLE_DUCKS);

  const duckBasePx =
    displayedStudents.length <= 5
      ? 112
      : displayedStudents.length <= 10
      ? 96
      : 82;

  return (
    <div className="relative w-full mx-auto select-none">
      {/* 3D Cartoon Animated Movie Pond Stage */}
      <div
        data-pond-water="true"
        onClick={handleWaterClick}
        className="relative w-full rounded-[34px] md:rounded-[44px] overflow-hidden cursor-pointer border-[5px] border-white/90 shadow-[0_22px_50px_-14px_rgba(14,116,144,0.38)]"
        style={{
          aspectRatio: '16 / 8.8',
          minHeight: 'clamp(320px, 50vh, 560px)',
          background: bgFailed
            ? 'radial-gradient(ellipse at 50% 60%, #7DD3FC 0%, #0EA5E9 50%, #22C55E 100%)'
            : '#38BDF8',
        }}
      >
        {/* Generated 3D Pixar-style Pond Diorama Background */}
        {!bgFailed && (
          <img
            src={DUCK_IMAGES_3D.pondBg}
            alt="Ao vịt hoạt hình 3D xanh mát có hoa sen và lá sen"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
          />
        )}

        {/* Ambient shimmering water ripples across the open turquoise center */}
        <div
          className="absolute top-[55%] left-[38%] w-24 h-10 rounded-full border-2 border-white/55 pointer-events-none animate-ripple-ambient"
        />
        <div
          className="absolute top-[69%] left-[58%] w-28 h-12 rounded-full border-2 border-white/50 pointer-events-none animate-ripple-ambient"
          style={{ animationDelay: '1.8s' }}
        />
        <div
          className="absolute top-[50%] left-[54%] w-20 h-9 rounded-full border-2 border-white/45 pointer-events-none animate-ripple-ambient"
          style={{ animationDelay: '3.2s' }}
        />

        {/* Rising sparkling water bubbles */}
        {[
          { left: '32%', top: '70%', delay: '0s', size: 9 },
          { left: '46%', top: '54%', delay: '0.9s', size: 7 },
          { left: '63%', top: '66%', delay: '1.6s', size: 10 },
          { left: '56%', top: '78%', delay: '0.4s', size: 8 },
        ].map((b, i) => (
          <div
            key={i}
            className="absolute rounded-full border-2 border-white/80 bg-white/35 pointer-events-none animate-bubble"
            style={{
              left: b.left,
              top: b.top,
              width: b.size,
              height: b.size,
              animationDelay: b.delay,
            }}
          />
        ))}

        {/* Interactive click ripples */}
        {clickRipples.map((r) => (
          <div
            key={r.id}
            className="absolute w-16 h-8 rounded-full border-[3px] border-white/90 pointer-events-none animate-ripple"
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
          />
        ))}

        {/* Empty state inside 3D pond */}
        {uncalledStudents.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center z-30">
            <div className="bg-white/95 backdrop-blur-xs rounded-3xl px-8 py-6 shadow-2xl border-4 border-[#FDE047] max-w-md animate-modal-pop">
              <div className="w-28 h-28 mx-auto -mt-14 mb-3 rounded-full overflow-hidden border-4 border-white shadow-xl">
                <DuckImage3D
                  src={totalStudents > 0 ? DUCK_IMAGES_3D.happy : DUCK_IMAGES_3D.quiz}
                  alt={totalStudents > 0 ? 'Chú vịt ăn mừng 3D' : 'Chú vịt cầm bảng 3D'}
                  fallbackMood={totalStudents > 0 ? 'happy' : 'holding-board'}
                  className="w-full h-full"
                />
              </div>
              {totalStudents === 0 ? (
                <>
                  <h3 className="font-display text-2xl md:text-3xl font-extrabold text-[#163A2A]">
                    Ao vịt đang trống!
                  </h3>
                  <p className="mt-2 text-base md:text-lg text-[#365D4B] font-semibold">
                    Thầy cô hãy mở mục <span className="text-[#0369A1]">Danh sách</span> để thêm tên các bạn vào nhé.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="font-display text-2xl md:text-3xl font-extrabold text-[#047857]">
                    Hoan hô! Tất cả các bạn đã tham gia!
                  </h3>
                  <p className="mt-2 text-base md:text-lg text-[#365D4B] font-semibold">
                    Thầy cô có thể nhấn <span className="text-[#B45309]">Chơi lại</span> để bắt đầu vòng mới.
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Swimming Volumetric 3D-Shaded Duckling Flock with perspective depth scaling */}
        {agentsRef.current.map((agent) => {
          // Subtle 3D perspective: ducks further back look slightly smaller
          const depthProgress = (agent.y - (WATER_CENTER_Y - WATER_RY)) / (WATER_RY * 2);
          const perspectiveScale = 0.78 + Math.max(0, Math.min(1, depthProgress)) * 0.34;
          const zIndex = Math.round(agent.y);
          const sizePx = Math.round(duckBasePx * perspectiveScale);

          return (
            <div
              key={agent.id}
              className="absolute will-change-transform"
              style={{
                left: `${agent.x}%`,
                top: `${agent.y}%`,
                transform: 'translate(-50%, -50%)',
                zIndex,
              }}
            >
              {/* Fast swimming splash trail */}
              {isSwimming && (
                <div
                  className="absolute left-1/2 bottom-1 w-16 h-6 rounded-full border-2 border-white/85 pointer-events-none animate-ripple"
                  style={{ animationDuration: '0.62s' }}
                />
              )}
              <button
                type="button"
                onClick={handleDuckClick}
                title={`Chú vịt số ${agent.label}`}
                aria-label={`Chú vịt số ${agent.label}`}
                className="relative block focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-300 rounded-full cursor-pointer transition-transform hover:scale-110"
                style={
                  {
                    width: `${sizePx}px`,
                    height: `${Math.round(sizePx * 0.84)}px`,
                    transform: agent.facingRight ? 'scaleX(1)' : 'scaleX(-1)',
                    '--duck-label-flip': agent.facingRight ? '1' : '-1',
                  } as React.CSSProperties
                }
              >
                <div
                  className={isSwimming ? 'w-full h-full animate-duck-bob-fast' : 'w-full h-full animate-duck-bob'}
                  style={{ animationDelay: `${agent.bobOffset}s` }}
                >
                  <SwimmingDuck3D
                    styleVariant={agent.styleVariant}
                    label={agent.label}
                    fast={isSwimming}
                  />
                </div>
              </button>
            </div>
          );
        })}

        {/* Animated fluttering butterflies above the pond */}
        <div className="absolute top-[22%] left-[26%] pointer-events-none z-40 animate-butterfly-1">
          <Butterfly color="#FBCFE8" accent="#BE185D" />
        </div>
        <div className="absolute top-[28%] right-[24%] pointer-events-none z-40 animate-butterfly-2">
          <Butterfly color="#FEF08A" accent="#B45309" />
        </div>

        {/* Swimming Suspense Banner inside pond */}
        {isSwimming && (
          <div className="absolute inset-x-0 top-5 flex justify-center z-50 pointer-events-none px-4">
            <div className="bg-white/95 border-4 border-[#F59E0B] text-[#92400E] px-7 py-2.5 rounded-full shadow-2xl font-display text-xl sm:text-2xl md:text-3xl font-extrabold tracking-wide animate-name-zoom">
              Đang chọn chú vịt may mắn...
            </div>
          </div>
        )}

        {/* Extra students indicator if > 14 uncalled students */}
        {hiddenExtraCount > 0 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
            <span className="bg-[#0F172A]/70 backdrop-blur-xs text-white text-xs sm:text-sm font-bold px-3.5 py-1 rounded-full whitespace-nowrap">
              Và +{hiddenExtraCount} chú vịt khác đang chờ lượt trong ao
            </span>
          </div>
        )}

        <button type="button" onClick={onStartCatch} className="sr-only">
          Bắt vịt ngay
        </button>
      </div>
    </div>
  );
};
