"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  GAME_STORY_DATA,
  CHARACTERS,
  PLANETS,
} from "@/core/parser/simulationData";
import {
  StoryNode,
  ChoiceAction,
  NodeCondition,
} from "@/core/types/schema";
import { useGameStore } from "@/core/store/useGameStore";
import { Plus, Trash2, Wand2, Save } from "lucide-react";
import { parseConditionString, parseMutations } from "@/core/parser/conditionParser";

/**
 * 스토리 노드 인스펙터 (CMS) — 좌측 패널 / 모바일 시뮬레이터 우측.
 *
 *  ┌────────────────┐
 *  │ 노드 리스트       │ ─ 시드 + 런타임 오버라이드 머지본
 *  │ + 새 노드 만들기   │
 *  ├────────────────┤
 *  │ 노드 편집기       │ ─ ID/배경/화자/조건/내용/선택지
 *  └────────────────┘
 *
 * 저장 시 store.upsertStoryNode 로 즉시 우측 시뮬레이터에 반영.
 */
export default function AdminPanel() {
  const setCurrentNodeId = useGameStore((s) => s.setCurrentNodeId);
  const upsertStoryNode = useGameStore((s) => s.upsertStoryNode);
  const removeStoryNode = useGameStore((s) => s.removeStoryNode);
  const overrides = useGameStore((s) => s.storyNodes);

  // 머지된 마스터 리스트 (오버라이드 우선)
  const allNodes = useMemo(() => {
    const map = new Map<string, StoryNode>();
    GAME_STORY_DATA.forEach((n) => map.set(n.nodeId, n));
    Object.values(overrides).forEach((n) => map.set(n.nodeId, n));
    return Array.from(map.values()).sort((a, b) =>
      a.nodeId.localeCompare(b.nodeId),
    );
  }, [overrides]);

  const [editing, setEditing] = useState<StoryNode>(() => emptyNode());

  const loadNode = (n: StoryNode) =>
    setEditing(JSON.parse(JSON.stringify(n)) as StoryNode);

  const handleSave = () => {
    upsertStoryNode(editing);
    setCurrentNodeId(editing.nodeId);
  };

  const handleDelete = (id: string) => {
    if (!confirm(`노드 ${id} 의 오버라이드를 제거하시겠습니까? (시드는 유지)`))
      return;
    removeStoryNode(id);
  };

  const handleAIDraft = () => {
    // Vertex AI 연동을 가정한 mock — 임시 분기 3개 추가.
    const draft: StoryNode = {
      ...editing,
      text: editing.text || "[AI 초안] 어두운 골목에 들어섰다. 무언가 꿈틀거린다.",
      choices: [
        {
          label: "대치한다",
          targetNodeId: "AI_BR_A",
          mutations: { 이성적: 1 },
        },
        {
          label: "도망친다",
          targetNodeId: "AI_BR_B",
          mutations: { HP: -1 },
        },
        {
          label: "숨어서 관찰한다",
          targetNodeId: "AI_BR_C",
          mutations: { 감정적: 1 },
        },
      ],
    };
    setEditing(draft);
  };

  return (
    <div className="w-full h-full bg-slate-100 text-slate-800 grid grid-cols-[260px_1fr] overflow-hidden">
      {/* ─── 좌측: 노드 리스트 ─── */}
      <aside className="bg-white border-r border-slate-200 flex flex-col min-h-0">
        <div className="p-3 border-b border-slate-200">
          <h2 className="text-sm font-bold flex items-center gap-1">
            <span className="text-indigo-600">🛠</span> 스토리 노드
          </h2>
          <Button
            size="sm"
            variant="outline"
            className="w-full mt-2 justify-start"
            onClick={() => setEditing(emptyNode())}
          >
            <Plus className="size-3.5" /> 새 노드
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto min-h-0">
          {allNodes.map((n) => {
            const isOverride = !!overrides[n.nodeId];
            const isActive = n.nodeId === editing.nodeId;
            return (
              <div
                key={n.nodeId}
                className={`group flex items-center justify-between border-b border-slate-100 px-3 py-2 text-xs cursor-pointer hover:bg-slate-50 ${
                  isActive ? "bg-indigo-50" : ""
                }`}
                onClick={() => loadNode(n)}
              >
                <div className="min-w-0">
                  <div className="font-mono font-semibold text-slate-800 flex items-center gap-1">
                    {n.nodeId}
                    {isOverride && (
                      <span className="text-[9px] uppercase tracking-wider px-1 rounded bg-amber-200 text-amber-900">
                        OVR
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {n.text.slice(0, 24)}
                  </div>
                </div>
                {isOverride && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(n.nodeId);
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

      {/* ─── 우측: 노드 편집기 ─── */}
      <main className="overflow-y-auto p-5 min-h-0">
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">노드 편집기</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                저장 시 우측 시뮬레이터에 즉시 반영됩니다 (런타임 오버라이드).
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleAIDraft}>
                <Wand2 className="size-3.5" /> AI 초안
              </Button>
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
              <Field label="이벤트 ID">
                <input
                  value={editing.nodeId}
                  onChange={(e) =>
                    setEditing({ ...editing, nodeId: e.target.value })
                  }
                  className="input"
                  placeholder="N00100"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="배경 리소스 ID">
                  <input
                    value={editing.backgroundId}
                    onChange={(e) =>
                      setEditing({ ...editing, backgroundId: e.target.value })
                    }
                    className="input"
                    placeholder="고양이별_도시"
                  />
                </Field>
                <Field label="화자 (캐릭터)">
                  <select
                    value={editing.speakerId ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        speakerId: e.target.value || undefined,
                      })
                    }
                    className="input"
                  >
                    <option value="">(내레이션)</option>
                    {CHARACTERS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="출현 조건 (옵션 컬럼) — 예: '층<3, 마트=0'">
                <input
                  value={(editing.conditions?.comparisons ?? []).join(", ")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      conditions: parseConditionString(e.target.value),
                    })
                  }
                  className="input font-mono text-xs"
                  placeholder="층<3, 마트=0"
                />
              </Field>

              <Field label="메인 내용">
                <textarea
                  value={editing.text}
                  onChange={(e) =>
                    setEditing({ ...editing, text: e.target.value })
                  }
                  className="input h-24 resize-none"
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">선택지 (Choices)</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setEditing({
                    ...editing,
                    choices: [
                      ...editing.choices,
                      { label: "새 분기", targetNodeId: "LOBBY" },
                    ],
                  })
                }
              >
                <Plus className="size-3.5" /> 분기 추가
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {editing.choices.length === 0 && (
                <p className="text-xs text-slate-500 italic">
                  분기가 없습니다. 추가해주세요.
                </p>
              )}
              {editing.choices.map((c, idx) => (
                <ChoiceEditor
                  key={idx}
                  choice={c}
                  planetIds={PLANETS.map((p) => p.startNodeId)}
                  onChange={(next) => {
                    const arr = [...editing.choices];
                    arr[idx] = next;
                    setEditing({ ...editing, choices: arr });
                  }}
                  onRemove={() =>
                    setEditing({
                      ...editing,
                      choices: editing.choices.filter((_, i) => i !== idx),
                    })
                  }
                />
              ))}
            </CardContent>
          </Card>

          <style>{`
            .input {
              width: 100%;
              padding: 0.5rem 0.75rem;
              border: 1px solid rgb(203 213 225);
              border-radius: 0.5rem;
              font-size: 0.875rem;
              background: white;
            }
            .input:focus {
              outline: none;
              border-color: rgb(99 102 241);
              box-shadow: 0 0 0 3px rgba(99,102,241,0.2);
            }
          `}</style>
        </div>
      </main>
    </div>
  );
}

