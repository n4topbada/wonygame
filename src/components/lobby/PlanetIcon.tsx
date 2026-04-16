import { PlanetData } from "@/core/types/schema";
import { cn } from "@/lib/utils";

interface Props {
  planet: PlanetData;
  size?: number;
  className?: string;
  /** 회색 / 자물쇠 처리 */
  locked?: boolean;
}

/**
 * 행성 일러스트.
 * - planet.imageUrl 이 있으면 <img> 사용 (Gemini 생성물 / 업로드).
 * - 없으면 inline-SVG (3D 그라디언트 + 토성 고리) fallback.
 */
export default function PlanetIcon({
  planet,
  size = 56,
  className,
  locked,
}: Props) {
  if (planet.imageUrl) {
    return (
      <div
        className={cn(
          "relative rounded-full overflow-hidden shrink-0",
          locked && "grayscale opacity-60",
          className,
        )}
        style={{ width: size, height: size }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={planet.imageUrl}
          alt={planet.name}
          className="size-full object-cover"
          draggable={false}
        />
      </div>
    );
  }

  // ── SVG fallback ──
  const [c1, c2] = planet.palette;
  const gradId = `pg-${planet.id}`;
  const ringGradId = `pgr-${planet.id}`;
  const shadowId = `psh-${planet.id}`;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={cn(locked && "grayscale opacity-60", className)}
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="40%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </radialGradient>
        <linearGradient id={ringGradId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.6" />
        </linearGradient>
        <radialGradient id={shadowId} cx="50%" cy="50%" r="50%">
          <stop offset="60%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.25)" />
        </radialGradient>
      </defs>

      {planet.ringed && (
        <ellipse
          cx="50"
          cy="55"
          rx="46"
          ry="12"
          fill="none"
          stroke={`url(#${ringGradId})`}
          strokeWidth="6"
          transform="rotate(-18 50 55)"
        />
      )}

      <circle cx="50" cy="50" r="32" fill={`url(#${gradId})`} />
      <circle cx="50" cy="50" r="32" fill={`url(#${shadowId})`} />

      {planet.ringed && (
        <path
          d="M 8 60 Q 50 80 92 50"
          fill="none"
          stroke={`url(#${ringGradId})`}
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.85"
          transform="rotate(-18 50 55)"
        />
      )}
    </svg>
  );
}
