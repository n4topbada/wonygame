/**
 * POST /api/admin/upload-image  (placeholder)
 *
 * 자리만 잡아놓는 엔드포인트.
 * 현재 동작: dataUrl 또는 multipart 파일을 받아 그대로 base64 dataUrl 로 echo.
 *   → 클라가 zustand 의 `assets` 컬렉션에 dataUrl 그대로 보존 (휘발성 보강 가능).
 *
 * 향후: Vercel Blob / GCS / Firebase Storage 등으로 교체.
 *   - signed URL 발급 → 클라 직업로드 → 업로드 완료 알림
 *   - 또는 서버에서 멀티파트 받아 SDK 로 push
 */
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";

  // Case 1: JSON { dataUrl: "data:image/png;base64,..." }
  if (contentType.includes("application/json")) {
    const { dataUrl, fileName } = (await request.json().catch(() => ({}))) as {
      dataUrl?: string;
      fileName?: string;
    };
    if (!dataUrl?.startsWith("data:")) {
      return Response.json(
        { error: "`dataUrl` is required (must start with 'data:')" },
        { status: 400 },
      );
    }
    return Response.json({
      ok: true,
      stored: "memory", // TODO: 실제 스토리지 연동 시 "blob" / "gcs" 등으로 변경
      url: dataUrl, // 임시: 그대로 반환 → 클라에서 zustand에 보존
      fileName: fileName ?? `upload-${Date.now()}.png`,
    });
  }

  // Case 2: multipart/form-data — file 필드를 받아 base64 변환 후 echo
  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return Response.json(
        { error: "`file` field is required (multipart)" },
        { status: 400 },
      );
    }
    const buf = Buffer.from(await file.arrayBuffer());
    const base64 = buf.toString("base64");
    const mimeType = file.type || "application/octet-stream";
    return Response.json({
      ok: true,
      stored: "memory",
      url: `data:${mimeType};base64,${base64}`,
      fileName: file.name || `upload-${Date.now()}`,
    });
  }

  return Response.json(
    { error: "Unsupported content-type. Use application/json or multipart/form-data." },
    { status: 415 },
  );
}
