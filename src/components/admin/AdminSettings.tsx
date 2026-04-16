"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGameStore } from "@/core/store/useGameStore";
import { RotateCcw, Trash2 } from "lucide-react";

/**
 * Admin 전용 설정 — 게임 진행 상태/플레이어/스토어를 직접 디버깅할 때 사용.
 * (인게임 SettingsDialog 와는 분리: 그건 텍스트 속도/볼륨/언어 등 플레이어 설정)
 */
export default function AdminSettings() {
  const player = useGameStore((s) => s.player);
  const navigation = useGameStore((s) => s.navigation);
  const storyNodes = useGameStore((s) => s.storyNodes);
  const characters = useGameStore((s) => s.characters);
  const planets = useGameStore((s) => s.planets);
  const assets = useGameStore((s) => s.assets);
  const resetGame = useGameStore((s) => s.resetGame);

  return (
    <main className="overflow-y-auto p-5 min-h-0">
      <div className="max-w-3xl mx-auto space-y-4">
        <div>
          <h2 className="text-xl font-bold">관리자 설정</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            진행 상태 디버깅 및 위험한 초기화 작업.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">현재 상태 요약</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 text-sm">
            <Stat label="HP" value={`${player.hp} / 3`} />
            <Stat
              label="인벤토리"
              value={Object.keys(player.inventory).length + "종"}
            />
            <Stat
              label="해금 행성"
              value={navigation.unlockedPlanets.length + "개"}
            />
            <Stat
              label="현재 위치"
              value={navigation.currentNodeId}
              mono
            />
            <Stat label="노드 오버라이드" value={Object.keys(storyNodes).length + "개"} />
            <Stat label="캐릭터 오버라이드" value={Object.keys(characters).length + "개"} />
            <Stat label="행성 오버라이드" value={Object.keys(planets).length + "개"} />
            <Stat label="에셋 라이브러리" value={assets.length + "개"} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">위험 영역</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-rose-900 flex items-center gap-1">
                  <RotateCcw className="size-3.5" /> 게임 진행 + Admin 작업물
                  전체 초기화
                </h4>
                <p className="text-xs text-rose-700 mt-1">
                  플레이어 / 노드 오버라이드 / 캐릭터 / 행성 / 에셋 라이브러리
                  전부 시드 상태로 되돌립니다.
                </p>
              </div>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  if (
                    confirm(
                      "정말 전체 초기화하시겠습니까? Admin 작업물도 모두 삭제됩니다.",
                    )
                  )
                    resetGame();
                }}
              >
                <Trash2 className="size-3.5" /> 전체 초기화
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg ring-1 ring-slate-200 bg-white p-3">
      <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
        {label}
      </div>
      <div
        className={`text-base font-bold text-slate-800 ${mono ? "font-mono text-sm" : ""}`}
      >
        {value}
      </div>
    </div>
  );
}
