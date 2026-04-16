import { CharacterData, PlanetData, StoryNode } from "../types/schema";
import { assetUrl } from "./assetManifest";

// ─────────────────────────────────────────────────────────────
// 캐릭터 도감 시드 — portraitUrl 은 매니페스트에서 슬러그로 조회.
// (Gemini 응답 mime type 이 jpeg/png 어느 쪽이든 안전.)
// 매니페스트에 없으면 색상 fallback 으로 렌더.
// ─────────────────────────────────────────────────────────────
export const CHARACTERS: CharacterData[] = [
  {
    id: "CH_HEYNE",
    name: "헤이은",
    description: "고양이별 출신 동행자.",
    color: "#7DD3D8",
    portraitUrl: assetUrl("character_heyne"),
  },
  {
    id: "CH_DIRECTOR",
    name: "소장",
    description: "정체 불명의 그림자 인물.",
    color: "#7C3AED",
    portraitUrl: assetUrl("character_director"),
  },
  {
    id: "CH_LUKE",
    name: "루크",
    description: "엔지니어, 능청스러운 동료.",
    color: "#FBBF24",
    portraitUrl: assetUrl("character_luke"),
  },
  {
    id: "CH_FOLD",
    name: "폴드",
    description: "수수께끼의 NPC.",
    color: "#F472B6",
    portraitUrl: assetUrl("character_fold"),
  },
  {
    id: "CH_UNKNOWN",
    name: "???",
    description: "아직 만나지 못한 인물.",
    color: "#6B7280",
    silhouette: "???",
    portraitUrl: assetUrl("character_unknown"),
  },
];

// ─────────────────────────────────────────────────────────────
// 행성 시드
// ─────────────────────────────────────────────────────────────
export const PLANETS: PlanetData[] = [
  {
    id: "P_CAT_STAR",
    name: "고양이별",
    chapterTitle: "튜토리얼 챕터",
    description:
      "중력 이상 현상이 보고된 작은 행성. 사이먼의 회상으로 모험이 시작된다.",
    startNodeId: "N00100",
    palette: ["#A78BFA", "#60A5FA"],
    ringed: true,
    imageUrl: assetUrl("planet_cat_star"),
  },
  {
    id: "P_CARBOSE",
    name: "카르보스",
    chapterTitle: "중반 시나리오",
    description: "모래로 뒤덮인 위성 군집. 주사위 가챠가 시작되는 곳.",
    startNodeId: "C00100",
    palette: ["#86EFAC", "#FACC15"],
    imageUrl: assetUrl("planet_carbose"),
  },
  {
    id: "P_KEPLER_186F",
    name: "캐플러-186f",
    chapterTitle: "탐험 챕터",
    description: "지구형 외계 행성. 폴드와의 대화가 시작된다.",
    startNodeId: "K00100",
    palette: ["#FB7185", "#F97316"],
    ringed: false,
    imageUrl: assetUrl("planet_kepler_186f"),
  },
];

