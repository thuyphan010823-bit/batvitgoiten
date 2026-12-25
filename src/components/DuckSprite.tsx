import React, { useId } from 'react';

export type DuckMood = 'swimming' | 'excited' | 'holding-board' | 'happy' | 'comfort';

interface DuckSpriteProps {
  mood?: DuckMood;
  styleVariant?: number;
  className?: string;
  label?: string | number;
  fast?: boolean;
}

/**
 * Volumetric 3D-shaded cartoon duckling SVG designed to blend seamlessly
 * on top of the sunlit 3D animated pond water without harsh 2D outlines.
 */
export const DuckSprite: React.FC<DuckSpriteProps> = ({
  mood = 'swimming',
  styleVariant = 0,
  className = '',
  label,
  fast = false,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');

  const isExcited = mood === 'excited' || mood === 'happy';
  const isComfort = mood === 'comfort';
  const showFeet =
    mood === 'excited' ||
    mood === 'happy' ||
    mood === 'comfort' ||
    mood === 'holding-board';
  const showWaterLine = mood === 'swimming';

  const variant = Math.abs(styleVariant) % 4;
  const wingAnimClass = isExcited
    ? 'animate-wing-excited'
    : fast
    ? 'animate-wing-excited'
    : 'animate-wing';

  return (
    <svg
      viewBox="0 0 120 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Soft 3D fluffy yellow body gradient */}
        <radialGradient id={`${uid}-body`} cx="44%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="40%" stopColor="#FDE047" />
          <stop offset="78%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#C27803" />
        </radialGradient>

        {/* Soft 3D head gradient with sunlit crown */}
        <radialGradient id={`${uid}-head`} cx="38%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="32%" stopColor="#FEF08A" />
          <stop offset="72%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>

        {/* Plump wing shading */}
        <radialGradient id={`${uid}-wing`} cx="42%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>

        {/* Smooth 3D orange beak */}
        <radialGradient id={`${uid}-beak`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="45%" stopColor="#FB923C" />
          <stop offset="85%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#9A3412" />
        </radialGradient>

        {/* Soft rosy cheek blush */}
        <radialGradient id={`${uid}-cheek`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.82" />
          <stop offset="65%" stopColor="#FDA4AF" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FDA4AF" stopOpacity="0" />
        </radialGradient>

        {/* Ambient occlusion under head */}
        <radialGradient id={`${uid}-ao`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#92400E" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#92400E" stopOpacity="0" />
        </radialGradient>

        {/* Glossy water shadow reflection */}
        <radialGradient id={`${uid}-water-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0369A1" stopOpacity="0.46" />
          <stop offset="70%" stopColor="#0284C7" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </radialGradient>

        {/* 3D Eye iris */}
        <radialGradient id={`${uid}-eye`} cx="38%" cy="34%" r="62%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="45%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>

        {/* Pink lotus clip */}
        <radialGradient id={`${uid}-pink`} cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FCE7F3" />
          <stop offset="50%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#BE185D" />
        </radialGradient>

        {/* Green leaf sprout */}
        <radialGradient id={`${uid}-leaf`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#BBF7D0" />
          <stop offset="55%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#15803D" />
        </radialGradient>

        {/* Soft rim glow filter */}
        <filter id={`${uid}-softshadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" floodColor="#78350F" floodOpacity="0.24" />
        </filter>
      </defs>

      {/* Water ambient contact shadow */}
      {showWaterLine && (
        <ellipse cx="58" cy="91" rx="37" ry="11" fill={`url(#${uid}-water-shadow)`} />
      )}

      {/* Cute 3D webbed orange feet when on land */}
      {showFeet && (
        <g>
          <path
            d="M42 92 C35 92 31 98 34 103 C38 104.5 46 103 49.5 100 C51.5 97.5 48 92 42 92 Z"
            fill={`url(#${uid}-beak)`}
          />
          <path
            d="M74 92 C68 92 64.5 97.5 66.5 100 C70 103 78 104.5 82 103 C85 98 81 92 74 92 Z"
            fill={`url(#${uid}-beak)`}
          />
        </g>
      )}

      {/* Tail feathers */}
      <path
        d="M27 65 C13 59 10 47 17 44 C22 49 27 52 34 52 Z"
        fill={`url(#${uid}-wing)`}
      />
      <path
        d="M30 71 C17 69 12 60 18 55 C23 58 28 60 35 60 Z"
        fill={`url(#${uid}-body)`}
      />

      {/* Volumetric plump body */}
      <ellipse cx="58" cy="70" rx="34" ry="25" fill={`url(#${uid}-body)`} />
      {/* Soft warm chest glow */}
      <ellipse cx="66" cy="74" rx="19" ry="14" fill="#FEF9C3" opacity="0.58" />
      {/* Head ambient occlusion cast onto body */}
      <ellipse cx="67" cy="59" rx="18" ry="8" fill={`url(#${uid}-ao)`} />

      {/* Volumetric round 3D head */}
      <circle cx="71" cy="42" r="24.5" fill={`url(#${uid}-head)`} />
      {/* Warm sunlight rim highlight on crown */}
      <ellipse
        cx="63"
        cy="27"
        rx="11"
        ry="5.5"
        fill="#FFFFFF"
        opacity="0.55"
        transform="rotate(-22 63 27)"
      />

      {/* Cute 3D accessories per styleVariant */}
      {variant === 0 && (
        <g>
          <path
            d="M65 20 C62 8 72 5 73 17"
            fill={`url(#${uid}-head)`}
          />
          <path
            d="M72 19 C73 8 83 10 79 21"
            fill={`url(#${uid}-wing)`}
          />
        </g>
      )}
      {variant === 1 && (
        <g transform="translate(55, 20) rotate(-14)">
          <ellipse cx="0" cy="-4" rx="5" ry="7" fill={`url(#${uid}-pink)`} />
          <ellipse cx="-5.5" cy="0.5" rx="6" ry="4.2" fill={`url(#${uid}-pink)`} />
          <ellipse cx="5.5" cy="0.5" rx="6" ry="4.2" fill={`url(#${uid}-pink)`} />
          <circle cx="0" cy="0" r="3" fill="#FDE047" />
        </g>
      )}
      {variant === 2 && (
        <g transform="translate(62, 19) rotate(-12)">
          <path d="M0 0 C-8 -8 -14 1 -10.5 6 C-7 10 -2 4 0 0 Z" fill={`url(#${uid}-pink)`} />
          <path d="M0 0 C8 -8 14 1 10.5 6 C7 10 2 4 0 0 Z" fill={`url(#${uid}-pink)`} />
          <circle cx="0" cy="1" r="3" fill="#FFE4E6" />
        </g>
      )}
      {variant === 3 && (
        <g transform="translate(67, 17)">
          <path d="M0 5 Q0 -6 8 -11" stroke="#15803D" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M2 -2 C10 -12 19 -8 15 -0.5 C10 4.5 4 2.5 2 -2 Z" fill={`url(#${uid}-leaf)`} />
          <path d="M0 -1 C-8 -9 -14 -4 -9 2.5 C-6 5.5 -2 2 0 -1 Z" fill={`url(#${uid}-leaf)`} />
        </g>
      )}

      {/* Glossy 3D eyes */}
      {isExcited ? (
        <g>
          <circle cx="80" cy="39" r="6.2" fill={`url(#${uid}-eye)`} />
          <circle cx="82" cy="36.5" r="2.4" fill="#FFFFFF" />
          <circle cx="78.2" cy="41.8" r="1.15" fill="#FFFFFF" opacity="0.9" />
          <path d="M74 29 Q80 25 86 29.5" stroke="#B45309" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      ) : isComfort ? (
        <g>
          <path
            d="M74 40 Q80 34 86 40"
            stroke="#1E293B"
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M73 30 Q79 27 85 31" stroke="#B45309" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      ) : (
        <g>
          <ellipse cx="80" cy="39" rx="5.8" ry="6.2" fill={`url(#${uid}-eye)`} />
          <circle cx="82" cy="36.6" r="2.3" fill="#FFFFFF" />
          <circle cx="78.4" cy="41.6" r="1.1" fill="#FFFFFF" opacity="0.9" />
          {/* Warm amber lower eye glint */}
          <path d="M77 43.2 Q80 44.6 83 43.2" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
        </g>
      )}

      {/* Soft rosy blurred cheek */}
      <ellipse cx="73" cy="48.5" rx="8.5" ry="5.5" fill={`url(#${uid}-cheek)`} />

      {/* Plump 3D orange beak with specular gloss */}
      {isExcited ? (
        <g>
          <path
            d="M90 38.5 C103 35.5 113 38.5 112.5 43 C112 46.5 102 48.5 90 46.2 Z"
            fill={`url(#${uid}-beak)`}
          />
          <path
            d="M90 46.2 C100 47.5 107.5 51.5 105 55.5 C102 58.5 93 55.5 88.5 50 Z"
            fill="#C2410C"
          />
          <ellipse cx="96" cy="49.2" rx="4.6" ry="2.6" fill="#FB7185" />
          <path d="M96 39.2 Q102 38.4 107 40" stroke="#FFF7ED" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        </g>
      ) : (
        <g>
          <path
            d="M90 41 C103 38.5 113 42.5 111.5 48 C110 53.5 98 55.5 88.5 50 Z"
            fill={`url(#${uid}-beak)`}
          />
          <path d="M95 42.2 Q102 41.2 108 43.2" stroke="#FFF7ED" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <path
            d="M91.5 47.5 C99 48.6 105 48.4 108.5 47.2"
            stroke="#9A3412"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle cx="96.5" cy="43.8" r="0.9" fill="#9A3412" opacity="0.7" />
        </g>
      )}

      {/* Volumetric 3D flapping wing */}
      <g className={wingAnimClass} filter={`url(#${uid}-softshadow)`}>
        <path
          d="M57 62 C41 60 32 69 36 78 C41 87 58 85 66 73 C68 68 63 63 57 62 Z"
          fill={`url(#${uid}-wing)`}
        />
        <path
          d="M42 69 C48 64 56 64 61 67"
          stroke="#FEF9C3"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      {/* Cute little 3D glossy number medallion when swimming */}
      {label !== undefined && (
        <g filter={`url(#${uid}-softshadow)`}>
          <circle cx="53" cy="75" r="10.5" fill="#FFFFFF" fillOpacity="0.95" />
          <circle cx="53" cy="75" r="8.8" fill="none" stroke="#F59E0B" strokeWidth="1.6" />
          <text
            x="53"
            y="79.5"
            textAnchor="middle"
            fill="#92400E"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="Baloo 2, sans-serif"
          >
            {label}
          </text>
        </g>
      )}

      {/* Glossy sparkling water foam collar when swimming */}
      {showWaterLine && (
        <g>
          <path
            d="M20 88 Q38 94 58 88 Q78 82 96 89"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M28 94 Q58 100 88 94"
            stroke="#E0F2FE"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      )}
    </svg>
  );
};
