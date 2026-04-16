"use client";

import { useEffect, useState } from "react";
import { useGameStore } from "@/core/store/useGameStore";
import LobbyScene from "@/components/LobbyScene";
import ExplorationScene from "@/components/ExplorationScene";
import AdminPanel from "@/components/admin/AdminPanel";
import SettingsDialog from "@/components/lobby/SettingsDialog";
import { Wrench, X } from "lucide-react";
import { listManifest } from "@/core/parser/assetManifest";
import type { AssetEntry, AssetKind } from "@/core/types/schema";

/**
 * 페이지 루트.
 * - 좌측: AdminPanel (CMS) — 토글 시 노출
 * - 우측: 모바일 시뮬레이터 프레임 — 항상 노출
 *      └ navigation.currentNodeId === "LOBBY" → LobbyScene, 그 외 → ExplorationScene
 *
 * 모바일 프레임은 9:19.5 (iPhone 비율 근사) 으로 고정해 디자인 에셋과 동일한 룩을 유지.
 */
export default function Home() {
  const currentNodeId = useGameStore((s) => s.navigation.currentNodeId);
  const isAdminOpen = useGameStore((s) => s.ui.isAdminOpen);
  const setIsAdminOpen = useGameStore((s) => s.setIsAdminOpen);
  const seedAssetsFromManifest = useGameStore((s) => s.seedAssetsFromManifest);

  // Zustand persist + SSR 호환: 첫 렌더는 hydration 후 노출.
  // (의도적 hydration gate — setState-in-effect 룰을 무시)
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    // 매니페스트에 있는 자산 중 라이브러리에 없는 것만 seed (idempotent).
    const seeded: AssetEntry[] = listManifest().map((m) => ({
      id: `seed_${m.slug}`,
      name: m.slug,
      kind: m.kind as AssetKind,
      url: m.url,
      prompt: m.prompt,
      source: "seed",
      createdAt: m.createdAt,
    }));
    if (seeded.length) seedAssetsFromManifest(seeded);
  }, [seedAssetsFromManifest]);
  if (!mounted) return null;

  return (
    <main className="flex w-full h-screen bg-slate-950 overflow-hidden">
      {/* 좌측 — Admin CMS */}
      {isAdminOpen && (
        <div className="flex-1 h-full shadow-[4px_0_24px_rgba(0,0,0,0.5)] z-20">
          <AdminPanel />
        </div>
      )}

      {/* 우측 — 모바일 시뮬레이터 */}
      <div
        className={`relative h-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
          isAdminOpen ? "w-[420px]" : "w-full"
        } bg-gradient-to-br from-slate-900 via-slate-950 to-black`}
      >
        <div
          className="relative bg-white shadow-[0_30px_80px_rgba(0,0,0,0.6)] ring-2 ring-slate-800 rounded-[36px] overflow-hidden"
          style={{
            width: "min(380px, 92vw)",
            height: "min(820px, 95vh)",
          }}
        >
          {currentNodeId === "LOBBY" ? <LobbyScene /> : <ExplorationScene />}
        </div>

        {/* Admin 토글 버튼 */}
        <button
          onClick={() => setIsAdminOpen(!isAdminOpen)}
          className="absolute bottom-4 right-4 z-50 flex items-center gap-1.5 rounded-full bg-indigo-600 px-3.5 py-2 text-sm font-bold text-white shadow-lg hover:bg-indigo-700"
        >
          {isAdminOpen ? (
            <>
              <X className="size-4" /> CMS 닫기
            </>
          ) : (
            <>
              <Wrench className="size-4" /> Admin
            </>
          )}
        </button>
      </div>

      {/* 글로벌 다이얼로그 (탭/씬 무관하게 동일한 인스턴스 사용) */}
      <SettingsDialog />
    </main>
  );
}
