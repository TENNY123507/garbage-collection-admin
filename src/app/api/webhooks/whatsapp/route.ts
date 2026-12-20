import { recordAuditLog } from "@/lib/audit";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge || "", { status: 200 });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Support both Meta Cloud API webhook payload and direct test POST { from, text }
    const directFrom = typeof body.from === "string" ? body.from : "";
    const directText = typeof body.text === "string" ? body.text : "";

    const metaEntry = body?.entry?.[0]?.changes?.[0]?.value;
    const incomingMsg = metaEntry?.messages?.[0];
    const senderPhone = directFrom || incomingMsg?.from || "";
    const messageText = (directText || incomingMsg?.text?.body || "").trim().toUpperCase();

    // Also update delivery statuses if Meta sends status callbacks (delivered / read / failed)
    const statusUpdate = metaEntry?.statuses?.[0];
    if (statusUpdate?.status) {
      const mapped =
        statusUpdate.status === "delivered"
          ? "DELIVERED"
          : statusUpdate.status === "read"
          ? "READ"
          : statusUpdate.status === "failed"
          ? "FAILED"
          : null;

      if (mapped && statusUpdate.recipient_id) {
        const digits = String(statusUpdate.recipient_id).replace(/[^0-9]/g, "");
        await prisma.message.updateMany({
          where: {
            status: { in: ["SENT", "DELIVERED"] },
            customer: { whatsappNumber: { endsWith: digits.slice(-9) } },
          },
          data: { status: mapped },
        });
    await recordAuditLog({ actorEmail: "system", action: "OPT_OUT_UPDATED", entityType: "Customer", entityId: "batch", summary: "WhatsApp STOP opt-out processed" });
      }
    }

    if (senderPhone && messageText === "STOP") {
      const digits = senderPhone.replace(/[^0-9]/g, "");
      const updated = await prisma.customer.updateMany({
        where: {
          whatsappNumber: { endsWith: digits.slice(-9) },
        },
        data: { optedOut: true },
      });

      return NextResponse.json({
        optedOut: true,
        updatedCustomers: updated.count,
      });
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
}
