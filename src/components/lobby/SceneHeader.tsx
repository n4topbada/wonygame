"use client";

import { useGameStore } from "@/core/store/useGameStore";
import { Settings, ChevronLeft } from "lucide-react";

interface Props {
  title: string;
  /** 왼쪽에 뒤로가기 버튼을 노출할지 (없으면 미노출) */
  onBack?: () => void;
  /** 우측 보조 영역 (옵션) */
  right?: React.ReactNode;
}

/**
 * 모든 로비 탭(행성/로비/인물/항해일지) 상단에 공통으로 노출되는 헤더.
 * 흰 카드 형태 + 좌측 큰 타이틀 + 우측 톱니바퀴 (설정 다이얼로그).
 */
export default function SceneHeader({ title, onBack, right }: Props) {
  const setIsSettingsOpen = useGameStore((s) => s.setIsSettingsOpen);

  return (
    <div className="px-3 pt-3">
      <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 ring-1 ring-slate-200 shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로가기"
              className="rounded-lg p-1.5 hover:bg-slate-100 active:bg-slate-200 transition"
            >
              <ChevronLeft className="size-5 text-slate-700" />
            </button>
          )}
          <h1 className="font-bold text-xl text-slate-800 truncate">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {right}
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="설정"
            className="rounded-xl bg-white p-2 ring-1 ring-slate-200 hover:bg-slate-50 active:bg-slate-100 transition"
          >
            <Settings className="size-5 text-slate-700" />
          </button>
        </div>
      </div>
    </div>
  );
}
