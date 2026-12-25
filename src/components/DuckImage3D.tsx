import React, { useState } from 'react';
import { DuckSprite, DuckMood } from './DuckSprite';

export const DUCK_IMAGES_3D = {
  pondBg: '/src/assets/images/pond_bg_3d_1798078598102.jpg',
  jump: '/src/assets/images/duck_jump_3d_1798078598362.jpg',
  quiz: '/src/assets/images/duck_quiz_3d_1798078599355.jpg',
  happy: '/src/assets/images/duck_happy_3d_1798078600000.jpg',
  comfort: '/src/assets/images/duck_comfort_3d_1798078599292.jpg',
  swimFlock: [
    '/src/assets/images/duck_swim_3d_a.png',
    '/src/assets/images/duck_swim_3d_b.png',
    '/src/assets/images/duck_swim_3d_c.png',
    '/src/assets/images/duck_swim_3d_d.png',
  ],
} as const;

interface DuckImage3DProps {
  src: string;
  alt: string;
  fallbackMood: DuckMood;
  styleVariant?: number;
  className?: string;
}

export const DuckImage3D: React.FC<DuckImage3DProps> = ({
  src,
  alt,
  fallbackMood,
  styleVariant = 0,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-b from-sky-200 to-emerald-100 ${className}`}>
        <DuckSprite mood={fallbackMood} styleVariant={styleVariant} className="w-4/5 h-4/5" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};

interface SwimmingDuck3DProps {
  styleVariant: number;
  label: number;
  fast: boolean;
}

export const SwimmingDuck3D: React.FC<SwimmingDuck3DProps> = ({
  styleVariant,
  label,
  fast,
}) => {
  const [failed, setFailed] = useState(false);
  const src =
    DUCK_IMAGES_3D.swimFlock[Math.abs(styleVariant) % DUCK_IMAGES_3D.swimFlock.length];

  if (failed) {
    return (
      <DuckSprite
        mood="swimming"
        styleVariant={styleVariant}
        label={label}
        fast={fast}
        className="w-full h-full drop-shadow-[0_6px_8px_rgba(3,105,161,0.34)]"
      />
    );
  }

  return (
    <div className="relative w-full h-full pointer-events-none select-none">
      {/* Subtle underwater contact shadow */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[78%] h-[18%] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(2,80,130,0.44) 0%, rgba(2,132,199,0.16) 62%, transparent 100%)',
        }}
      />

      {/* Crisp curved white water ripple collar right along duck belly */}
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-[4%] w-[86%] h-[14%] rounded-full border-b-[2.5px] border-white/85"
        style={{
          boxShadow: '0 2px 6px rgba(255,255,255,0.45)',
        }}
      />

      {/* True transparent 3D Pixar-style fluffy duckling render */}
      <img
        src={src}
        alt={`Chú vịt vàng 3D số ${label}`}
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="relative z-10 w-full h-full object-contain object-bottom drop-shadow-[0_4px_6px_rgba(3,105,161,0.28)]"
      />

      {/* Tiny crisp floating number medallion near lower side so duck face stays 100% visible */}
      <span
        className="absolute z-20 left-[16%] bottom-[8%] min-w-[22px] h-[22px] px-1 rounded-full bg-white/95 border-2 border-[#F59E0B] text-[#92400E] font-display text-[11px] font-extrabold leading-none flex items-center justify-center shadow-sm tabular-nums"
        style={{ transform: 'scaleX(var(--duck-label-flip, 1))' }}
      >
        {label}
      </span>
    </div>
  );
};
