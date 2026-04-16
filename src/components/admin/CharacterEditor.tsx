"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mergedCharacters } from "@/core/parser/simulationData";
import { useGameStore } from "@/core/store/useGameStore";
import { CharacterData } from "@/core/types/schema";
import { Plus, Save, Trash2, UserCheck } from "lucide-react";
import Field, { adminInputClass } from "./Field";
import ImagePicker from "./ImagePicker";

/**
 * 캐릭터 편집기.
 * 좌측: 머지 캐릭터 리스트 (시드 + 오버라이드)
 * 우측: 이름 / 색상 / 설명 / 잠금 라벨 / 아바타 이미지 (라이브러리/업로드/AI)
 *
 * 저장 시 zustand.upsertCharacter — ExplorationScene 채팅 아바타 + CharacterTab 즉시 반영.
 */
export default function CharacterEditor() {
  const characterOverrides = useGameStore((s) => s.characters);
  const upsertCharacter = useGameStore((s) => s.upsertCharacter);
  const removeCharacter = useGameStore((s) => s.removeCharacter);
  const unlockCharacter = useGameStore((s) => s.unlockCharacter);

  const all = useMemo(
    () => mergedCharacters(characterOverrides),
    [characterOverrides],
  );

  const [editing, setEditing] = useState<CharacterData>(() => emptyCharacter());

  const isOverride = (id: string) => !!characterOverrides[id];

  const handleSave = () => {
    upsertCharacter(editing);
    unlockCharacter(editing.id); // 편집한 캐릭터 즉시 도감 해금
  };

  const handleDelete = (id: string) => {
    if (!confirm(`캐릭터 ${id} 의 오버라이드를 제거하시겠습니까?`)) return;
    removeCharacter(id);
  };

  return (
    <div className="grid grid-cols-[240px_1fr] h-full overflow-hidden">
      <aside className="bg-white border-r border-slate-200 flex flex-col min-h-0">
        <div className="p-3 border-b border-slate-200">
          <Button
            size="sm"
            variant="outline"
            className="w-full justify-start"
            onClick={() => setEditing(emptyCharacter())}
          >
            <Plus className="size-3.5" /> 새 캐릭터
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto min-h-0">
          {all.map((c) => {
            const isActive = c.id === editing.id;
            return (
              <div
                key={c.id}
                className={`group flex items-center justify-between border-b border-slate-100 px-3 py-2 text-xs cursor-pointer hover:bg-slate-50 ${
                  isActive ? "bg-indigo-50" : ""
                }`}
                onClick={() => setEditing(JSON.parse(JSON.stringify(c)))}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="size-7 rounded-full ring-2 ring-white shrink-0 grid place-items-center text-[10px] font-bold text-white shadow"
                    style={{
                      background: c.portraitUrl
                        ? undefined
                        : `radial-gradient(circle at 30% 30%, ${c.color}, #1e293b)`,
                    }}
                  >
                    {c.portraitUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={c.portraitUrl}
                        alt={c.name}
                        className="size-full object-cover rounded-full"
                      />
                    ) : (
                      c.name.slice(0, 1)
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono font-semibold text-slate-800 flex items-center gap-1">
                      {c.id}
                      {isOverride(c.id) && (
                        <span className="text-[9px] uppercase tracking-wider px-1 rounded bg-amber-200 text-amber-900">
                          OVR
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {c.name}
                    </div>
                  </div>
                </div>
                {isOverride(c.id) && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(c.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition rounded p-1 hover:bg-red-50 text-red-500"
                    title="오버라이드 제거"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      <main className="overflow-y-auto p-5 min-h-0">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">캐릭터 편집기</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                저장 시 인물 도감 + 채팅 아바타에 즉시 반영됩니다.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleSave}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Save className="size-3.5" /> 저장 + 반영
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">기본 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="ID">
                  <input
                    value={editing.id}
                    onChange={(e) =>
                      setEditing({ ...editing, id: e.target.value })
                    }
                    className={`${adminInputClass()} font-mono text-xs`}
                    placeholder="CH_NEW"
                  />
                </Field>
                <Field label="이름">
                  <input
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                    className={adminInputClass()}
                    placeholder="새 캐릭터"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-3">
                <Field label="대표 색상" hint="이미지 없을 때 fallback">
                  <input
                    type="color"
                    value={editing.color}
                    onChange={(e) =>
                      setEditing({ ...editing, color: e.target.value })
                    }
                    className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
                  />
                </Field>
                <Field label="잠금 라벨" hint="미해금 시 보여줄 텍스트 (예: ???)">
                  <input
                    value={editing.silhouette ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        silhouette: e.target.value || undefined,
                      })
                    }
                    className={adminInputClass()}
                    placeholder="???"
                  />
                </Field>
              </div>

              <Field label="설명">
                <textarea
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      description: e.target.value || undefined,
                    })
                  }
                  className={`${adminInputClass()} h-20 resize-none`}
                  placeholder="캐릭터에 대한 설명…"
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-1.5">
                <UserCheck className="size-4" /> 아바타 이미지
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ImagePicker
                value={editing.portraitUrl}
                onChange={(url) =>
                  setEditing({ ...editing, portraitUrl: url || undefined })
                }
                label="원형 아바타"
                assetKind="character"
                suggestedPrompt={`Round circular avatar portrait of '${editing.name}', anime semi-realistic style, head-and-shoulders inside a perfect circle frame, clean background, no text, no watermark`}
                defaultAspect="1:1"
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function emptyCharacter(): CharacterData {
  return {
    id: `CH_NEW_${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    name: "새 캐릭터",
    description: "",
    color: "#7DD3D8",
  };
}
