import type { Avatar as AvatarId } from "../../lib/points";

/** Fixed avatar set: calm geometric marks in one accent. No uploads, no free text. */
export function AvatarMark({ id, size = 40, label }: { id: AvatarId; size?: number; label?: string }) {
  const shape = {
    circle: <circle cx="20" cy="20" r="8" />,
    ring: <circle cx="20" cy="20" r="8" fill="none" stroke="currentColor" strokeWidth="3.5" />,
    triangle: <path d="M20 11 30 28H10Z" />,
    diamond: <path d="M20 10 30 20 20 30 10 20Z" />,
    square: <rect x="12" y="12" width="16" height="16" rx="3" />,
    hexagon: <path d="M20 10.5 28.5 15.25v9.5L20 29.5l-8.5-4.75v-9.5Z" />,
    star: <path d="m20 10.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L20 25.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9Z" />,
    drop: <path d="M20 10c5 6 8 9.5 8 13a8 8 0 0 1-16 0c0-3.500 3-7 8-13Z" />,
  }[id];
  return (
    <svg className="lg-avatar" width={size} height={size} viewBox="0 0 40 40" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <circle cx="20" cy="20" r="20" className="lg-avatar-bg" />
      <g className="lg-avatar-shape" fill="currentColor">{shape}</g>
    </svg>
  );
}
