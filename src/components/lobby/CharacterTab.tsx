"use client";

import SceneHeader from "./SceneHeader";
import { CHARACTERS } from "@/core/parser/simulationData";
import { useGameStore } from "@/core/store/useGameStore";
import { CharacterData } from "@/core/types/schema";

/**
 * 인물 도감 탭 (character.png 매칭).
 * - 다크 배경 카드 안에 (원형 아바타 + 이름) 가로 정렬
 * - 미해금 인물은 실루엣("???") 처리
 */
export default function CharacterTab() {
  const unlocked = useGameStore((s) => s.encyclopedia.unlockedCharacters);

  return (
    <div className="flex flex-col flex-1 bg-slate-900 min-h-0">
      <SceneHeader title="인물" />

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 min-h-0">
        {CHARACTERS.map((c) => {
          const isUnlocked =
            unlocked.includes(c.id) || c.id === "CH_HEYNE";
          return <CharacterCard key={c.id} character={c} unlocked={isUnlocked} />;
        })}
      </div>
    </div>
  );
}

function CharacterCard({
  character,
  unlocked,
}: {
  character: CharacterData;
  unlocked: boolean;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-slate-800/80 p-3 ring-1 ring-slate-700/80 shadow-inner">
      <div
        className="size-14 rounded-full ring-2 ring-white/15 shrink-0 grid place-items-center text-2xl font-bold"
        style={{
          background: unlocked
            ? `radial-gradient(circle at 30% 30%, ${character.color}, #1f2937)`
            : "radial-gradient(circle at 30% 30%, #4b5563, #1f2937)",
          color: unlocked ? "#fff" : "#9ca3af",
        }}
      >
        {unlocked ? character.name.slice(0, 1) : "?"}
      </div>
      <div className="flex-1">
        <div className="font-bold text-white text-base">
          {unlocked ? character.name : "???"}
        </div>
        {unlocked && character.description && (
          <div className="text-xs text-slate-300 mt-0.5">
            {character.description}
          </div>
        )}
      </div>
    </div>
  );
}
