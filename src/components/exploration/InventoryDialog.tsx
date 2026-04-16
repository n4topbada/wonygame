"use client";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { useGameStore } from "@/core/store/useGameStore";

const ITEM_EMOJI: Record<string, string> = {
  밧줄: "🪢",
  열쇠: "🔑",
  수면제: "💊",
  마트: "🏪",
  극장: "🎭",
  아기고양이: "🐱",
  캣잎캔: "🥫",
  층: "🏢",
  이성적: "🧠",
  감정적: "❤️",
};

/**
 * 가방 (인벤토리) 모달.
 * - explorer.png 우측 패널 매칭: 흰 배경 + "가방" 타이틀 + 아이템 그리드
 * - 비어있을 경우 안내 텍스트
 */
export default function InventoryDialog() {
  const isOpen = useGameStore((s) => s.ui.isInventoryOpen);
  const setIsInventoryOpen = useGameStore((s) => s.setIsInventoryOpen);
  const inventory = useGameStore((s) => s.player.inventory);

  const items = Object.entries(inventory).filter(([, n]) => n > 0);

  return (
    <Dialog open={isOpen} onOpenChange={setIsInventoryOpen}>
      <DialogContent
        className="max-w-xs rounded-2xl bg-white p-5 ring-1 ring-slate-200"
        showCloseButton={false}
      >
        <div className="flex items-center justify-between mb-3">
          <DialogTitle className="text-lg font-bold text-slate-800">
            가방
          </DialogTitle>
          <button
            type="button"
            onClick={() => setIsInventoryOpen(false)}
            aria-label="닫기"
            className="size-7 rounded-full bg-rose-400 text-white text-sm font-bold grid place-items-center hover:bg-rose-500 transition shadow"
          >
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-10">
            가방이 비어 있습니다.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {items.map(([key, n]) => (
              <div
                key={key}
                className="aspect-square rounded-xl bg-slate-50 ring-1 ring-slate-200 flex flex-col items-center justify-center gap-1 p-1"
              >
                <span className="text-2xl leading-none">
                  {ITEM_EMOJI[key] ?? "📦"}
                </span>
                <span className="text-[10px] font-medium text-slate-700 text-center truncate w-full">
                  {key}
                </span>
                {n > 1 && (
                  <span className="text-[9px] text-slate-500">×{n}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
