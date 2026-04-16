/**
 * POST /api/admin/generate-image
 *
 * Body: { prompt: string, aspectRatio?: string, imageSize?: string, model?: string }
 * Resp: { dataUrl: string, mimeType: string, extension: string }
 *
 * 클라이언트 (Admin CMS) 가 스크린에 즉시 보여주거나, 이후 업로드 엔드포인트에 그대로 넘긴다.
 * 키는 서버 환경변수 (GEMINI_API_KEY) 만 사용 — 절대 클라에 노출하지 않는다.
 */
import { NextRequest } from "next/server";
import { generateImage } from "@/lib/gemini";

export const runtime = "nodejs"; // @google/genai 는 Node 런타임 필요

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { prompt, aspectRatio, imageSize, model } = (body ?? {}) as {
    prompt?: string;
    aspectRatio?: string;
    imageSize?: string;
    model?: string;
  };

  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return Response.json({ error: "`prompt` is required" }, { status: 400 });
  }

  try {
    const img = await generateImage({
      prompt: prompt.trim(),
      aspectRatio,
      imageSize,
      model,
    });
    return Response.json({
      dataUrl: img.dataUrl,
      mimeType: img.mimeType,
      extension: img.extension,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[generate-image] failed:", message);
    return Response.json({ error: message }, { status: 500 });
  }
}
