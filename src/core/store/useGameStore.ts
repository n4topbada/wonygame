import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  GlobalGameState,
  LobbyTab,
  LogEntry,
  StoryNode,
} from "../types/schema";

interface GameStore extends GlobalGameState {
  // ─── Player ─────────────────────────────────
  updateHP: (delta: number) => void;
  addItem: (itemId: string, amount: number) => void;
  setFlag: (flagKey: string, value: boolean | number) => void;

  // ─── Navigation ─────────────────────────────
  setCurrentNodeId: (nodeId: string) => void;
  setLobbyTab: (tab: LobbyTab) => void;
  setSelectedPlanet: (planetId: string | null) => void;
  unlockPlanet: (planetId: string) => void;
  setPlanet: (planetId: string) => void;

  // ─── Encyclopedia ───────────────────────────
  unlockCharacter: (characterId: string) => void;

  // ─── Log ────────────────────────────────────
  pushLog: (entry: Omit<LogEntry, "timestamp">) => void;

  // ─── UI Toggles ─────────────────────────────
  setIsAdminOpen: (v: boolean) => void;
  setIsSettingsOpen: (v: boolean) => void;
  setIsInventoryOpen: (v: boolean) => void;

  // ─── Settings ───────────────────────────────
  setSettings: (patch: Partial<GlobalGameState["settings"]>) => void;

  // ─── Admin / Runtime Story Node Overrides ───
  upsertStoryNode: (node: StoryNode) => void;
  removeStoryNode: (nodeId: string) => void;

  // ─── Reset ──────────────────────────────────
  resetGame: () => void;
}

const initialState: GlobalGameState = {
  player: {
    hp: 3,
    inventory: { 밧줄: 1, 수면제: 1 },
    flags: {},
  },
  navigation: {
    unlockedPlanets: ["P_CAT_STAR", "P_CARBOSE", "P_KEPLER_186F"],
    currentPlanet: "P_KEPLER_186F",
    currentNodeId: "LOBBY",
    lobbyTab: "home",
    selectedPlanetId: null,
  },
  encyclopedia: {
    unlockedCharacters: ["CH_HEYNE", "CH_DIRECTOR", "CH_LUKE"],
    affectionLevels: {},
  },
  log: [],
  settings: {
    textSpeed: 1.0,
    bgmVolume: 1.0,
    sfxVolume: 1.0,
    language: "ko",
  },
  ui: {
    isAdminOpen: false,
    isSettingsOpen: false,
    isInventoryOpen: false,
  },
  storyNodes: {},
};

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      ...initialState,

      // ─── Player ─────────────────────────────
      updateHP: (delta) =>
        set((s) => ({
          player: {
            ...s.player,
            hp: Math.max(0, Math.min(3, s.player.hp + delta)),
          },
        })),

      addItem: (itemId, amount) =>
        set((s) => {
          const cur = s.player.inventory[itemId] || 0;
          const next = cur + amount;
          const inv = { ...s.player.inventory };
          if (next <= 0) delete inv[itemId];
          else inv[itemId] = next;
          return { player: { ...s.player, inventory: inv } };
        }),

      setFlag: (flagKey, value) =>
        set((s) => ({
          player: {
            ...s.player,
            flags: { ...s.player.flags, [flagKey]: value },
          },
        })),

      // ─── Navigation ─────────────────────────
      setCurrentNodeId: (nodeId) =>
        set((s) => ({ navigation: { ...s.navigation, currentNodeId: nodeId } })),

      setLobbyTab: (tab) =>
        set((s) => ({
          navigation: { ...s.navigation, lobbyTab: tab, selectedPlanetId: null },
        })),

      setSelectedPlanet: (planetId) =>
        set((s) => ({
          navigation: { ...s.navigation, selectedPlanetId: planetId },
        })),

      unlockPlanet: (planetId) =>
        set((s) => ({
          navigation: {
            ...s.navigation,
            unlockedPlanets: s.navigation.unlockedPlanets.includes(planetId)
              ? s.navigation.unlockedPlanets
              : [...s.navigation.unlockedPlanets, planetId],
          },
        })),

      setPlanet: (planetId) =>
        set((s) => ({ navigation: { ...s.navigation, currentPlanet: planetId } })),

      // ─── Encyclopedia ───────────────────────
      unlockCharacter: (characterId) =>
        set((s) => ({
          encyclopedia: {
            ...s.encyclopedia,
            unlockedCharacters: s.encyclopedia.unlockedCharacters.includes(
              characterId,
            )
              ? s.encyclopedia.unlockedCharacters
              : [...s.encyclopedia.unlockedCharacters, characterId],
          },
        })),

      // ─── Log ────────────────────────────────
      pushLog: (entry) =>
        set((s) => ({
          log: [...s.log, { ...entry, timestamp: Date.now() }].slice(-100),
        })),

      // ─── UI Toggles ─────────────────────────
      setIsAdminOpen: (v) => set((s) => ({ ui: { ...s.ui, isAdminOpen: v } })),
      setIsSettingsOpen: (v) =>
        set((s) => ({ ui: { ...s.ui, isSettingsOpen: v } })),
      setIsInventoryOpen: (v) =>
        set((s) => ({ ui: { ...s.ui, isInventoryOpen: v } })),

      // ─── Settings ───────────────────────────
      setSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      // ─── Story Node Overrides ───────────────
      upsertStoryNode: (node) =>
        set((s) => ({
          storyNodes: { ...s.storyNodes, [node.nodeId]: node },
        })),

      removeStoryNode: (nodeId) =>
        set((s) => {
          const next = { ...s.storyNodes };
          delete next[nodeId];
          return { storyNodes: next };
        }),

      // ─── Reset ──────────────────────────────
      resetGame: () => set(initialState),
    }),
    {
      name: "wony-vn-save",
      // 노드 오버라이드는 Admin 전용 휘발 데이터로 두고 싶으면 partialize 사용 가능
    },
  ),
);
