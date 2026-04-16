"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Wand2, X } from "lucide-react";

/**
 * Gemini 이미지 생성 패널.
 * - 프롬프트 입력 + aspect ratio 토글 + 생성 버튼
 * - 결과 dataUrl 미리보기 → onAccept(dataUrl) 로 부모 (ImagePicker / 에셋 라이브러리) 에 전달
 *
 * /api/admin/generate-image 호출.
 */
export default function AIImageGenerator({
  initialPrompt = "",
  defaultAspect = "1:1",
  onAccept,
  onClose,
}: {
  initialPrompt?: string;
  defaultAspect?: string;
  onAccept: (dataUrl: string, prompt: string) => void;
  onClose?: () => void;
}) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [aspect, setAspect] = useState(defaultAspect);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const ASPECTS = ["1:1", "9:16", "16:9", "4:3", "3:4"];

  const generate = async () => {
    if (!prompt.trim()) return;
    setBusy(true);
    setError(null);
    setPreview(null);
    try {
      const res = await fetch("/api/admin/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, aspectRatio: aspect, imageSize: "1K" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Unknown error");
      setPreview(json.dataUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-indigo-900 flex items-center gap-1.5">
          <Wand2 className="size-4" /> Gemini 이미지 생성
        </h4>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded p-1 text-slate-500 hover:bg-white"
            aria-label="닫기"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="예: 'Cozy stylized cartoon planet with cyan ring, soft pastel violet gradient, painterly anime, isolated centered, no text'"
        className="w-full h-20 resize-none rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono bg-white"
      />

      <div className="flex items-center gap-2 flex-wrap">
        {ASPECTS.map((a) => (
          <button
            key={a}
            onClick={() => setAspect(a)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-mono ${
              aspect === a
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-700 ring-1 ring-slate-300"
            }`}
          >
            {a}
          </button>
        ))}
        <Button
          size="sm"
          onClick={generate}
          disabled={busy || !prompt.trim()}
          className="ml-auto bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          {busy ? (
            <>
              <Loader2 className="size-3.5 animate-spin" /> 생성 중…
            </>
          ) : (
            <>
              <Wand2 className="size-3.5" /> 생성
            </>
          )}
        </Button>
      </div>

      {error && (
        <p className="text-[11px] text-rose-700 bg-rose-50 ring-1 ring-rose-200 rounded p-2">
          {error}
        </p>
      )}

      {preview && (
        <div className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="AI 생성 미리보기"
            className="w-full max-h-72 object-contain rounded-lg ring-1 ring-slate-300 bg-white"
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setPreview(null)}>
              버리기
            </Button>
            <Button
              size="sm"
              onClick={() => onAccept(preview, prompt)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              사용하기
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
