import { type CSSProperties } from 'react';

interface MaterialIconProps {
  /** Material Symbols icon name, e.g. "dashboard", "settings" */
  name: string;
  /** Render the filled variant (FILL 1) */
  filled?: boolean;
  /** Additional Tailwind classes */
  className?: string;
  /** Optical size in px (20 | 24 | 40 | 48). Defaults to 24. */
  size?: 20 | 24 | 40 | 48;
}

export default function MaterialIcon({
  name,
  filled = false,
  className = '',
  size = 24,
}: MaterialIconProps) {
  const style: CSSProperties = {
    fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'opsz' ${size}`,
    fontSize: `${size}px`,
  };

  return (
    <span
      className={`material-symbols-outlined leading-none ${className}`}
      style={style}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
