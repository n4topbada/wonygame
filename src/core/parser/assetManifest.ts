/**
 * 빌드 시점에 알려진 generated 자산 슬러그 → URL 매핑.
 * scripts/generate-assets.ts 가 public/generated/manifest.json 을 갱신하면
 * 다음 빌드부터 이 import 가 자동으로 신규 항목을 포함한다.
 *
 * (resolveJsonModule: true 로 켜져 있어 JSON 직접 import 가능)
 */
import manifest from "../../../public/generated/manifest.json";

interface ManifestEntry {
  slug: string;
  kind: string;
  url: string;
  prompt?: string;
  createdAt: number;
}

const M = manifest as Record<string, ManifestEntry>;

/**
 * 슬러그 → 퍼블릭 URL.
 * 매니페스트에 없으면 undefined (UI 컴포넌트가 fallback 처리).
 */
export function assetUrl(slug: string): string | undefined {
  return M[slug]?.url;
}

/** 디버깅 / 라이브러리 시드용 — 매니페스트 전체. */
export function listManifest(): ManifestEntry[] {
  return Object.values(M);
}