// ─────────────────────────────────────────────────────────────
// 스토리 노드 시드 (시뮬레이터 입력기에서 즉시 덮어쓸 수 있음)
// ─────────────────────────────────────────────────────────────
export const GAME_STORY_DATA: StoryNode[] = [
  // ── 고양이별 ──────────────────────────────
  {
    nodeId: "N00100",
    backgroundId: "고양이별_도시",
    speakerId: "CH_HEYNE",
    text: "커피를 마시며 과거를 회상한다. 갑작스러운 중력 이상 현상을 목격했다.",
    choices: [{ label: "다음으로", targetNodeId: "N00200" }],
  },
  {
    nodeId: "N00200",
    backgroundId: "고양이별_도시",
    speakerId: "CH_HEYNE",
    text: "중력 이상 현상이 주변을 감싸고 있다. 어떻게 할 것인가?",
    choices: [
      { label: "주변을 둘러본다", targetNodeId: "N00200", mutations: { 이성적: 1 } },
      {
        label: "주위에 도움을 청한다",
        targetNodeId: "N00210",
        mutations: { 감정적: 1 },
      },
      { label: "건물로 진입한다", targetNodeId: "N00230" },
    ],
  },
  {
    nodeId: "N00210",
    backgroundId: "고양이별_도시",
    speakerId: "CH_HEYNE",
    text: "도움을 청했지만 주변에는 아무도 없었다...",
    choices: [{ label: "계속하기", targetNodeId: "N00300" }],
  },
  {
    nodeId: "N00230",
    backgroundId: "고양이별_도시",
    speakerId: "CH_HEYNE",
    text: "건물로 진입했다. 어두운 복도를 조심히 걷는다.",
    choices: [{ label: "계속하기", targetNodeId: "N00300" }],
  },
  {
    nodeId: "N00300",
    backgroundId: "고양이별_도시",
    speakerId: "CH_HEYNE",
    text: "눈앞에 무언가 나타났다. 층수가 낮으면 실패할 확률이 높다.",
    choices: [
      {
        label: "돌파 시도 (40% 실패 연출)",
        targetNodeId: "N00301",
        probability: 40,
      },
      {
        label: "돌파 시도 (60% 성공 연출)",
        targetNodeId: "N00301",
        probability: 60,
        mutations: { 층: 1 },
      },
    ],
  },
  {
    nodeId: "N00301",
    backgroundId: "고양이별_도시",
    speakerId: "CH_LUKE",
    text: "결과적으로 아기 고양이를 획득하고 냥박사에게 연락이 왔다.",
    choices: [
      {
        label: "연구소로 간다",
        targetNodeId: "N00500",
        mutations: { 아기고양이: 1 },
      },
    ],
  },
  {
    nodeId: "N00500",
    backgroundId: "고양이별_연구소",
    speakerId: "CH_FOLD",
    text: "[연구소] 돌발 교우 발생. 폴드와 만났다.",
    choices: [{ label: "카르보스 행성으로 이동", targetNodeId: "C00100" }],
  },

  // ── 카르보스 ──────────────────────────────
  {
    nodeId: "C00100",
    backgroundId: "카르보스_외각",
    speakerId: "CH_LUKE",
    text: "카르보스 행성의 위성을 탐색한다.",
    choices: [
      { label: "위성 탐색 A", targetNodeId: "C00300", probability: 50 },
      { label: "위성 탐색 B", targetNodeId: "C00300", probability: 50 },
    ],
  },
  {
    nodeId: "C00300",
    backgroundId: "카르보스_외각",
    speakerId: "CH_HEYNE",
    text: "성향을 선택해야 할 순간이다.",
    choices: [
      {
        label: "문제가 있어도 얼른 찾고 나오면 된다",
        targetNodeId: "C00401",
        mutations: { 이성적: 1 },
      },
      {
        label: "나도 무섭지만 같이 잘 해보자",
        targetNodeId: "C00401",
        mutations: { 감정적: 1 },
      },
    ],
  },
  {
    nodeId: "C00401",
    backgroundId: "카르보스_도시",
    speakerId: "CH_LUKE",
    text: "주사위 랜덤에 따라 마트 혹은 극장 아이템을 얻는다.",
    conditions: { comparisons: ["마트=0"] },
    choices: [
      { label: "마트 획득", targetNodeId: "END", mutations: { 마트: 1 } },
      { label: "극장 획득", targetNodeId: "END", mutations: { 극장: 1 } },
    ],
  },

  // ── 캐플러-186f ──────────────────────────
  {
    nodeId: "K00100",
    backgroundId: "캐플러_야영지",
    speakerId: "CH_FOLD",
    text: "꿈에서 만나는 건 처음이지?",
    choices: [
      {
        label: "잠들기 전에도 만난 적 있다.",
        targetNodeId: "K00110",
        mutations: { 이성적: 1 },
      },
      {
        label: "수면제를 먹는다.",
        targetNodeId: "K00120",
        usage: { current: 1, max: 9999 },
        requireItems: ["수면제"],
        mutations: { 수면제: -1 },
      },
      {
        label: "꿈 속에서 깊이 잠에 빠져든다…",
        targetNodeId: "K00130",
        mutations: { 감정적: 1 },
      },
    ],
  },
  {
    nodeId: "K00110",
    backgroundId: "캐플러_야영지",
    speakerId: "CH_FOLD",
    text: "재미있군. 너는 이 별의 흐름을 더 깊게 보겠어.",
    choices: [{ label: "로비로 돌아간다", targetNodeId: "LOBBY" }],
  },
  {
    nodeId: "K00120",
    backgroundId: "캐플러_야영지",
    speakerId: "CH_HEYNE",
    text: "수면제를 한 알 삼키고 다시 눈을 감는다.",
    choices: [{ label: "로비로 돌아간다", targetNodeId: "LOBBY" }],
  },
  {
    nodeId: "K00130",
    backgroundId: "캐플러_야영지",
    speakerId: "CH_FOLD",
    text: "그래, 더 깊이 들어와도 좋아…",
    choices: [{ label: "로비로 돌아간다", targetNodeId: "LOBBY" }],
  },

  // ── 종료 ─────────────────────────────────
  {
    nodeId: "END",
    backgroundId: "검은화면",
    text: "1차 시뮬레이션 끝. 로비로 돌아갑니다.",
    choices: [{ label: "로비로 가기", targetNodeId: "LOBBY" }],
  },
];

