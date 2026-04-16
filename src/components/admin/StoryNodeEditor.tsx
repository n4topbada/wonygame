"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CHARACTERS,
  PLANETS,
  mergedStoryNodes,
} from "@/core/parser/simulationData";
import { ChoiceAction, StoryNode } from "@/core/types/schema";
import { useGameStore } from "@/core/store/useGameStore";
import { Plus, Trash2, Wand2, Save } from "lucide-react";
import {
  parseConditionString,
  parseMutations,
} from "@/core/parser/conditionParser";
import Field, { adminInputClass } from "./Field";
import ImagePicker from "./ImagePicker";

/**
 * 스토리 노드 편집기.
 * 좌측: 시드+오버라이드 머지 노드 리스트 / + 새 노드
 * 우측: 노드 편집 (ID / 배경 / 화자 / 조건 / 본문 / 분기들)
 *
 * 저장 시 zustand.upsertStoryNode → 우측 시뮬레이터 즉시 반영.
 */
export default function StoryNodeEditor() {
  const setCurrentNodeId = useGameStore((s) => s.setCurrentNodeId);
  const upsertStoryNode = useGameStore((s) => s.upsertStoryNode);
  const removeStoryNode = useGameStore((s) => s.removeStoryNode);
  const overrides = useGameStore((s) => s.storyNodes);
  const characterOverrides = useGameStore((s) => s.characters);

  const allNodes = useMemo(() => mergedStoryNodes(overrides), [overrides]);
  const allCharacters = useMemo(() => {
    const map = new Map(CHARACTERS.map((c) => [c.id, c]));
    Object.values(characterOverrides).forEach((c) => map.set(c.id, c));
    return Array.from(map.values());
  }, [characterOverrides]);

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
    const draft: StoryNode = {
      ...editing,
      text:
        editing.text ||
        "[AI 초안] 어두운 골목에 들어섰다. 무언가 꿈틀거린다.",
      choices: [
        { label: "대치한다", targetNodeId: "AI_BR_A", mutations: { 이성적: 1 } },
        { label: "도망친다", targetNodeId: "AI_BR_B", mutations: { HP: -1 } },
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
    <div className="grid grid-cols-[240px_1fr] h-full overflow-hidden">
      {/* 좌측: 노드 리스트 */}
      <aside className="bg-white border-r border-slate-200 flex flex-col min-h-0">
        <div className="p-3 border-b border-slate-200">
          <Button
            size="sm"
            variant="outline"
            className="w-full justify-start"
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

      {/* 우측: 편집기 */}
      <main className="overflow-y-auto p-5 min-h-0">
        <div className="max-w-3xl mx-auto space-y-4">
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
                  className={adminInputClass()}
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
                    className={adminInputClass()}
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
                    className={adminInputClass()}
                  >
                    <option value="">(내레이션)</option>
                    {allCharacters.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field
                label="출현 조건"
                hint="예: '층<3, 마트=0' (쉼표 구분)"
              >
                <input
                  value={(editing.conditions?.comparisons ?? []).join(", ")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      conditions: parseConditionString(e.target.value),
                    })
                  }
                  className={`${adminInputClass()} font-mono text-xs`}
                  placeholder="층<3, 마트=0"
                />
              </Field>

              <Field label="메인 내용">
                <textarea
                  value={editing.text}
                  onChange={(e) =>
                    setEditing({ ...editing, text: e.target.value })
                  }
                  className={`${adminInputClass()} h-24 resize-none`}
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

          {/* 노드 단위 배경 자료 — 향후 backgroundId 매니페스트 연동에 사용 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">배경 미리보기 (참고용)</CardTitle>
            </CardHeader>
            <CardContent>
              <ImagePicker
                value={undefined}
                onChange={() => {
                  /* TODO: 노드별 backgroundUrl 추가 시 연동 */
                }}
                label={`'${editing.backgroundId}' 배경`}
                assetKind="background"
                suggestedPrompt={`Visual novel background, '${editing.backgroundId}', painterly anime, mobile portrait, no text`}
                defaultAspect="9:16"
              />
              <p className="text-[11px] text-slate-500 mt-2">
                현재는 backgroundId 문자열로 자동 매칭되며, 노드별 직접 지정은
                다음 버전에서 지원 예정.
              </p>
            </CardContent>
          </Card>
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
            className={adminInputClass()}
          />
        </Field>
        <Field label="타겟 노드 ID">
          <input
            value={choice.targetNodeId}
            onChange={(e) =>
              onChange({ ...choice, targetNodeId: e.target.value })
            }
            className={`${adminInputClass()} font-mono text-xs`}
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
            className={adminInputClass()}
          />
        </Field>
      </div>
      <Field
        label="아이템 및 스탯 변동"
        hint="예: '밧줄+1, HP-1' (쉼표 구분, 부호 필수)"
      >
        <input
          defaultValue={mutationStr}
          onBlur={(e) => {
            const m = parseMutations(e.target.value);
            onChange({
              ...choice,
              mutations: Object.keys(m).length ? m : undefined,
            });
          }}
          className={`${adminInputClass()} font-mono text-xs`}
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

function emptyNode(): StoryNode {
  return {
    nodeId: "NEW_NODE_001",
    backgroundId: "고양이별_도시",
    text: "여기에 내용을 입력하세요.",
    speakerId: undefined,
    choices: [{ label: "로비로 가기", targetNodeId: "LOBBY" }],
  };
}
