"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mergedPlanets } from "@/core/parser/simulationData";
import { useGameStore } from "@/core/store/useGameStore";
import { PlanetData } from "@/core/types/schema";
import { Plus, Save, Trash2, Globe } from "lucide-react";
import Field, { adminInputClass } from "./Field";
import ImagePicker from "./ImagePicker";

/**
 * 행성 편집기.
 * 좌측: 머지 행성 리스트
 * 우측: ID / 이름 / 챕터명 / 설명 / 시작 노드 / 팔레트(2색) / 고리 여부 / 이미지
 *
 * 저장 시 zustand.upsertPlanet → 코크핏/PlanetTab 즉시 반영.
 * 또한 unlockPlanet 도 호출해 곧바로 진입 가능하게.
 */
export default function PlanetEditor() {
  const planetOverrides = useGameStore((s) => s.planets);
  const upsertPlanet = useGameStore((s) => s.upsertPlanet);
  const removePlanet = useGameStore((s) => s.removePlanet);
  const unlockPlanet = useGameStore((s) => s.unlockPlanet);

  const all = useMemo(() => mergedPlanets(planetOverrides), [planetOverrides]);

  const [editing, setEditing] = useState<PlanetData>(() => emptyPlanet());

  const isOverride = (id: string) => !!planetOverrides[id];

  const handleSave = () => {
    upsertPlanet(editing);
    unlockPlanet(editing.id);
  };

  const handleDelete = (id: string) => {
    if (!confirm(`행성 ${id} 의 오버라이드를 제거하시겠습니까?`)) return;
    removePlanet(id);
  };

  return (
    <div className="grid grid-cols-[240px_1fr] h-full overflow-hidden">
      <aside className="bg-white border-r border-slate-200 flex flex-col min-h-0">
        <div className="p-3 border-b border-slate-200">
          <Button
            size="sm"
            variant="outline"
            className="w-full justify-start"
            onClick={() => setEditing(emptyPlanet())}
          >
            <Plus className="size-3.5" /> 새 행성
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto min-h-0">
          {all.map((p) => {
            const isActive = p.id === editing.id;
            return (
              <div
                key={p.id}
                className={`group flex items-center justify-between border-b border-slate-100 px-3 py-2 text-xs cursor-pointer hover:bg-slate-50 ${
                  isActive ? "bg-indigo-50" : ""
                }`}
                onClick={() => setEditing(JSON.parse(JSON.stringify(p)))}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="size-7 rounded-full ring-1 ring-slate-300 shrink-0 overflow-hidden"
                    style={{
                      background: p.imageUrl
                        ? undefined
                        : `radial-gradient(circle at 35% 35%, ${p.palette[0]}, ${p.palette[1]})`,
                    }}
                  >
                    {p.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="size-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono font-semibold text-slate-800 flex items-center gap-1">
                      {p.id}
                      {isOverride(p.id) && (
                        <span className="text-[9px] uppercase tracking-wider px-1 rounded bg-amber-200 text-amber-900">
                          OVR
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {p.name}
                    </div>
                  </div>
                </div>
                {isOverride(p.id) && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(p.id);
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
              <h2 className="text-xl font-bold">행성 편집기</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                저장 시 자동으로 unlock 되어 코크핏에서 출발 가능해집니다.
              </p>
            </div>
            <Button
              size="sm"
              onClick={handleSave}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <Save className="size-3.5" /> 저장 + 반영
            </Button>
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
                    placeholder="P_NEW"
                  />
                </Field>
                <Field label="이름">
                  <input
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                    className={adminInputClass()}
                    placeholder="새 행성"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="챕터 이름">
                  <input
                    value={editing.chapterTitle}
                    onChange={(e) =>
                      setEditing({ ...editing, chapterTitle: e.target.value })
                    }
                    className={adminInputClass()}
                    placeholder="튜토리얼 챕터"
                  />
                </Field>
                <Field label="시작 노드 ID">
                  <input
                    value={editing.startNodeId}
                    onChange={(e) =>
                      setEditing({ ...editing, startNodeId: e.target.value })
                    }
                    className={`${adminInputClass()} font-mono text-xs`}
                    placeholder="N00100"
                  />
                </Field>
              </div>

              <Field label="설명">
                <textarea
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className={`${adminInputClass()} h-20 resize-none`}
                />
              </Field>

              <div className="grid grid-cols-[1fr_1fr_120px] gap-3">
                <Field label="팔레트 메인색">
                  <input
                    type="color"
                    value={editing.palette[0]}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        palette: [e.target.value, editing.palette[1]],
                      })
                    }
                    className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
                  />
                </Field>
                <Field label="팔레트 서브색">
                  <input
                    type="color"
                    value={editing.palette[1]}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        palette: [editing.palette[0], e.target.value],
                      })
                    }
                    className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
                  />
                </Field>
                <Field label="토성형 고리">
                  <label className="flex items-center gap-2 h-10 px-3 border border-slate-300 rounded-lg bg-white">
                    <input
                      type="checkbox"
                      checked={!!editing.ringed}
                      onChange={(e) =>
                        setEditing({ ...editing, ringed: e.target.checked })
                      }
                      className="size-4"
                    />
                    <span className="text-xs">고리 표시</span>
                  </label>
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-1.5">
                <Globe className="size-4" /> 행성 일러스트
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ImagePicker
                value={editing.imageUrl}
                onChange={(url) =>
                  setEditing({ ...editing, imageUrl: url || undefined })
                }
                label="행성 이미지"
                assetKind="planet"
                suggestedPrompt={`A friendly stylized cartoon planet '${editing.name}', soft pastel gradient, painterly gouache texture, isolated centered composition on transparent background, mobile game asset, no text, no watermark`}
                defaultAspect="1:1"
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function emptyPlanet(): PlanetData {
  return {
    id: `P_NEW_${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    name: "새 행성",
    chapterTitle: "신규 챕터",
    description: "",
    startNodeId: "LOBBY",
    palette: ["#7DD3FC", "#A78BFA"],
    ringed: false,
  };
}
