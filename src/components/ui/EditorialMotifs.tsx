import React from 'react';
import { Compass } from 'lucide-react';

/**
 * Tactile double-sheet paper wrapper evoking physical editorial stationery
 * over a subtle backing sheet. Collapses cleanly in print mode.
 */
interface LayeredPaperFrameProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}

export const LayeredPaperFrame: React.FC<LayeredPaperFrameProps> = ({
  children,
  className = '',
  innerClassName = '',
}) => (
  <div className={`relative ${className}`}>
    <div
      aria-hidden="true"
      className="hidden sm:block absolute inset-x-2.5 -bottom-1.5 top-2 rounded-2xl bg-[#FAF8F4] border border-[#DDD8CC] pointer-events-none print:hidden"
    />
    <div
      className={`relative ar-paper overflow-hidden print:border-0 print:shadow-none print:rounded-none ${innerClassName}`}
    >
      {children}
    </div>
  </div>
);

/**
 * Editorial pull-note for Roger's insights & recommendations, framed by hairline
 * rules or subtle sage wash rather than thick accent bars.
 */
interface RogerEditorialNoteProps {
  label?: string;
  children: React.ReactNode;
  tone?: 'sage' | 'forest' | 'ivory';
  className?: string;
}

export const RogerEditorialNote: React.FC<RogerEditorialNoteProps> = ({
  label = "Roger's insight",
  children,
  tone = 'sage',
  className = '',
}) => {
  if (tone === 'forest') {
    return (
      <div
        className={`border-t border-b border-[#C4A97C]/35 py-3.5 space-y-1.5 ${className}`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[#C4A97C] tracking-wide">
          <Compass className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </div>
        <p className="text-sm text-[#F4F2ED] leading-relaxed">{children}</p>
      </div>
    );
  }

  const surfaceClass =
    tone === 'ivory'
      ? 'bg-[#FAF8F4] border-[#DDD8CC]'
      : 'bg-[#EAF1F8]/75 border-[#C5D7EA]';

  return (
    <div
      className={`rounded-xl border px-4 py-3.5 sm:px-5 sm:py-4 space-y-1.5 ${surfaceClass} ${className}`}
    >
      <div className="flex items-center gap-2 text-xs font-bold text-[#1D4672]">
        <Compass className="w-4 h-4 text-[#255A92] shrink-0" />
        <span>{label}</span>
      </div>
      <p className="text-sm text-[#1A2736] leading-relaxed">{children}</p>
    </div>
  );
};

/**
 * Calibrated SVG bearing dial with tabular numeral readout for high-salience
 * career match and readiness indicators.
 */
interface BearingScoreMeterProps {
  score: number;
  label?: string;
  size?: 'sm' | 'md';
  tone?: 'evergreen' | 'forest' | 'champagne' | 'caution';
  darkSurface?: boolean;
}

export const BearingScoreMeter: React.FC<BearingScoreMeterProps> = ({
  score,
  label,
  size = 'sm',
  tone = 'evergreen',
  darkSurface = false,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = size === 'md' ? 22 : 16;
  const strokeWidth = size === 'md' ? 3.5 : 3;
  const viewBoxSize = size === 'md' ? 54 : 40;
  const center = viewBoxSize / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    tone === 'caution'
      ? '#A66B20'
      : tone === 'champagne'
      ? '#C4A97C'
      : tone === 'forest'
      ? '#1A2736'
      : darkSurface
      ? '#C4A97C'
      : '#255A92';

  const trackColor = darkSurface ? 'rgba(255,255,255,0.16)' : '#ECE9E1';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <div className="relative flex items-center justify-center">
        <svg
          width={viewBoxSize}
          height={viewBoxSize}
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span
          className={`absolute font-mono tabular-nums font-extrabold leading-none ${
            size === 'md' ? 'text-xs' : 'text-[10px]'
          } ${darkSurface ? 'text-white' : 'text-[#1A2736]'}`}
        >
          {clamped}%
        </span>
      </div>
      {label && (
        <span
          className={`text-xs font-medium ${
            darkSurface ? 'text-[#DCE7F3]' : 'text-[#52606D]'
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );
};

/**
 * Refined cartographic compass rose illustration designed for warm ivory and white surfaces.
 * Uses fine cartographic degree rings, muted sage quadrant washes, evergreen needle geometry,
 * and minimal warm gold coordinate waypoints.
 */
export const EditorialCompassRoseIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-36 h-36' }) => (
  <svg
    viewBox="0 0 180 180"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Subtle muted blue cartographic field inside inner meridian */}
    <circle cx="90" cy="90" r="64" fill="#EAF1F8" fillOpacity="0.52" />
    <circle cx="90" cy="90" r="42" fill="#FFFFFF" fillOpacity="0.72" />

    {/* Outer cartographic degree rings */}
    <circle cx="90" cy="90" r="82" stroke="#D2CDC0" strokeWidth="0.9" />
    <circle
      cx="90"
      cy="90"
      r="74"
      stroke="#255A92"
      strokeOpacity="0.35"
      strokeWidth="0.9"
      strokeDasharray="2.5 4.5"
    />
    <circle cx="90" cy="90" r="64" stroke="#C5D7EA" strokeWidth="1" />
    <circle
      cx="90"
      cy="90"
      r="42"
      stroke="#D2CDC0"
      strokeWidth="0.9"
      strokeDasharray="3 3"
    />
    <circle cx="90" cy="90" r="22" stroke="#C4A97C" strokeOpacity="0.65" strokeWidth="0.9" />

    {/* Fine cardinal and ordinal cartographic axes */}
    <line x1="90" y1="6" x2="90" y2="174" stroke="#D2CDC0" strokeWidth="0.85" />
    <line x1="6" y1="90" x2="174" y2="90" stroke="#D2CDC0" strokeWidth="0.85" />
    <line
      x1="32"
      y1="32"
      x2="148"
      y2="148"
      stroke="#E5E2D9"
      strokeWidth="0.8"
      strokeDasharray="2 3"
    />
    <line
      x1="148"
      y1="32"
      x2="32"
      y2="148"
      stroke="#E5E2D9"
      strokeWidth="0.8"
      strokeDasharray="2 3"
    />

    {/* Precision perimeter degree tick marks */}
    <path
      d="M90 8V16M90 164V172M8 90H16M164 90H172"
      stroke="#255A92"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <path
      d="M126 17L122 23M54 157L58 151M163 126L157 122M17 54L23 58M157 54L163 58M23 122L17 126M122 157L126 163M58 23L54 17"
      stroke="#C4A97C"
      strokeWidth="1.1"
      strokeLinecap="round"
    />

    {/* Ordinal compass barbs */}
    <polygon points="90,54 96,90 90,85 84,90" fill="#1A2736" fillOpacity="0.12" />
    <polygon points="126,90 90,96 95,90 90,84" fill="#255A92" fillOpacity="0.18" />

    {/* Primary angled compass needle (bearing NNE toward possibility) */}
    <g transform="rotate(24 90 90)">
      <polygon points="90,32 97,90 90,82 83,90" fill="#1A2736" />
      <polygon points="90,32 97,90 90,82" fill="#255A92" />
      <polygon points="90,148 97,90 90,98 83,90" fill="#FAF8F4" stroke="#D2CDC0" strokeWidth="1" />
    </g>

    {/* Warm gold coordinate waypoints along outer bearing rings */}
    <circle cx="116" cy="31" r="2.75" fill="#C4A97C" />
    <circle cx="151" cy="70" r="2.25" fill="#255A92" fillOpacity="0.75" />
    <circle cx="46" cy="136" r="2.25" fill="#C4A97C" fillOpacity="0.8" />

    {/* Center brass/ivory pivot */}
    <circle cx="90" cy="90" r="5.5" fill="#FFFFFF" stroke="#1A2736" strokeWidth="1.4" />
    <circle cx="90" cy="90" r="2.2" fill="#C4A97C" />
  </svg>
);

/**
 * Lightweight cartographic compass & directional bearing motif
 * (supports both light ivory/white overview cards and dark panels)
 */
export const CompassBearingIllustration: React.FC<{
  className?: string;
  darkSurface?: boolean;
}> = ({ className = 'w-24 h-24', darkSurface = true }) => {
  const ringStroke = darkSurface ? 'rgba(220, 231, 243, 0.24)' : '#D2CDC0';
  const innerSageRing = darkSurface ? 'rgba(220, 231, 243, 0.18)' : '#C5D7EA';
  const axisStroke = darkSurface ? 'rgba(196, 169, 124, 0.45)' : '#C4A97C';
  const primaryFill = darkSurface ? '#C4A97C' : '#255A92';
  const needleDarkFill = darkSurface ? '#EAF1F8' : '#1A2736';
  const secondaryFill = darkSurface ? 'rgba(255,255,255,0.28)' : '#FAF8F4';

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {!darkSurface && <circle cx="60" cy="60" r="38" fill="#EAF1F8" fillOpacity="0.48" />}
      <circle cx="60" cy="60" r="52" stroke={ringStroke} strokeWidth="1" strokeDasharray="2.5 4" />
      <circle cx="60" cy="60" r="38" stroke={innerSageRing} strokeWidth="1.15" />
      <circle cx="60" cy="60" r="20" stroke={axisStroke} strokeOpacity="0.55" strokeWidth="0.9" />
      <path
        d="M60 10V20M60 100V110M10 60H20M100 60H110"
        stroke={axisStroke}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M25 25L32 32M88 88L95 95M95 25L88 32M32 88L25 95"
        stroke={ringStroke}
        strokeWidth="1"
        strokeLinecap="round"
      />
      <g transform="rotate(20 60 60)">
        <polygon points="60,24 66,60 60,55 54,60" fill={needleDarkFill} />
        <polygon points="60,24 66,60 60,55" fill={primaryFill} />
        <polygon
          points="60,96 66,60 60,65 54,60"
          fill={secondaryFill}
          stroke={ringStroke}
          strokeWidth="0.8"
        />
      </g>
      <circle cx="94" cy="28" r="2" fill="#C4A97C" />
      <circle
        cx="60"
        cy="60"
        r="4"
        fill={darkSurface ? '#1A2736' : '#FFFFFF'}
        stroke={primaryFill}
        strokeWidth="1.4"
      />
    </svg>
  );
};

/**
 * Fine cartographic upload emblem pairing document sheet lines with a subtle compass bearing arc
 */
export const CartographicUploadEmblem: React.FC<{
  className?: string;
}> = ({ className = 'w-14 h-14' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="32" cy="32" r="28" stroke="#D2CDC0" strokeWidth="1" strokeDasharray="2.5 3.5" />
    <circle cx="32" cy="32" r="21" fill="#EAF1F8" fillOpacity="0.65" stroke="#C5D7EA" strokeWidth="1" />
    <rect x="21" y="17" width="22" height="29" rx="3" fill="#FFFFFF" stroke="#1A2736" strokeWidth="1.25" />
    <line x1="26" y1="24" x2="36" y2="24" stroke="#255A92" strokeWidth="1.6" strokeLinecap="round" />
    <line x1="26" y1="29.5" x2="38" y2="29.5" stroke="#D2CDC0" strokeWidth="1.4" strokeLinecap="round" />
    <line x1="26" y1="34.5" x2="34" y2="34.5" stroke="#D2CDC0" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="44" cy="19" r="3" fill="#C4A97C" />
  </svg>
);

/**
 * Diverging trajectory arcs artwork (for Career Paths Panorama)
 */
export const TrajectoryPanoramaIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-full max-w-[260px] h-auto' }) => (
  <svg
    viewBox="0 0 260 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Track 1: Direct Alignment */}
    <path
      d="M28 55 C85 55, 130 24, 224 24"
      stroke="#255A92"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Track 2: Transferable Adjacent */}
    <path
      d="M28 55 C95 55, 145 55, 224 55"
      stroke="#1A2736"
      strokeWidth="1.6"
      strokeDasharray="4 4"
      strokeLinecap="round"
    />
    {/* Track 3: Career Pivot Horizon */}
    <path
      d="M28 55 C85 55, 130 86, 224 86"
      stroke="#C4A97C"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Origin Node */}
    <circle cx="28" cy="55" r="10" fill="#EAF1F8" stroke="#255A92" strokeWidth="1.5" />
    <circle cx="28" cy="55" r="4" fill="#1A2736" />
    {/* Destination Waypoints */}
    <circle cx="224" cy="24" r="5" fill="#255A92" />
    <circle cx="224" cy="55" r="4.5" fill="#1A2736" />
    <circle cx="224" cy="86" r="5" fill="#C4A97C" />
    <circle cx="132" cy="36" r="2.5" fill="#255A92" />
    <circle cx="132" cy="74" r="2.5" fill="#C4A97C" />
  </svg>
);

/**
 * Refined cartographic atlas illustration for Career Paths:
 * fine topographic contour lines, subtle origin compass meridian,
 * branching career trajectories, directional markers, and gold/evergreen waypoints.
 */
export const CartographicAtlasIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-full max-w-[330px] h-auto' }) => (
  <svg
    viewBox="0 0 340 168"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Fine topographic contour relief curves */}
    <path
      d="M14 42 C68 18, 128 24, 184 16 C238 9, 286 24, 326 14"
      stroke="#D2CDC0"
      strokeOpacity="0.65"
      strokeWidth="0.9"
    />
    <path
      d="M12 64 C72 44, 136 52, 198 40 C248 31, 294 46, 330 38"
      stroke="#E5E2D9"
      strokeWidth="0.9"
    />
    <path
      d="M16 118 C74 134, 146 112, 212 126 C260 136, 298 122, 328 112"
      stroke="#D2CDC0"
      strokeOpacity="0.55"
      strokeWidth="0.9"
    />
    <path
      d="M22 144 C86 156, 156 140, 224 150 C270 156, 304 146, 330 138"
      stroke="#E5E2D9"
      strokeWidth="0.85"
    />

    {/* Subtle cartographic survey grid ticks */}
    <path
      d="M238 12V18M268 12V16M298 12V18M34 152V158M64 154V158M94 152V158"
      stroke="#D2CDC0"
      strokeWidth="0.9"
      strokeLinecap="round"
    />

    {/* Origin Compass Meridian */}
    <circle cx="62" cy="86" r="42" stroke="#D2CDC0" strokeWidth="0.9" strokeDasharray="2.5 4" />
    <circle
      cx="62"
      cy="86"
      r="29"
      fill="#EAF1F8"
      fillOpacity="0.58"
      stroke="#C5D7EA"
      strokeWidth="1"
    />
    <circle cx="62" cy="86" r="15" fill="#FFFFFF" fillOpacity="0.82" stroke="#D2CDC0" strokeWidth="0.9" />
    <line x1="62" y1="38" x2="62" y2="134" stroke="#D2CDC0" strokeWidth="0.8" />
    <line x1="14" y1="86" x2="110" y2="86" stroke="#D2CDC0" strokeWidth="0.8" />
    <path
      d="M62 44V50M62 122V128M20 86H26M98 86H104"
      stroke="#255A92"
      strokeOpacity="0.7"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    <path
      d="M84 56L80 61M40 116L44 111M84 116L80 111M40 56L44 61"
      stroke="#C4A97C"
      strokeWidth="1"
      strokeLinecap="round"
    />
    {/* Subtle angled north-east needle inside origin */}
    <g transform="rotate(32 62 86)">
      <polygon points="62,67 65.5,86 62,83 58.5,86" fill="#1A2736" />
      <polygon points="62,67 65.5,86 62,83" fill="#255A92" />
      <polygon points="62,105 65.5,86 62,89 58.5,86" fill="#FAF8F4" stroke="#D2CDC0" strokeWidth="0.7" />
    </g>

    {/* Branching Route 1: Direct Career Alignment (Solid Blue + Directional Marker) */}
    <path
      d="M62 86 C116 82, 150 38, 272 34"
      stroke="#255A92"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M265 29.5L274 34L265.5 39"
      stroke="#255A92"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="164" cy="52" r="2.75" fill="#FFFFFF" stroke="#255A92" strokeWidth="1.3" />
    <circle cx="288" cy="34" r="7.5" fill="#EAF1F8" stroke="#255A92" strokeWidth="1.2" />
    <circle cx="288" cy="34" r="3.25" fill="#255A92" />

    {/* Branching Route 2: Transferable Opportunity (Survey Dashed Ink + Directional Marker) */}
    <path
      d="M62 86 C128 90, 198 78, 286 84"
      stroke="#1A2736"
      strokeWidth="1.4"
      strokeDasharray="3.5 3.5"
      strokeLinecap="round"
    />
    <path
      d="M279 79.5L288 84.2L278.5 88.8"
      stroke="#1A2736"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="184" cy="83" r="2.6" fill="#FFFFFF" stroke="#1A2736" strokeWidth="1.2" />
    <circle cx="302" cy="85" r="7" fill="#FAF8F4" stroke="#1A2736" strokeWidth="1.2" />
    <circle cx="302" cy="85" r="2.8" fill="#1A2736" />

    {/* Branching Route 3: Career Transition Horizon (Warm Gold Arc + Directional Marker) */}
    <path
      d="M62 86 C118 96, 162 136, 260 134"
      stroke="#C4A97C"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <path
      d="M253 129.5L262 134L253.5 138.8"
      stroke="#A66B20"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="164" cy="121" r="2.75" fill="#FFFFFF" stroke="#C4A97C" strokeWidth="1.3" />
    <circle cx="276" cy="134" r="7.5" fill="#FBF5EB" stroke="#C4A97C" strokeWidth="1.25" />
    <circle cx="276" cy="134" r="3" fill="#A66B20" />

    {/* Origin Center Brass Pivot (above curve starts) */}
    <circle cx="62" cy="86" r="4.8" fill="#FFFFFF" stroke="#1A2736" strokeWidth="1.4" />
    <circle cx="62" cy="86" r="2" fill="#C4A97C" />
  </svg>
);

/**
 * Concentric growth rings illustration distinguishing core strengths vs outer growth horizon
 */
export const GrowthRingsIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-24 h-24' }) => (
  <svg
    viewBox="0 0 110 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="55" cy="55" r="46" stroke="#C4A97C" strokeWidth="1.2" strokeDasharray="3 4" />
    <circle cx="55" cy="55" r="33" stroke="#255A92" strokeWidth="1.5" />
    <circle cx="55" cy="55" r="19" fill="#FFFFFF" stroke="#1A2736" strokeWidth="1.5" />
    <circle cx="55" cy="55" r="6" fill="#255A92" />
    <circle cx="88" cy="22" r="3.5" fill="#A66B20" />
    <circle cx="84" cy="40" r="3" fill="#255A92" />
    <circle cx="24" cy="72" r="3" fill="#1A2736" />
  </svg>
);

/**
 * Precision document folio illustration (for Resume Studio workbench & empty document states)
 */
export const DraftingFolioIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-24 h-24' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="28" y="18" width="68" height="84" rx="6" fill="#FAF8F4" stroke="#D2CDC0" strokeWidth="1.2" />
    <rect x="20" y="12" width="68" height="84" rx="6" fill="#FFFFFF" stroke="#1A2736" strokeWidth="1.4" />
    <line x1="32" y1="28" x2="62" y2="28" stroke="#1A2736" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="32" y1="36" x2="76" y2="36" stroke="#C4A97C" strokeWidth="1.4" strokeLinecap="round" />
    <line x1="32" y1="48" x2="76" y2="48" stroke="#E5E2D9" strokeWidth="2" strokeLinecap="round" />
    <line x1="32" y1="56" x2="68" y2="56" stroke="#E5E2D9" strokeWidth="2" strokeLinecap="round" />
    <line x1="32" y1="68" x2="74" y2="68" stroke="#E5E2D9" strokeWidth="2" strokeLinecap="round" />
    <line x1="32" y1="76" x2="58" y2="76" stroke="#255A92" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Horizon & opportunity sightline illustration (for Browse Jobs starter)
 */
export const OpportunityHorizonIllustration: React.FC<{
  className?: string;
}> = ({ className = 'w-28 h-20' }) => (
  <svg
    viewBox="0 0 140 90"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 68H128" stroke="#C4A97C" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M28 68A42 42 0 0 1 112 68" stroke="#255A92" strokeWidth="1.5" strokeDasharray="3 4" />
    <path d="M44 68A26 26 0 0 1 96 68" stroke="#1A2736" strokeWidth="1.5" />
    <circle cx="70" cy="68" r="5" fill="#255A92" />
    <circle cx="47" cy="40" r="3.5" fill="#C4A97C" />
    <circle cx="98" cy="45" r="3.5" fill="#255A92" />
    <circle cx="70" cy="26" r="3" fill="#1A2736" />
  </svg>
);
