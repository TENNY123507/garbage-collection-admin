import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { sendWhatsAppTemplate } from "@/services/whatsappProvider";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const to = typeof body.to === "string" ? body.to.trim() : "";
    const templateName =
      typeof body.templateName === "string" && body.templateName.trim()
        ? body.templateName.trim()
        : "hello_world";
    const bodyParams = Array.isArray(body.bodyParams)
      ? body.bodyParams.map((p: unknown) => String(p))
      : undefined;

    if (!to) {
      return NextResponse.json({ error: "Recipient phone number is required." }, { status: 400 });
    }

    const result = await sendWhatsAppTemplate({
      to,
      templateName,
      bodyParams,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error || "Send failed" }, { status: 502 });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Failed to send test WhatsApp message." }, { status: 500 });
  }
}
