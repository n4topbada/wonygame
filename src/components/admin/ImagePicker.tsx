"use client";

import { useState } from "react";
import { useGameStore } from "@/core/store/useGameStore";
import { Button } from "@/components/ui/button";
import AIImageGenerator from "./AIImageGenerator";
import { Image as ImageIcon, Library, Upload, Wand2, Trash2 } from "lucide-react";
import { AssetEntry, AssetKind } from "@/core/types/schema";

/**
 * 통합 이미지 픽커.
 * 노출되는 모드:
 *  - none      : 현재 미리보기 + "라이브러리에서 선택 / 업로드 / AI 생성" 3개 버튼
 *  - library   : 저장된 assets 목록에서 선택
 *  - upload    : 파일 업로드 (placeholder API → dataUrl 보존)
 *  - generate  : AIImageGenerator 마운트
 *
 * onChange 는 새 URL 을 부모로 전달. 부모는 캐릭터/행성/노드 필드에 반영.
 * suggestedPrompt 와 assetKind 는 라이브러리 필터 + AI 시작값으로 사용.
 */
export default function ImagePicker({
  value,
  onChange,
  label = "이미지",
  assetKind,
  suggestedPrompt = "",
  defaultAspect = "1:1",
}: {
  value?: string;
  onChange: (url: string | undefined) => void;
  label?: string;
  assetKind?: AssetKind;
  suggestedPrompt?: string;
  defaultAspect?: string;
}) {
  const assets = useGameStore((s) => s.assets);
  const upsertAsset = useGameStore((s) => s.upsertAsset);

  const [mode, setMode] = useState<"none" | "library" | "upload" | "generate">(
    "none",
  );

  const filtered = assetKind
    ? assets.filter((a) => a.kind === assetKind)
    : assets;

  // ── 업로드 핸들러 ──
  const handleFile = async (f: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const asset: AssetEntry = {
        id: `asset_${Date.now()}`,
        name: f.name,
        kind: assetKind ?? "misc",
        url: dataUrl,
        source: "uploaded",
        createdAt: Date.now(),
      };
      upsertAsset(asset);
      onChange(dataUrl);
      setMode("none");
    };
    reader.readAsDataURL(f);
  };

  return (
    <div className="space-y-2">
      <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
        {label}
      </div>

      {/* 미리보기 */}
      <div className="flex items-start gap-3">
        <div className="size-24 rounded-lg ring-1 ring-slate-300 bg-slate-100 grid place-items-center overflow-hidden shrink-0">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={label}
              className="size-full object-cover"
            />
          ) : (
            <ImageIcon className="size-8 text-slate-400" />
          )}
        </div>

        <div className="flex-1 grid grid-cols-3 gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setMode("library")}
          >
            <Library className="size-3.5" /> 라이브러리
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setMode("upload")}
          >
            <Upload className="size-3.5" /> 업로드
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setMode("generate")}
          >
            <Wand2 className="size-3.5" /> AI 생성
          </Button>
          {value && (
            <Button
              size="sm"
              variant="destructive"
              className="col-span-3"
              onClick={() => onChange(undefined)}
            >
              <Trash2 className="size-3.5" /> 이미지 제거
            </Button>
          )}
        </div>
      </div>

      {/* 모드별 패널 */}
      {mode === "library" && (
        <div className="rounded-lg border border-slate-200 bg-white p-2">
          {filtered.length === 0 ? (
            <p className="text-xs text-slate-500 italic p-2">
              {assetKind
                ? `'${assetKind}' 종류의 에셋이 없습니다. 에셋 탭에서 등록하세요.`
                : "에셋이 없습니다. 에셋 탭에서 등록하세요."}
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-1.5 max-h-48 overflow-y-auto">
              {filtered.map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    onChange(a.url);
                    setMode("none");
                  }}
                  className={`relative aspect-square rounded-lg ring-1 ${
                    a.url === value
                      ? "ring-emerald-500 ring-2"
                      : "ring-slate-200"
                  } overflow-hidden hover:ring-indigo-500`}
                  title={a.name}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={a.url}
                    alt={a.name}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
          <div className="flex justify-end mt-2">
            <Button size="sm" variant="ghost" onClick={() => setMode("none")}>
              취소
            </Button>
          </div>
        </div>
      )}

      {mode === "upload" && (
        <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
            className="block w-full text-xs file:mr-2 file:rounded file:border file:border-slate-300 file:bg-white file:px-2 file:py-1 file:text-xs file:font-medium hover:file:bg-slate-50"
          />
          <p className="text-[11px] text-slate-500">
            업로드 시 자동으로 라이브러리에 등록됩니다 (현재는 브라우저 메모리 보존).
          </p>
          <div className="flex justify-end">
            <Button size="sm" variant="ghost" onClick={() => setMode("none")}>
              취소
            </Button>
          </div>
        </div>
      )}

      {mode === "generate" && (
        <AIImageGenerator
          initialPrompt={suggestedPrompt}
          defaultAspect={defaultAspect}
          onAccept={(dataUrl, prompt) => {
            const asset: AssetEntry = {
              id: `asset_${Date.now()}`,
              name: prompt.slice(0, 30),
              kind: assetKind ?? "misc",
              url: dataUrl,
              prompt,
              source: "generated",
              createdAt: Date.now(),
            };
            upsertAsset(asset);
            onChange(dataUrl);
            setMode("none");
          }}
          onClose={() => setMode("none")}
        />
      )}
    </div>
  );
}
