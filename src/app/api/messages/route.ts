import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enqueueMessages } from "@/repositories/messageRepository";
import { processMessageQueue } from "@/services/messageQueueService";
import { RecipientAudience, resolveRecipients } from "@/services/recipientService";
import { NoticeTemplateKey, WHATSAPP_TEMPLATES } from "@/constants/whatsappTemplates";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const customerId = searchParams.get("customerId") || undefined;

  const messages = await prisma.message.findMany({
    where: {
      companyId: user.companyId,
      ...(customerId ? { customerId } : {}),
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          whatsappNumber: true,
          optedOut: true,
          area: { select: { name: true } },
        },
      },
      sentBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const templateKey = body.templateName as NoticeTemplateKey;
    if (!WHATSAPP_TEMPLATES[templateKey]) {
      return NextResponse.json({ error: "Invalid message template." }, { status: 400 });
    }

    const audience = (body.audience || "AREA") as RecipientAudience;
    const areaId = typeof body.areaId === "string" ? body.areaId : undefined;
    const customerId = typeof body.customerId === "string" ? body.customerId : undefined;
    const noticeDate = typeof body.noticeDate === "string" ? body.noticeDate.trim() : "";
    const noticeTime = typeof body.noticeTime === "string" ? body.noticeTime.trim() : "07:00";
    const scheduledForRaw = typeof body.scheduledFor === "string" ? body.scheduledFor.trim() : "";

    const recipients = await resolveRecipients({
      companyId: user.companyId,
      audience,
      areaId,
      customerId,
    });

    if (recipients.length === 0) {
      return NextResponse.json(
        { error: "No eligible active (non-opted-out) recipients matched." },
        { status: 400 }
      );
    }

    const areaRecord = areaId
      ? await prisma.area.findFirst({ where: { id: areaId, companyId: user.companyId } })
      : null;
    const areaLabel = areaRecord?.name || "your area";

    const scheduledFor = scheduledForRaw ? new Date(scheduledForRaw) : undefined;

    await enqueueMessages(
      recipients.map((r) => {
        const bodyParams =
          templateKey === "collection_coming"
            ? [r.name, areaLabel, noticeDate || "tomorrow", noticeTime]
            : templateKey === "missed_pickup"
            ? [r.name, areaLabel, noticeDate || "next scheduled day"]
            : [r.name, areaLabel, noticeDate || "this month"];

        return {
          companyId: user.companyId,
          customerId: r.id,
          sentById: user.id,
          templateName: templateKey,
          payload: { bodyParams },
          scheduledFor,
        };
      })
    );

    if (scheduledFor && scheduledFor > new Date()) {
      return NextResponse.json({
        scheduled: true,
        queuedCount: recipients.length,
      });
    }

    const delivery = await processMessageQueue(user.companyId, recipients.length);
    return NextResponse.json({
      scheduled: false,
      queuedCount: recipients.length,
      ...delivery,
    });
  } catch {
    return NextResponse.json({ error: "Failed to queue WhatsApp notices." }, { status: 500 });
  }
}
