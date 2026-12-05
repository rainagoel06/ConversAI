export default function MountainBanner({ className = "h-36 w-full" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-[#2D1827] ${className}`}>
      <svg
        viewBox="0 0 400 160"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B2232" />
            <stop offset="100%" stopColor="#5E3751" />
          </linearGradient>
          <linearGradient id="mount1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7E4A6C" />
            <stop offset="100%" stopColor="#4A2A3F" />
          </linearGradient>
          <linearGradient id="mount2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#58314B" />
            <stop offset="100%" stopColor="#351B2C" />
          </linearGradient>
          <linearGradient id="mount3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#402034" />
            <stop offset="100%" stopColor="#25121F" />
          </linearGradient>
        </defs>

        {/* Sky background */}
        <rect width="400" height="160" fill="url(#skyGrad)" />

        {/* Distant wavy mountain ridge */}
        <path
          d="M0 160 Q90 60 180 100 T360 50 Q390 70 400 85 L400 160 Z"
          fill="url(#mount1)"
          opacity="0.85"
        />

        {/* Middle wavy mountain ridge */}
        <path
          d="M0 160 Q70 90 150 115 T310 80 Q370 100 400 110 L400 160 Z"
          fill="url(#mount2)"
          opacity="0.95"
        />

        {/* Foreground wavy mountain ridge */}
        <path
          d="M0 160 Q110 110 210 135 T360 95 Q385 115 400 125 L400 160 Z"
          fill="url(#mount3)"
        />
      </svg>
    </div>
  );
}
