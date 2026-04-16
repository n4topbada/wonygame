// ─────────────────────────────────────────────────────────────
// Story / Node Schema
// ─────────────────────────────────────────────────────────────
export interface StoryNode {
  nodeId: string;
  backgroundId: string;
  text: string;

  /** 화자 (캐릭터 ID) */
  speakerId?: string;

  /** 진입/노출 조건절 */
  conditions?: NodeCondition;

  /** 분기 / 확률 / 액션 */
  choices: ChoiceAction[];
}

export interface NodeCondition {
  requiredItems?: Record<string, number>;
  blockedItems?: Record<string, number>;
  /** 자유 비교식 ("층<3", "마트=0" 등) */
  comparisons?: string[];
}

export interface ChoiceAction {
  label: string;
  targetNodeId: string;
  /** 0 ~ 100 (가챠 / 주사위 연출) */
  probability?: number;
  /** 사용 가능 횟수 표기 (UI: "1/9999" 형태) — 표시용 메타 */
  usage?: { current: number; max: number };
  /** 선택 시 실행될 변수/아이템 증감 */
  mutations?: Record<string, number>;
  /** 특정 아이템 보유 시에만 활성화 (예: ["밧줄"]) */
  requireItems?: string[];
}

// ─────────────────────────────────────────────────────────────
// Planet (행성 / 챕터) & Character (인물 도감) Metadata
// ─────────────────────────────────────────────────────────────
export interface PlanetData {
  id: string;
  name: string;             // "캐플러-186f 행성"
  chapterTitle: string;     // "(챕터이름)"
  description: string;
  startNodeId: string;
  /** 시각 표현용 그라디언트(메인색, 서브색) */
  palette: [string, string];
  /** 토성 고리 표시 여부 */
  ringed?: boolean;
  /** 외부 이미지 (asset 매니페스트 또는 업로드) — 있으면 SVG 대신 사용 */
  imageUrl?: string;
}

export interface CharacterData {
  id: string;
  name: string;
  description?: string;
  /** 아바타 색상 ((원형 배경)) */
  color: string;
  /** 잠금 상태 시 보여줄 식별 라벨 */
  silhouette?: string;
  /** 원형 아바타 이미지 — 있으면 색상 대신 사용 */
  portraitUrl?: string;
}

// ─────────────────────────────────────────────────────────────
// Asset Library (Admin CMS / 업로드 / Gemini 생성물 메타)
// ─────────────────────────────────────────────────────────────
export type AssetKind =
  | "planet"
  | "character"
  | "background"
  | "ui"
  | "logo"
  | "concept"
  | "misc";

export interface AssetEntry {
  id: string;
  /** 사람이 읽는 라벨 ("고양이별 도시 배경" 등) */
  name: string;
  kind: AssetKind;
  /** /generated/xxx.png 또는 data: URL */
  url: string;
  /** Gemini 로 만들었을 때 사용한 프롬프트 (재생성 가능) */
  prompt?: string;
  /** 직접 업로드 / 생성 / 매니페스트 시드 — 출처 구분 */
  source: "seed" | "generated" | "uploaded";
  createdAt: number;
}

export interface LogEntry {
  id: string;
  chapterTitle: string;
  summary: string;
  speakerId?: string;
  timestamp: number;
}

// ─────────────────────────────────────────────────────────────
// Global Game State
// ─────────────────────────────────────────────────────────────
export type LobbyTab = "home" | "planet" | "character" | "logbook";

export interface GlobalGameState {
  player: {
    hp: number;
    inventory: Record<string, number>;
    flags: Record<string, boolean | number>;
  };
  navigation: {
    unlockedPlanets: string[];
    currentPlanet: string;
    /** "LOBBY" 면 로비, 그 외엔 노드 ID */
    currentNodeId: string;
    /** 로비 내부 탭 */
    lobbyTab: LobbyTab;
    /** 행성 디테일 뷰에서 선택된 ID (null 이면 리스트 뷰) */
    selectedPlanetId: string | null;
  };
  encyclopedia: {
    unlockedCharacters: string[];
    affectionLevels: Record<string, number>;
  };
  log: LogEntry[];
  settings: {
    textSpeed: number;
    bgmVolume: number;
    sfxVolume: number;
    language: string;
  };
  ui: {
    isAdminOpen: boolean;
    isSettingsOpen: boolean;
    isInventoryOpen: boolean;
    /** Admin CMS 워크스페이스의 활성 탭 */
    adminTab: AdminTab;
  };
  /** 런타임 / Admin 즉시 반영용 노드 오버라이드 맵 */
  storyNodes: Record<string, StoryNode>;
  /** 캐릭터 / 행성 오버라이드 (시드는 simulationData.ts) */
  characters: Record<string, CharacterData>;
  planets: Record<string, PlanetData>;
  /** 업로드 / Gemini 생성물 라이브러리 — 모든 컨텐츠가 참조하는 단일 소스 */
  assets: AssetEntry[];
}

/** Admin CMS 워크스페이스 탭 */
export type AdminTab = "story" | "character" | "planet" | "asset" | "settings";
