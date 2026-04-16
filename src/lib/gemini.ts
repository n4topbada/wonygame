/**
 * Gemini 이미지 생성 (서버/스크립트 전용).
 *
 * 1. /api/admin/generate-image route handler — 결과 base64 를 클라에 반환.
 * 2. scripts/generate-assets.ts — 결과를 public/generated/*.png 로 저장.
 *
 * ⚠ 클라이언트에서 직접 import 금지. (GEMINI_API_KEY 가 NEXT_PUBLIC_ 접두사 없으므로
 *    클라 빌드 시 process.env 가 빈 값이 되어 자연스럽게 실패한다.)
 *
 * 모델: gemini-3.1-flash-image-preview (responseModalities: ["IMAGE"])
 */
import { GoogleGenAI } from "@google/genai";
import mime from "mime";
import { serverConfig, assertGeminiKey } from "./config";

export interface GeneratedImage {
  /** 원본 base64 (data URL prefix 없음) */
  base64: string;
  /** "image/png" 등 */
  mimeType: string;
  /** "png", "jpg" 등 — 파일 확장자 */
  extension: string;
  /** data URL 형태 — `<img src=...>` 에 바로 사용 */
  dataUrl: string;
}

export interface GenerateImageOptions {
  prompt: string;
  /** "1:1" | "16:9" | "9:16" | "4:3" 등 — 빈 문자열이면 모델 기본 */
  aspectRatio?: string;
  /** "1K" | "2K" — 빈 문자열이면 모델 기본 */
  imageSize?: string;
  /** 모델 override (기본 gemini-3.1-flash-image-preview) */
  model?: string;
}

/**
 * Gemini 이미지 생성 1회 호출.
 * 스트리밍 응답에서 첫 번째 inlineData 청크를 반환한다 (대부분 1청크 1이미지).
 */
export async function generateImage(
  opts: GenerateImageOptions,
): Promise<GeneratedImage> {
  assertGeminiKey();

  const ai = new GoogleGenAI({ apiKey: serverConfig.gemini.apiKey });

  // gemini-3.1-flash-image-preview 가 받는 imageConfig 키만 채운다.
  // personGeneration 은 일부 preview 빌드에서 미지원 → 제외.
  const imageConfig: Record<string, string> = {};
  if (opts.aspectRatio) imageConfig.aspectRatio = opts.aspectRatio;
  if (opts.imageSize) imageConfig.imageSize = opts.imageSize;

  const config = {
    imageConfig,
    responseModalities: ["IMAGE"],
  };

  const model = opts.model ?? serverConfig.gemini.imageModel;
  const contents = [
    {
      role: "user",
      parts: [{ text: opts.prompt }],
    },
  ];

  const response = await ai.models.generateContentStream({
    model,
    config,
    contents,
  });

  for await (const chunk of response) {
    const part = chunk.candidates?.[0]?.content?.parts?.[0];
    if (!part) continue;

    if (part.inlineData?.data) {
      const mimeType = part.inlineData.mimeType || "image/png";
      const extension = mime.getExtension(mimeType) || "png";
      const base64 = part.inlineData.data;
      return {
        base64,
        mimeType,
        extension,
        dataUrl: `data:${mimeType};base64,${base64}`,
      };
    }
  }

  throw new Error("Gemini did not return any image data for prompt.");
}
