"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGameStore } from "@/core/store/useGameStore";
import { AssetEntry, AssetKind } from "@/core/types/schema";
import { Trash2, Wand2, Upload, Image as ImageIcon, Filter } from "lucide-react";
import AIImageGenerator from "./AIImageGenerator";
import Field, { adminInputClass } from "./Field";

const KIND_LABEL: Record<AssetKind, string> = {
  planet: "행성",
  character: "캐릭터",
  background: "배경",
  ui: "UI",
  logo: "로고",
  concept: "컨셉",
  misc: "기타",
};

const KINDS: AssetKind[] = [
  "planet",
  "character",
  "background",
  "ui",
  "logo",
  "concept",
  "misc",
];

/**
 * 에셋 라이브러리.
 * - 좌측 카테고리 필터
 * - 메인 그리드: 모든 자산 (uploaded / generated / seed)
 * - 상단 액션: AI 생성 / 파일 업로드
 *
 * 모든 자산은 zustand.assets 에 보존 → ImagePicker 가 곧바로 라이브러리에서 선택 가능.
 */
export default function AssetLibrary() {
  const assets = useGameStore((s) => s.assets);
  const upsertAsset = useGameStore((s) => s.upsertAsset);
  const removeAsset = useGameStore((s) => s.removeAsset);

  const [filter, setFilter] = useState<AssetKind | "all">("all");
  const [showGen, setShowGen] = useState(false);
  const [newKind, setNewKind] = useState<AssetKind>("background");
  const [newName, setNewName] = useState("");

  const filtered = useMemo(
    () => (filter === "all" ? assets : assets.filter((a) => a.kind === filter)),
    [assets, filter],
  );

  const handleFile = (f: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      upsertAsset({
        id: `asset_${Date.now()}`,
        name: newName || f.name,
        kind: newKind,
        url: reader.result as string,
        source: "uploaded",
        createdAt: Date.now(),
      });
      setNewName("");
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="grid grid-cols-[200px_1fr] h-full overflow-hidden">
      {/* 좌측 필터 */}
      <aside className="bg-white border-r border-slate-200 p-3 space-y-1">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 px-1 mb-1">
          <Filter className="size-3" /> 카테고리
        </div>
        <button
          onClick={() => setFilter("all")}
          className={`w-full text-left px-3 py-1.5 rounded-lg text-sm ${
            filter === "all"
              ? "bg-indigo-600 text-white"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          전체 ({assets.length})
        </button>
        {KINDS.map((k) => {
          const count = assets.filter((a) => a.kind === k).length;
          return (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-sm ${
                filter === k
                  ? "bg-indigo-600 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {KIND_LABEL[k]} ({count})
            </button>
          );
        })}
      </aside>

      {/* 메인 */}
      <main className="overflow-y-auto p-5 min-h-0 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">에셋 라이브러리</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              여기 등록된 이미지는 캐릭터/행성/노드의 이미지 픽커에서 즉시
              선택할 수 있습니다.
            </p>
          </div>
        </div>

        {/* 새로 추가 카드 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">새 에셋 추가</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-[120px_1fr] gap-3">
              <Field label="카테고리">
                <select
                  value={newKind}
                  onChange={(e) => setNewKind(e.target.value as AssetKind)}
                  className={adminInputClass()}
                >
                  {KINDS.map((k) => (
                    <option key={k} value={k}>
                      {KIND_LABEL[k]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="이름 (선택)">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className={adminInputClass()}
                  placeholder="예: '고양이별 야경 v2'"
                />
              </Field>
            </div>

            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowGen((v) => !v)}
              >
                <Wand2 className="size-3.5" /> AI 생성 {showGen ? "닫기" : ""}
              </Button>
              <label className="inline-flex items-center gap-1 cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50">
                <Upload className="size-3.5" /> 파일 업로드
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                />
              </label>
            </div>

            {showGen && (
              <AIImageGenerator
                defaultAspect={
                  newKind === "background"
                    ? "9:16"
                    : newKind === "ui" || newKind === "logo"
                      ? "16:9"
                      : "1:1"
                }
                onAccept={(dataUrl, prompt) => {
                  upsertAsset({
                    id: `asset_${Date.now()}`,
                    name: newName || prompt.slice(0, 30),
                    kind: newKind,
                    url: dataUrl,
                    prompt,
                    source: "generated",
                    createdAt: Date.now(),
                  });
                  setNewName("");
                  setShowGen(false);
                }}
                onClose={() => setShowGen(false)}
              />
            )}
          </CardContent>
        </Card>

        {/* 그리드 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {filter === "all" ? "전체 자산" : KIND_LABEL[filter]} (
              {filtered.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filtered.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <ImageIcon className="size-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">자산이 없습니다.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                {filtered.map((a) => (
                  <AssetCard key={a.id} asset={a} onRemove={removeAsset} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function AssetCard({
  asset,
  onRemove,
}: {
  asset: AssetEntry;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="group relative rounded-lg ring-1 ring-slate-200 overflow-hidden bg-slate-50">
      <div className="aspect-square w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset.url}
          alt={asset.name}
          className="size-full object-cover"
        />
      </div>
      <div className="p-2">
        <div className="text-xs font-semibold text-slate-800 truncate">
          {asset.name}
        </div>
        <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
          <span className="rounded bg-slate-200 text-slate-700 px-1">
            {KIND_LABEL[asset.kind]}
          </span>
          <span className="rounded bg-indigo-100 text-indigo-700 px-1">
            {asset.source}
          </span>
        </div>
      </div>
      <button
        onClick={() => {
          if (confirm(`'${asset.name}' 을(를) 라이브러리에서 제거하시겠습니까?`))
            onRemove(asset.id);
        }}
        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition rounded-full bg-white/90 p-1 ring-1 ring-slate-300 text-rose-500"
        title="제거"
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );
}