// ─────────────────────────────────────────────────────────────
// Lookups
// ─────────────────────────────────────────────────────────────
export function getNodeData(
  nodeId: string,
  overrides?: Record<string, StoryNode>,
): StoryNode | undefined {
  if (overrides && overrides[nodeId]) return overrides[nodeId];
  return GAME_STORY_DATA.find((n) => n.nodeId === nodeId);
}

export function getCharacter(
  id?: string,
  overrides?: Record<string, CharacterData>,
): CharacterData | undefined {
  if (!id) return undefined;
  if (overrides?.[id]) return overrides[id];
  return CHARACTERS.find((c) => c.id === id);
}

export function getPlanet(
  id?: string,
  overrides?: Record<string, PlanetData>,
): PlanetData | undefined {
  if (!id) return undefined;
  if (overrides?.[id]) return overrides[id];
  return PLANETS.find((p) => p.id === id);
}

export function getPlanetByNodeId(
  nodeId: string,
  overrides?: Record<string, PlanetData>,
): PlanetData | undefined {
  // 아주 단순한 prefix 기반 매핑 (N -> 고양이별, C -> 카르보스, K -> 캐플러)
  let id: string | undefined;
  if (nodeId.startsWith("N")) id = "P_CAT_STAR";
  else if (nodeId.startsWith("C")) id = "P_CARBOSE";
  else if (nodeId.startsWith("K")) id = "P_KEPLER_186F";
  return getPlanet(id, overrides);
}

/**
 * 모든 시드 + 오버라이드를 머지한 마스터 리스트.
 * Admin CMS / 시뮬레이터가 최신본을 단일 소스에서 읽기 위해 사용.
 */
export function mergedCharacters(
  overrides: Record<string, CharacterData>,
): CharacterData[] {
  const map = new Map<string, CharacterData>();
  CHARACTERS.forEach((c) => map.set(c.id, c));
  Object.values(overrides).forEach((c) => map.set(c.id, c));
  return Array.from(map.values());
}

export function mergedPlanets(
  overrides: Record<string, PlanetData>,
): PlanetData[] {
  const map = new Map<string, PlanetData>();
  PLANETS.forEach((p) => map.set(p.id, p));
  Object.values(overrides).forEach((p) => map.set(p.id, p));
  return Array.from(map.values());
}

export function mergedStoryNodes(
  overrides: Record<string, StoryNode>,
): StoryNode[] {
  const map = new Map<string, StoryNode>();
  GAME_STORY_DATA.forEach((n) => map.set(n.nodeId, n));
  Object.values(overrides).forEach((n) => map.set(n.nodeId, n));
  return Array.from(map.values()).sort((a, b) =>
    a.nodeId.localeCompare(b.nodeId),
  );
}

/**
 * backgroundId (한글 토큰) → 매니페스트 슬러그 매핑.
 * scripts/generate-assets.ts 의 slug 와 동기화.
 */
const BG_SLUG_MAP: Record<string, string> = {
  고양이별_도시: "bg_cat_star_city",
  고양이별_연구소: "bg_cat_star_lab",
  카르보스_외각: "bg_carbose_outskirts",
  카르보스_도시: "bg_carbose_city",
  캐플러_야영지: "bg_kepler_camp",
  검은화면: "bg_black_screen",
};

export function getBackgroundUrl(backgroundId?: string): string | undefined {
  if (!backgroundId) return undefined;
  const slug = BG_SLUG_MAP[backgroundId];
  return slug ? assetUrl(slug) : undefined;
}
