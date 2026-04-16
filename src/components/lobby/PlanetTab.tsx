"use client";

import SceneHeader from "./SceneHeader";
import { useGameStore } from "@/core/store/useGameStore";
import { mergedPlanets, getPlanet } from "@/core/parser/simulationData";
import PlanetIcon from "./PlanetIcon";
import { Lock } from "lucide-react";
import { useMemo } from "react";

/**
 * 행성 탭 (planet.png 매칭).
 * - 리스트 뷰: 카드(아이콘 + 행성 이름) 세로 나열
 * - 디테일 뷰: 큰 행성 일러스트 + "행성 설명 영역" 카드 + 진입 버튼
 */
export default function PlanetTab() {
  const selected = useGameStore((s) => s.navigation.selectedPlanetId);
  const setSelected = useGameStore((s) => s.setSelectedPlanet);
  const unlocked = useGameStore((s) => s.navigation.unlockedPlanets);
  const setCurrentNodeId = useGameStore((s) => s.setCurrentNodeId);
  const setPlanet = useGameStore((s) => s.setPlanet);
  const planetOverrides = useGameStore((s) => s.planets);

  const planets = useMemo(
    () => mergedPlanets(planetOverrides),
    [planetOverrides],
  );
  const focused = getPlanet(selected ?? undefined, planetOverrides);

  return (
    <div className="flex flex-col flex-1 bg-slate-50 min-h-0">
      <SceneHeader
        title="행성"
        onBack={focused ? () => setSelected(null) : undefined}
      />

      <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
        {!focused ? (
          planets.map((p) => {
            const isUnlocked = unlocked.includes(p.id);
            return (
              <button
                key={p.id}
                disabled={!isUnlocked}
                onClick={() => setSelected(p.id)}
                className="w-full flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 shadow-sm hover:shadow-md hover:bg-slate-50 active:scale-[0.99] transition disabled:opacity-50"
              >
                <div className="rounded-xl bg-slate-100 p-2 ring-1 ring-slate-200 shrink-0">
                  <PlanetIcon planet={p} size={48} locked={!isUnlocked} />
                </div>
                <div className="flex-1 rounded-xl bg-white px-4 py-4 ring-1 ring-slate-200 text-left">
                  <div className="font-bold text-slate-800">{p.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">
                    {p.chapterTitle}
                  </div>
                </div>
                {!isUnlocked && (
                  <Lock className="size-4 text-slate-400 mr-2" />
                )}
              </button>
            );
          })
        ) : (
          <div className="space-y-3">
            <div className="flex justify-center rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
              <PlanetIcon planet={focused} size={140} />
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200 shadow-sm min-h-[140px]">
              <h3 className="font-bold text-slate-800">{focused.name}</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {focused.chapterTitle}
              </p>
              <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                {focused.description}
              </p>
            </div>

            <button
              onClick={() => {
                setPlanet(focused.id);
                setCurrentNodeId(focused.startNodeId);
                setSelected(null);
              }}
              className="w-full rounded-xl bg-lime-400 py-3 font-bold text-slate-900 shadow-[0_3px_0_0_rgba(132,204,22,0.7)] active:translate-y-[1px] active:shadow-none transition"
            >
              ▶ 이 행성으로 출발
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
