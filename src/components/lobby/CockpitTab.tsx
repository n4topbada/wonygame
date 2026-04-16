"use client";

import { useGameStore } from "@/core/store/useGameStore";
import { mergedPlanets, getPlanet } from "@/core/parser/simulationData";
import PlanetIcon from "./PlanetIcon";
import { Settings, Lock, Check } from "lucide-react";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";

/**
 * 우주선 조종실 (lobby.png 매칭).
 * - 어두운 우주 배경 + 둥근 창 안에 별/파티클
 * - 가운데에 콘솔(panel) 위 행성 카루셀(3개)
 * - 선택된 행성 정보 + "{행성}으로 출발" 큰 라임 버튼
 */
export default function CockpitTab() {
  const setIsSettingsOpen = useGameStore((s) => s.setIsSettingsOpen);
  const setCurrentNodeId = useGameStore((s) => s.setCurrentNodeId);
  const setPlanet = useGameStore((s) => s.setPlanet);
  const currentPlanet = useGameStore((s) => s.navigation.currentPlanet);
  const unlocked = useGameStore((s) => s.navigation.unlockedPlanets);
  const planetOverrides = useGameStore((s) => s.planets);

  const planets = useMemo(
    () => mergedPlanets(planetOverrides),
    [planetOverrides],
  );

  const [focusId, setFocusId] = useState<string>(currentPlanet);
  const focused = getPlanet(focusId, planetOverrides) ?? planets[0];

  const handleDepart = () => {
    if (!unlocked.includes(focused.id)) return;
    setPlanet(focused.id);
    setCurrentNodeId(focused.startNodeId);
  };

  return (
    <div className="relative flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_top,_#1e1b4b_0%,_#0b0f2a_60%,_#020617_100%)]">
      {/* ─── 별 파티클 ─── */}
      <Stars />

      {/* ─── 상단 타이틀 (조종실 헤더) ─── */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-4">
        <h2 className="text-white/90 text-sm font-bold tracking-widest drop-shadow">
          우주선이름 조종실
        </h2>
        <button
          onClick={() => setIsSettingsOpen(true)}
          aria-label="설정"
          className="rounded-xl bg-white/90 p-2 ring-1 ring-white/40 hover:bg-white transition"
        >
          <Settings className="size-4 text-slate-700" />
        </button>
      </div>

      {/* ─── 둥근 코크핏 창 ─── */}
      <div className="relative z-10 mx-auto mt-3 h-[58%] w-[88%] rounded-[42%/35%] border-[6px] border-cyan-300/30 bg-gradient-to-b from-cyan-200/10 via-indigo-300/10 to-slate-800/40 p-3 shadow-[inset_0_0_40px_rgba(125,211,252,0.25)]">
        {/* 콘솔 위에 떠있는 행성들 */}
        <div className="flex h-full items-center justify-center">
          <div className="grid grid-cols-3 gap-3 px-2">
            {planets.map((p) => {
              const isUnlocked = unlocked.includes(p.id);
              const isFocused = p.id === focusId;
              return (
                <motion.button
                  key={p.id}
                  onClick={() => isUnlocked && setFocusId(p.id)}
                  whileTap={{ scale: 0.95 }}
                  className="flex flex-col items-center gap-1 outline-none"
                >
                  <motion.div
                    animate={{
                      y: isFocused ? -4 : 0,
                      scale: isFocused ? 1.05 : 0.92,
                    }}
                    transition={{ type: "spring", stiffness: 220, damping: 18 }}
                    className={`relative rounded-full ${
                      isFocused
                        ? "drop-shadow-[0_0_12px_rgba(190,242,100,0.6)]"
                        : ""
                    }`}
                  >
                    <PlanetIcon planet={p} size={64} locked={!isUnlocked} />
                    {!isUnlocked && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Lock className="size-5 text-white drop-shadow" />
                      </div>
                    )}
                  </motion.div>
                  <span
                    className={`text-[10px] font-semibold leading-tight text-center ${
                      isFocused ? "text-lime-200" : "text-white/70"
                    }`}
                  >
                    {p.name}
                  </span>
                  <PlanetStatusBadge unlocked={isUnlocked} />
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── 콘솔 컨트롤 패널 (계기판) ─── */}
      <div className="relative z-10 mx-auto mt-3 h-16 w-[92%] rounded-2xl bg-gradient-to-b from-cyan-200/30 to-indigo-300/20 ring-1 ring-cyan-200/40 p-2 grid grid-cols-6 gap-1.5">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="rounded-md bg-white/15 ring-1 ring-white/20 backdrop-blur-sm"
          />
        ))}
      </div>

      {/* ─── 출발 버튼 ─── */}
      <div className="relative z-10 mt-3 px-4 pb-3 flex justify-end">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleDepart}
          disabled={!unlocked.includes(focused.id)}
          className="rounded-full bg-lime-400 px-5 py-3 text-sm font-bold text-slate-900 shadow-[0_4px_0_0_rgba(132,204,22,0.7)] disabled:opacity-50 disabled:shadow-none flex items-center gap-1.5"
        >
          <span aria-hidden>▶</span>
          {focused.name}(으)로 출발
        </motion.button>
      </div>
    </div>
  );
}

function PlanetStatusBadge({ unlocked }: { unlocked: boolean }) {
  if (!unlocked) {
    return (
      <span className="mt-0.5 inline-flex items-center gap-0.5 rounded-full bg-slate-800/70 px-1.5 py-[1px] text-[8px] text-slate-300 ring-1 ring-white/10">
        <Lock className="size-2" /> 잠김
      </span>
    );
  }
  return (
    <span className="mt-0.5 inline-flex items-center gap-0.5 rounded-full bg-lime-500/20 px-1.5 py-[1px] text-[8px] text-lime-200 ring-1 ring-lime-300/40">
      <Check className="size-2" /> 진입
    </span>
  );
}

/** 코크핏 배경의 작은 별 파티클 */
function Stars() {
  // 결정적 좌표 (SSR/CSR mismatch 방지) - 단순 의사난수 시드
  const stars = Array.from({ length: 40 }).map((_, i) => {
    const x = (i * 37) % 100;
    const y = (i * 53) % 100;
    const o = 0.3 + ((i * 17) % 70) / 100;
    const s = 0.6 + ((i * 7) % 12) / 10;
    return { x, y, o, s };
  });
  return (
    <div className="pointer-events-none absolute inset-0 z-0">
      {stars.map((st, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `${st.x}%`,
            top: `${st.y}%`,
            opacity: st.o,
            width: st.s,
            height: st.s,
          }}
          className="rounded-full bg-white shadow-[0_0_4px_rgba(255,255,255,0.8)]"
        />
      ))}
    </div>
  );
}
