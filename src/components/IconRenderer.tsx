import { useState } from 'react';
import type { IconStyleMode, MotionType, UIIconDefinition } from '../types/icon';

interface IconRendererProps {
  icon: UIIconDefinition;
  size?: number;
  strokeWidth?: number;
  styleMode?: IconStyleMode;
  color?: string;
  showGrid?: boolean;
  triggerKey?: number;
  animateOnHover?: boolean;
  className?: string;
}

const MOTION_CLASS_MAP: Record<MotionType, string> = {
  pop: 'moment-active-pop',
  tick: 'moment-active-tick',
  bow: 'moment-active-bow',
  slide: 'moment-active-slide',
  roll: 'moment-active-roll',
  wave: 'moment-active-wave',
  draw: 'moment-active-draw',
};

export function IconRenderer({
  icon,
  size = 24,
  strokeWidth = 1.75,
  styleMode = 'duotone',
  color = 'currentColor',
  showGrid = false,
  triggerKey = 0,
  animateOnHover = false,
  className = '',
}: IconRendererProps) {
  const [hoverTick, setHoverTick] = useState(0);

  const isDuotone = styleMode === 'duotone' || styleMode === 'moment';
  const isSolid = styleMode === 'solid';
  const effectiveStroke = isSolid ? Math.min(2.4, strokeWidth + 0.45) : strokeWidth;

  const isAnimating = triggerKey > 0 || (animateOnHover && hoverTick > 0);
  const animClass = isAnimating ? MOTION_CLASS_MAP[icon.motionType] : '';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
      onMouseEnter={() => {
        if (animateOnHover || styleMode === 'moment') {
          setHoverTick((t) => t + 1);
        }
      }}
    >
      {showGrid && (
        <svg
          viewBox="0 0 24 24"
          className="absolute inset-0 w-full h-full pointer-events-none text-zinc-300 dark:text-zinc-700"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id={`grid-${icon.id}-${size}`}
              width="2"
              height="2"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 2 0 L 0 0 0 2"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.12"
              />
            </pattern>
          </defs>
          <rect width="24" height="24" fill={`url(#grid-${icon.id}-${size})`} />
          <rect
            x="2"
            y="2"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.2"
            strokeDasharray="0.8 0.8"
          />
          <line x1="12" y1="0" x2="12" y2="24" stroke="currentColor" strokeWidth="0.15" />
          <line x1="0" y1="12" x2="24" y2="12" stroke="currentColor" strokeWidth="0.15" />
        </svg>
      )}
      <svg
        key={`${triggerKey}-${hoverTick}`}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={effectiveStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`relative z-10 origin-center ${animClass}`}
        aria-label={icon.name}
      >
        {(isDuotone || isSolid) &&
          icon.duotoneFills.map((d, idx) => (
            <path
              key={`fill-${idx}`}
              d={d}
              fill={color}
              fillOpacity={isSolid ? 0.28 : 0.16}
              stroke="none"
            />
          ))}
        {icon.paths.map((d, idx) => (
          <path key={`stroke-${idx}`} d={d} />
        ))}
      </svg>
    </div>
  );
}