function ChoiceEditor({
  choice,
  onChange,
  onRemove,
}: {
  choice: ChoiceAction;
  planetIds: string[];
  onChange: (c: ChoiceAction) => void;
  onRemove: () => void;
}) {
  const mutationStr = Object.entries(choice.mutations ?? {})
    .map(([k, v]) => `${k}${v >= 0 ? "+" : ""}${v}`)
    .join(", ");

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
      <div className="grid grid-cols-[1fr_140px_60px] gap-2">
        <Field label="라벨">
          <input
            value={choice.label}
            onChange={(e) => onChange({ ...choice, label: e.target.value })}
            className="input"
          />
        </Field>
        <Field label="타겟 노드 ID">
          <input
            value={choice.targetNodeId}
            onChange={(e) =>
              onChange({ ...choice, targetNodeId: e.target.value })
            }
            className="input font-mono text-xs"
          />
        </Field>
        <Field label="확률(%)">
          <input
            type="number"
            value={choice.probability ?? ""}
            onChange={(e) =>
              onChange({
                ...choice,
                probability: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            className="input"
          />
        </Field>
      </div>
      <Field label="아이템 및 스탯 변동 — 예: '밧줄+1, HP-1'">
        <input
          defaultValue={mutationStr}
          onBlur={(e) => {
            const m = parseMutations(e.target.value);
            onChange({
              ...choice,
              mutations: Object.keys(m).length ? m : undefined,
            });
          }}
          className="input font-mono text-xs"
          placeholder="이성적+1, HP-1"
        />
      </Field>
      <div className="flex justify-end">
        <Button size="sm" variant="destructive" onClick={onRemove}>
          <Trash2 className="size-3.5" /> 분기 제거
        </Button>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}

function emptyNode(): StoryNode {
  return {
    nodeId: "NEW_NODE_001",
    backgroundId: "고양이별_도시",
    text: "여기에 내용을 입력하세요.",
    speakerId: undefined,
    choices: [{ label: "로비로 가기", targetNodeId: "LOBBY" }],
  };
}

// 미사용이지만 타입 export 안전 유지를 위해 keep
export type { NodeCondition };
