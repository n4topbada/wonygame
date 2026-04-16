import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  AdminTab,
  AssetEntry,
  CharacterData,
  GlobalGameState,
  LobbyTab,
  LogEntry,
  PlanetData,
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
  setAdminTab: (tab: AdminTab) => void;

  // ─── Settings ───────────────────────────────
  setSettings: (patch: Partial<GlobalGameState["settings"]>) => void;

  // ─── Admin / Runtime CRUD ───────────────────
  upsertStoryNode: (node: StoryNode) => void;
  removeStoryNode: (nodeId: string) => void;
  upsertCharacter: (ch: CharacterData) => void;
  removeCharacter: (id: string) => void;
  upsertPlanet: (p: PlanetData) => void;
  removePlanet: (id: string) => void;
  upsertAsset: (a: AssetEntry) => void;
  removeAsset: (id: string) => void;
  /** 매니페스트에 있는데 라이브러리에 없는 자산만 seed 로 추가 (idempotent). */
  seedAssetsFromManifest: (entries: AssetEntry[]) => void;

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
    adminTab: "story",
  },
  storyNodes: {},
  characters: {},
  planets: {},
  assets: [],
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
      setAdminTab: (tab) => set((s) => ({ ui: { ...s.ui, adminTab: tab } })),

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

      // ─── Character Overrides ────────────────
      upsertCharacter: (ch) =>
        set((s) => ({ characters: { ...s.characters, [ch.id]: ch } })),

      removeCharacter: (id) =>
        set((s) => {
          const next = { ...s.characters };
          delete next[id];
          return { characters: next };
        }),

      // ─── Planet Overrides ───────────────────
      upsertPlanet: (p) =>
        set((s) => ({ planets: { ...s.planets, [p.id]: p } })),

      removePlanet: (id) =>
        set((s) => {
          const next = { ...s.planets };
          delete next[id];
          return { planets: next };
        }),

      // ─── Asset Library ──────────────────────
      upsertAsset: (a) =>
        set((s) => {
          const idx = s.assets.findIndex((x) => x.id === a.id);
          if (idx >= 0) {
            const next = [...s.assets];
            next[idx] = a;
            return { assets: next };
          }
          return { assets: [a, ...s.assets] };
        }),

      removeAsset: (id) =>
        set((s) => ({ assets: s.assets.filter((a) => a.id !== id) })),

      seedAssetsFromManifest: (entries) =>
        set((s) => {
          const existing = new Set(s.assets.map((a) => a.id));
          const toAdd = entries.filter((e) => !existing.has(e.id));
          if (toAdd.length === 0) return {};
          return { assets: [...toAdd, ...s.assets] };
        }),

      // ─── Reset ──────────────────────────────
      resetGame: () => set(initialState),
    }),
    {
      name: "wony-vn-save",
      version: 2,
      // 노드 / 캐릭터 / 행성 / 에셋 오버라이드도 저장 — Admin 작업물 보존
      // partialize 로 거대한 base64 dataUrl 만 들어내고 싶으면 여기서 필터.
    },
  ),
);
