/**
 * 서버 전용 환경 설정.
 * 이 파일은 절대 클라이언트 번들에 포함되어선 안 된다 (process.env 직접 접근).
 *
 * 사용처:
 *   - src/lib/gemini.ts
 *   - src/app/api/admin/**\/route.ts
 *   - scripts/generate-assets.ts
 */
export const serverConfig = {
  gemini: {
    apiKey: process.env.GEMINI_API_KEY ?? "",
    imageModel:
      process.env.GEMINI_IMAGE_MODEL ?? "gemini-3.1-flash-image-preview",
  },
};

export function assertGeminiKey() {
  if (!serverConfig.gemini.apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Copy .env.example to .env.local and fill it in.",
    );
  }
}
