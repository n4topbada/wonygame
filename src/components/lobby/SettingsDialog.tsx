"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useGameStore } from "@/core/store/useGameStore";

const LANGS: { code: string; label: string }[] = [
  { code: "ko", label: "한국어" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "zh", label: "中文" },
];

/**
 * 텍스트 속도 / 볼륨 / 언어를 토글하는 모달.
 * 설계 문서(visual_novel_design_document.md §2-2) 의 settings 스키마와 1:1 대응.
 */
export default function SettingsDialog() {
  const { settings, ui, setSettings, setIsSettingsOpen, resetGame } =
    useGameStore();

  return (
    <Dialog
      open={ui.isSettingsOpen}
      onOpenChange={(o) => setIsSettingsOpen(o)}
    >
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-base">설정</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <SliderRow
            label="텍스트 속도"
            value={settings.textSpeed}
            min={0.5}
            max={5}
            step={0.5}
            display={`${settings.textSpeed.toFixed(1)}x`}
            onChange={(v) => setSettings({ textSpeed: v })}
          />
          <SliderRow
            label="배경음(BGM)"
            value={settings.bgmVolume}
            min={0}
            max={1}
            step={0.1}
            display={`${Math.round(settings.bgmVolume * 100)}%`}
            onChange={(v) => setSettings({ bgmVolume: v })}
          />
          <SliderRow
            label="효과음(SFX)"
            value={settings.sfxVolume}
            min={0}
            max={1}
            step={0.1}
            display={`${Math.round(settings.sfxVolume * 100)}%`}
            onChange={(v) => setSettings({ sfxVolume: v })}
          />

          <div>
            <p className="text-xs font-semibold text-slate-500 mb-1">언어</p>
            <div className="grid grid-cols-4 gap-1.5">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setSettings({ language: l.code })}
                  className={`h-8 rounded-md text-xs font-medium ring-1 transition ${
                    settings.language === l.code
                      ? "bg-lime-300 ring-lime-400 text-slate-900"
                      : "bg-white ring-slate-300 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <span className="text-xs text-slate-500">세이브 데이터 초기화</span>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                if (confirm("정말 모든 진행을 초기화하시겠습니까?")) {
                  resetGame();
                  setIsSettingsOpen(false);
                }
              }}
            >
              리셋
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-slate-500">{label}</span>
        <span className="text-xs tabular-nums text-slate-700">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-lime-500"
      />
    </div>
  );
}
