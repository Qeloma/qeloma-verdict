import React from 'react';

export interface QelomaLogoProps {
  appName?: 'Master' | 'Lens' | 'Verdict' | 'Flow' | 'Vault' | 'Craft';
  variant?: 'full' | 'compact' | 'icon-only' | 'badge' | 'landing';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showTagline?: boolean;
}

export const QelomaLogo: React.FC<QelomaLogoProps> = ({
  appName = 'Verdict',
  variant = 'full',
  size = 'md',
  className = '',
  showTagline = false,
}) => {
  const uid = React.useId().replace(/:/g, '');

  // Brand color mappings for Qeloma Ecosystem suite
  const appColors: Record<string, { primary: string; accent: string; darkAccent: string }> = {
    Master: { primary: '#1a1a1a', accent: '#C0532E', darkAccent: '#e06d48' },
    Verdict: { primary: '#1a1a1a', accent: '#2E7D5B', darkAccent: '#3eb382' },
    Lens: { primary: '#1a1a1a', accent: '#C0532E', darkAccent: '#e06d48' },
    Flow: { primary: '#1a1a1a', accent: '#2563EB', darkAccent: '#60a5fa' },
    Vault: { primary: '#1a1a1a', accent: '#B08900', darkAccent: '#e5b324' },
    Craft: { primary: '#1a1a1a', accent: '#7C3AED', darkAccent: '#a78bfa' },
  };

  const theme = appColors[appName] || appColors.Master;

  // Size dimensions for SVG and text
  const sizeMap = {
    sm: { box: 'w-6 h-6', svg: 28, text: 'text-lg', sub: 'text-[9px]' },
    md: { box: 'w-9 h-9', svg: 38, text: 'text-2xl', sub: 'text-[10px]' },
    lg: { box: 'w-12 h-12', svg: 52, text: 'text-4xl', sub: 'text-xs' },
    xl: { box: 'w-16 h-16', svg: 68, text: 'text-5xl', sub: 'text-sm' },
  }[size];

  const gTileId = `g-tile-${uid}`;
  const gCoreId = `g-core-${uid}`;
  const gSheenId = `g-sheen-${uid}`;
  const gRingId = `g-ring-${uid}`;
  const fSoftId = `f-soft-${uid}`;
  const fGlowId = `f-glow-${uid}`;
  const clipTileId = `clip-tile-${uid}`;

  // 3D Animated Qeloma Monogram SVG Mark
  const SvgIcon = (
    <svg
      width={sizeMap.svg}
      height={sizeMap.svg}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Qeloma logo"
      className="shrink-0 transition-transform hover:scale-105 drop-shadow-md"
      id={`qeloma-logo-svg-${uid}`}
    >
      <defs>
        <linearGradient id={gTileId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B5268" />
          <stop offset="1" stopColor="#1B2733" />
        </linearGradient>
        <linearGradient id={gCoreId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={theme.darkAccent || "#E0743F"} />
          <stop offset="1" stopColor={theme.accent || "#8E3A1E"} />
        </linearGradient>
        <radialGradient id={gSheenId} cx="0.32" cy="0.28" r="0.75">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gRingId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.45" />
        </linearGradient>
        <filter id={fSoftId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
        <filter id={fGlowId} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id={clipTileId}>
          <rect x="6" y="6" width="88" height="88" rx="20" />
        </clipPath>
      </defs>

      {/* 3D tile: base, face gradient, top sheen, bottom shade */}
      <rect x="6" y="9" width="88" height="88" rx="20" fill="#0C141C" />
      <rect x="6" y="6" width="88" height="88" rx="20" fill={`url(#${gTileId})`} />
      <g clipPath={`url(#${clipTileId})`}>
        <rect x="6" y="6" width="88" height="88" fill={`url(#${gSheenId})`} />
        <rect x="6" y="70" width="88" height="28" fill="#000000" opacity="0.18" />
        {/* scan sweep */}
        <rect x="-30" y="6" width="26" height="88" fill={theme.darkAccent || "#E0743F"} opacity="0.0">
          <animate
            attributeName="x"
            values="-30;100"
            dur="3.6s"
            begin="0.4s"
            repeatCount="indefinite"
            keyTimes="0;1"
            calcMode="spline"
            keySplines="0.4 0 0.2 1"
          />
          <animate attributeName="opacity" values="0;0.18;0" dur="3.6s" begin="0.4s" repeatCount="indefinite" />
        </rect>
      </g>

      {/* orbiting focus ring group */}
      <g transform="translate(50 50)">
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0"
            to="360"
            dur="14s"
            repeatCount="indefinite"
          />
          <circle r="26" fill="none" stroke={`url(#${gRingId})`} strokeWidth="2.4" strokeOpacity="0.30" strokeDasharray="120 40" />
          <circle cx="0" cy="-26" r="2.6" fill="#fff" opacity="0.9" />
        </g>
        {/* static inner lens ring */}
        <circle r="20" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeOpacity="0.92" filter={`url(#${fSoftId})`} />
        <circle r="20" fill="#16222E" fillOpacity="0.35" />
        {/* pulsing core */}
        <g filter={`url(#${fGlowId})`}>
          <circle r="8.5" fill={`url(#${gCoreId})`}>
            <animate
              attributeName="r"
              values="7.6;9.4;7.6"
              dur="2.4s"
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;0.5;1"
              keySplines="0.4 0 0.2 1;0.4 0 0.2 1"
            />
          </circle>
          <circle r="8.5" fill="none" stroke={theme.darkAccent || "#E0743F"} strokeWidth="1.4" opacity="0">
            <animate attributeName="r" values="8.5;15" dur="2.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.5;0" dur="2.4s" repeatCount="indefinite" />
          </circle>
          <circle cx="-2.2" cy="-2.2" r="3" fill="#fff" opacity="0.55" />
        </g>
        {/* lens handle */}
        <path d="M14.5 14.5 L30 30" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.92" />
        <path d="M14.5 14.5 L30 30" stroke={theme.accent || "#C0532E"} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.85" />
      </g>

      {/* signature corner pixel */}
      <rect x="14" y="14" width="7" height="7" rx="1.5" fill={theme.accent || "#C0532E"}>
        <animate attributeName="opacity" values="1;0.35;1" dur="2.4s" repeatCount="indefinite" />
      </rect>
    </svg>
  );

  if (variant === 'icon-only') {
    return <div className={`inline-flex items-center ${className}`}>{SvgIcon}</div>;
  }

  if (variant === 'badge') {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 bg-[#1a1a1a] dark:bg-[#161a22] text-white dark:text-[#f0f3f6] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs font-bold uppercase tracking-wider transition-colors ${className}`}>
        {SvgIcon}
        <span>Qeloma {appName !== 'Master' ? appName : ''}</span>
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col justify-center ${className}`}>
      <div className="flex items-center gap-3">
        {SvgIcon}

        <div className="flex flex-col">
          <div className="flex items-center gap-2 leading-none">
            <span className={`font-serif-title font-bold tracking-tight text-[#1a1a1a] dark:text-[#f0f3f6] transition-colors ${sizeMap.text}`}>
              Qeloma
            </span>
            {appName !== 'Master' && (
              <span className={`font-serif-title font-semibold text-[#1a1a1a]/80 dark:text-[#f0f3f6]/80 transition-colors ${sizeMap.text}`}>
                {appName}
              </span>
            )}
          </div>

          {(showTagline || variant === 'landing') && (
            <span className={`font-mono text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 uppercase tracking-widest mt-1 transition-colors ${sizeMap.sub}`}>
              tools for how modern teams build.
            </span>
          )}
        </div>
      </div>
    </div>
  );
};


