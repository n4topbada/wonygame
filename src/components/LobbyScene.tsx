"use client";

import { useGameStore } from "@/core/store/useGameStore";
import BottomNav from "./lobby/BottomNav";
import CockpitTab from "./lobby/CockpitTab";
import PlanetTab from "./lobby/PlanetTab";
import CharacterTab from "./lobby/CharacterTab";
import LogBookTab from "./lobby/LogBookTab";

/**
 * 로비 씬 통합 컨테이너.
 * - 상단/중단: 현재 lobbyTab 에 해당하는 탭 렌더
 * - 하단: 4탭 BottomNav (행성 · 로비 · 인물 · 항해일지)
 *
 * 각 탭은 자체 SceneHeader 를 가지고 있으며, 코크핏(home) 만 어두운 배경 + 자체 헤더.
 */
export default function LobbyScene() {
  const tab = useGameStore((s) => s.navigation.lobbyTab);

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-50">
      {/* 탭 본문 */}
      {tab === "home" && <CockpitTab />}
      {tab === "planet" && <PlanetTab />}
      {tab === "character" && <CharacterTab />}
      {tab === "logbook" && <LogBookTab />}

      {/* 하단 내비게이션 */}
      <BottomNav />
    </div>
  );
}
