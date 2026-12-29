import { NextRequest, NextResponse } from "next/server";
import { processConsultationSubmission } from "@/lib/server/consultation-handler";
import { extractClientIp } from "@/lib/server/rate-limit";

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const clientIp = extractClientIp(request.headers);
  const result = await processConsultationSubmission(rawBody, clientIp);

  return NextResponse.json(result.body, {
    status: result.status,
    headers: result.headers,
  });
}
