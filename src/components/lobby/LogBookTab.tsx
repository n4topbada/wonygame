"use client";

import SceneHeader from "./SceneHeader";
import { useGameStore } from "@/core/store/useGameStore";
import { getCharacter } from "@/core/parser/simulationData";

/**
 * 항해일지 탭 (logbook.png 매칭).
 * - 다크 배경 + 좌측 세로 타임라인 (네모 패널들)
 * - 우측 하단에 "챕터 N. ???" 라벨
 *
 * Zustand 스토어의 `log` 배열을 시각적인 컷씬 컬렉션처럼 렌더링한다.
 */
export default function LogBookTab() {
  const log = useGameStore((s) => s.log);

  // 빈 상태도 디자인 일관성을 위해 placeholder 컷 4개 노출
  const cells =
    log.length > 0
      ? log
          .slice(-6)
          .map((entry, i) => ({
            key: entry.id + i,
            speakerId: entry.speakerId,
            label: entry.summary,
          }))
      : [
          { key: "p1", speakerId: "CH_DIRECTOR", label: "" },
          { key: "p2", speakerId: undefined, label: "" },
          { key: "p3", speakerId: "CH_FOLD", label: "" },
          { key: "p4", speakerId: "CH_HEYNE", label: "" },
          { key: "p5", speakerId: "CH_LUKE", label: "" },
        ];

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-slate-900">
      <SceneHeader title="항해일지" />

      <div className="flex-1 overflow-y-auto p-3 min-h-0">
        <div className="relative">
          {/* 타임라인 라인 */}
          <div className="absolute left-[68px] top-0 bottom-0 w-[3px] bg-slate-700 rounded-full" />

          <div className="space-y-3 ml-0">
            {cells.map((cell, i) => {
              const ch = getCharacter(cell.speakerId);
              const sideRight = i % 3 === 1; // 가끔 우측 가지로 분기
              return (
                <div key={cell.key} className="flex items-center gap-2">
                  {/* 컷씬 패널 */}
                  <div
                    className="relative size-[120px] rounded-lg ring-2 ring-slate-600 overflow-hidden shrink-0 grid place-items-center"
                    style={{
                      background: ch
                        ? `linear-gradient(160deg, ${ch.color}55, #1e293b)`
                        : "linear-gradient(160deg, #475569, #0f172a)",
                    }}
                  >
                    {/* 미니 캐릭터 placeholder */}
                    <div
                      className="size-12 rounded-full grid place-items-center text-xl font-bold text-white"
                      style={{
                        background: ch
                          ? `radial-gradient(circle, ${ch.color}, #1f2937)`
                          : "#475569",
                      }}
                    >
                      {ch?.name?.slice(0, 1) ?? "?"}
                    </div>
                    {/* 컷씬 격자 (블라인드 느낌) */}
                    <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0_8px,rgba(0,0,0,0.18)_8px_10px)]" />
                  </div>

                  {/* 분기선 */}
                  {sideRight && (
                    <div className="flex-1 h-[3px] bg-slate-700 rounded-full" />
                  )}
                </div>
              );
            })}

            {/* 우측 하단 챕터 라벨 */}
            <div className="flex justify-end pr-2 pt-4">
              <div className="text-right">
                <div className="text-white text-base font-semibold">
                  챕터 {Math.max(2, Math.ceil(cells.length / 3))}.
                </div>
                <div className="text-white text-base font-semibold">???</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
