"use client";

import { useGameStore } from "@/core/store/useGameStore";
import { AdminTab } from "@/core/types/schema";
import {
  BookOpen,
  Globe,
  Image as ImageIcon,
  Settings,
  UserSquare2,
  X,
} from "lucide-react";
import StoryNodeEditor from "./StoryNodeEditor";
import CharacterEditor from "./CharacterEditor";
import PlanetEditor from "./PlanetEditor";
import AssetLibrary from "./AssetLibrary";
import AdminSettings from "./AdminSettings";

const TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
  { id: "story", label: "스토리", icon: <BookOpen className="size-4" /> },
  { id: "character", label: "캐릭터", icon: <UserSquare2 className="size-4" /> },
  { id: "planet", label: "행성", icon: <Globe className="size-4" /> },
  { id: "asset", label: "에셋", icon: <ImageIcon className="size-4" /> },
  { id: "settings", label: "관리자", icon: <Settings className="size-4" /> },
];

/**
 * Admin CMS 워크스페이스 — 좌측 긴 패널.
 * - 상단: 탭 네비 (5개)
 * - 본문: 활성 탭별 에디터 마운트
 * - 우측 상단: 닫기 X 버튼
 *
 * 모든 입력은 zustand 에 즉시 저장 → 우측 모바일 시뮬레이터에 라이브 반영.
 */
export default function AdminPanel() {
  const tab = useGameStore((s) => s.ui.adminTab);
  const setAdminTab = useGameStore((s) => s.setAdminTab);
  const setIsAdminOpen = useGameStore((s) => s.setIsAdminOpen);

  return (
    <div className="w-full h-full bg-slate-100 text-slate-800 flex flex-col overflow-hidden">
      {/* 상단 탭 바 */}
      <header className="flex items-center justify-between bg-white border-b border-slate-200 px-3 py-2 shrink-0">
        <div className="flex items-center gap-1">
          <div className="text-sm font-bold text-indigo-700 px-2">
            🛠 WONY CMS
          </div>
          <div className="h-5 w-px bg-slate-200 mx-1" />
          <nav className="flex items-center gap-0.5">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setAdminTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  tab === t.id
                    ? "bg-indigo-600 text-white shadow"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </nav>
        </div>
        <button
          onClick={() => setIsAdminOpen(false)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          aria-label="CMS 닫기"
          title="CMS 닫기"
        >
          <X className="size-4" />
        </button>
      </header>

      {/* 본문 */}
      <div className="flex-1 min-h-0">
        {tab === "story" && <StoryNodeEditor />}
        {tab === "character" && <CharacterEditor />}
        {tab === "planet" && <PlanetEditor />}
        {tab === "asset" && <AssetLibrary />}
        {tab === "settings" && <AdminSettings />}
      </div>
    </div>
  );
}
