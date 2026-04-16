"use client";

import { useGameStore } from "@/core/store/useGameStore";
import { LobbyTab } from "@/core/types/schema";
import { cn } from "@/lib/utils";

const TABS: { id: LobbyTab; label: string }[] = [
  { id: "planet", label: "행성" },
  { id: "home", label: "로비" },
  { id: "character", label: "인물" },
  { id: "logbook", label: "항해일지" },
];

/**
 * 로비 화면 하단의 4탭 내비게이션.
 * 선택된 탭은 라임색 배경(에셋 컬러 매칭)으로 강조.
 */
export default function BottomNav() {
  const lobbyTab = useGameStore((s) => s.navigation.lobbyTab);
  const setLobbyTab = useGameStore((s) => s.setLobbyTab);

  return (
    <nav className="bg-white px-3 pt-2 pb-3 border-t border-slate-200">
      <div className="grid grid-cols-4 gap-2">
        {TABS.map((t) => {
          const active = lobbyTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setLobbyTab(t.id)}
              className={cn(
                "h-10 rounded-xl text-sm font-semibold ring-1 transition select-none",
                active
                  ? "bg-lime-300 text-slate-900 ring-lime-400 shadow-[0_2px_0_0_rgba(0,0,0,0.06)]"
                  : "bg-white text-slate-700 ring-slate-300 hover:bg-slate-50 active:bg-slate-100",
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
