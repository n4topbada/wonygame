"use client";

import React, { useEffect, useRef, useState } from "react";
import { useGameStore } from "@/core/store/useGameStore";
import {
  getNodeData,
  getCharacter,
  getPlanetByNodeId,
  getBackgroundUrl,
} from "@/core/parser/simulationData";
import { evaluateCondition } from "@/core/parser/conditionParser";
import { motion, AnimatePresence } from "framer-motion";
import { Settings } from "lucide-react";
import HeartsHUD from "./exploration/HeartsHUD";
import InventoryDialog from "./exploration/InventoryDialog";
import { ChoiceAction } from "@/core/types/schema";
import { cn } from "@/lib/utils";

interface ChatLine {
  id: string;
  speakerId?: string;
  text: string;
}

/**
 * 탐험/대화 씬 (explorer.png 매칭).
 * - 상단: "행성이름 (챕터이름)" + 설정 톱니바퀴
 * - 중앙: 메신저 형태의 채팅 버블 (좌측 화자 아바타 + 메시지 누적)
 * - 하단: 선택지 버튼 영역 (최대 3개) + HP 하트 + 가방 / 로비 버튼
 * - 가방 클릭 시 InventoryDialog 오버레이
 */
export default function ExplorationScene() {
  const player = useGameStore((s) => s.player);
  const nodeId = useGameStore((s) => s.navigation.currentNodeId);
  const overrides = useGameStore((s) => s.storyNodes);
  const planetOverrides = useGameStore((s) => s.planets);
  const characterOverrides = useGameStore((s) => s.characters);
  const setCurrentNodeId = useGameStore((s) => s.setCurrentNodeId);
  const addItem = useGameStore((s) => s.addItem);
  const updateHP = useGameStore((s) => s.updateHP);
  const setIsInventoryOpen = useGameStore((s) => s.setIsInventoryOpen);
  const setIsSettingsOpen = useGameStore((s) => s.setIsSettingsOpen);
  const pushLog = useGameStore((s) => s.pushLog);
  const unlockCharacter = useGameStore((s) => s.unlockCharacter);

  const nodeData = getNodeData(nodeId, overrides);
  const planet = getPlanetByNodeId(nodeId, planetOverrides);
  const backgroundUrl = getBackgroundUrl(nodeData?.backgroundId);

  const [chatLog, setChatLog] = useState<ChatLine[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 새 노드가 들어오면 채팅 로그에 라인 추가 + 화자 도감 해금 + log push
  useEffect(() => {
    if (!nodeData) return;
    setChatLog((prev) => [
      ...prev,
      {
        id: `${nodeData.nodeId}-${prev.length}`,
        speakerId: nodeData.speakerId,
        text: nodeData.text,
      },
    ]);
    if (nodeData.speakerId) {
      unlockCharacter(nodeData.speakerId);
    }
    pushLog({
      id: `${nodeData.nodeId}-${Date.now()}`,
      chapterTitle: planet?.name ?? "기록",
      summary: nodeData.text.slice(0, 30),
      speakerId: nodeData.speakerId,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatLog]);

  if (!nodeData) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-6 text-center gap-4">
        <p className="text-slate-700">노드를 찾을 수 없습니다: {nodeId}</p>
        <button
          onClick={() => setCurrentNodeId("LOBBY")}
          className="rounded-xl bg-lime-400 px-4 py-2 font-bold text-slate-900 shadow"
        >
          로비로 돌아가기
        </button>
      </div>
    );
  }

  const handleChoice = (choice: ChoiceAction) => {
    if (choice.mutations) {
      Object.entries(choice.mutations).forEach(([key, val]) => {
        if (key === "HP") updateHP(val as number);
        else addItem(key, val as number);
      });
    }
    if (choice.targetNodeId === "LOBBY") {
      setChatLog([]);
    }
    setCurrentNodeId(choice.targetNodeId);
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-50 overflow-hidden">
      {/* 배경 이미지 (있으면) — 채팅/HUD 가 떠있는 형태 */}
      {backgroundUrl && (
        <div className="pointer-events-none absolute inset-0 z-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={backgroundUrl}
            alt={nodeData.backgroundId}
            className="size-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/0 via-white/40 to-white/85" />
        </div>
      )}

      {/* 상단 헤더: 행성+챕터 이름 */}
      <div className="relative z-10 px-3 pt-3">
        <div className="flex items-center justify-between rounded-2xl bg-white/95 backdrop-blur px-4 py-3 ring-1 ring-slate-200 shadow-sm">
          <div className="min-w-0">
            <h1 className="font-bold text-base text-slate-800 truncate">
              {planet?.name ?? "탐험"}
              <span className="text-slate-500 font-medium text-sm ml-1">
                ({planet?.chapterTitle ?? nodeData.backgroundId})
              </span>
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="설정"
            className="rounded-xl bg-white p-2 ring-1 ring-slate-200 hover:bg-slate-50 active:bg-slate-100 transition"
          >
            <Settings className="size-5 text-slate-700" />
          </button>
        </div>
      </div>

      {/* 채팅(대사) 영역 */}
      <div
        ref={scrollRef}
        className="relative z-10 flex-1 overflow-y-auto p-3 space-y-2 min-h-0"
      >
        <AnimatePresence initial={false}>
          {chatLog.map((line) => (
            <ChatBubble
              key={line.id}
              line={line}
              characterOverrides={characterOverrides}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* 선택지 영역 */}
      <div className="relative z-10 px-3 space-y-1.5">
        {nodeData.choices.map((c, i) => {
          const conditionsOk = evaluateCondition(
            nodeData.conditions,
            player.inventory,
          );
          const requirementsOk =
            !c.requireItems ||
            c.requireItems.every((r) => (player.inventory[r] || 0) > 0);
          const disabled = !conditionsOk || !requirementsOk;
          return (
            <motion.button
              key={i}
              whileTap={!disabled ? { scale: 0.98 } : undefined}
              onClick={() => !disabled && handleChoice(c)}
              disabled={disabled}
              className={cn(
                "w-full text-left rounded-2xl px-4 py-3 text-sm font-medium ring-1 transition",
                disabled
                  ? "bg-slate-100 text-slate-400 ring-slate-200 cursor-not-allowed"
                  : c.usage
                    ? "bg-amber-50 text-amber-900 ring-amber-300 hover:bg-amber-100"
                    : "bg-white text-slate-800 ring-slate-200 hover:bg-slate-50",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate">{c.label}</span>
                {c.usage && (
                  <span className="text-[11px] tabular-nums text-amber-700">
                    ({c.usage.current}/{c.usage.max})
                  </span>
                )}
                {!c.usage && c.probability != null && (
                  <span className="text-[11px] tabular-nums text-slate-500">
                    {c.probability}%
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* 하단 액션 바: 하트 + 가방 + 로비 */}
      <div className="relative z-10 mt-3 px-3 pb-3 flex items-center justify-between gap-2 border-t border-slate-200 pt-3 bg-white/85 backdrop-blur">
        <HeartsHUD />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsInventoryOpen(true)}
            className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
          >
            가방(아이템)
          </button>
          <button
            onClick={() => {
              setChatLog([]);
              setCurrentNodeId("LOBBY");
            }}
            className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
          >
            로비
          </button>
        </div>
      </div>

      <InventoryDialog />
    </div>
  );
}

function ChatBubble({
  line,
  characterOverrides,
}: {
  line: ChatLine;
  characterOverrides: Record<string, import("@/core/types/schema").CharacterData>;
}) {
  const ch = getCharacter(line.speakerId, characterOverrides);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-start gap-2"
    >
      {ch ? (
        <>
          <div className="size-9 shrink-0 rounded-full ring-2 ring-white grid place-items-center text-sm font-bold text-white shadow overflow-hidden">
            {ch.portraitUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={ch.portraitUrl}
                alt={ch.name}
                className="size-full object-cover"
                draggable={false}
              />
            ) : (
              <div
                className="size-full grid place-items-center"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${ch.color}, #1e293b)`,
                }}
              >
                {ch.name.slice(0, 1)}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <span className="text-[11px] font-semibold text-slate-500">
              {ch.name}
            </span>
            <div className="rounded-2xl rounded-tl-sm bg-white/95 backdrop-blur px-3 py-2 ring-1 ring-slate-200 shadow-sm text-sm text-slate-800 leading-relaxed">
              {line.text}
            </div>
          </div>
        </>
      ) : (
        // 화자가 없는 경우 = 지문/내레이션 (가운데 정렬)
        <div className="w-full text-center text-xs text-slate-700 italic py-1 px-3 rounded-lg bg-white/80 backdrop-blur">
          {line.text}
        </div>
      )}
    </motion.div>
  );
}
