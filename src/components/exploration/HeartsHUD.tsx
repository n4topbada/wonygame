import { useGameStore } from "@/core/store/useGameStore";

/**
 * 좌하단 HP 하트 표시기 (HP 최대 3, 0 도 게임오버 아님 / 분기 트리거용).
 * explorer.png 좌하단의 ❤️❤️🩶 매칭.
 */
export default function HeartsHUD() {
  const hp = useGameStore((s) => s.player.hp);
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-label={i < hp ? "체력" : "빈 체력"}
          className={`text-2xl leading-none ${
            i < hp ? "text-rose-500" : "text-slate-300"
          }`}
        >
          {i < hp ? "❤" : "♡"}
        </span>
      ))}
    </div>
  );
}
