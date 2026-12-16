import { MessageStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function enqueueMessages(
  rows: {
    companyId: string;
    customerId: string;
    sentById?: string;
    templateName: string;
    payload?: Prisma.InputJsonValue;
    scheduledFor?: Date;
  }[]
) {
  if (rows.length === 0) return { count: 0 };
  return prisma.message.createMany({
    data: rows.map((r) => ({
      companyId: r.companyId,
      customerId: r.customerId,
      sentById: r.sentById || null,
      templateName: r.templateName,
      payload: r.payload ?? Prisma.JsonNull,
      status: "QUEUED",
      retryCount: 0,
      scheduledFor: r.scheduledFor || null,
    })),
  });
}

export async function listDueQueuedMessages(companyId: string, limit = 25) {
  const now = new Date();
  return prisma.message.findMany({
    where: {
      companyId,
      OR: [
        { status: "QUEUED" },
        { status: "FAILED", retryCount: { lt: 3 } },
      ],
      AND: [
        {
          OR: [{ scheduledFor: null }, { scheduledFor: { lte: now } }],
        },
      ],
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          whatsappNumber: true,
          optedOut: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });
}

export async function updateMessageDelivery(
  id: string,
  data: {
    status: MessageStatus;
    retryCount?: number;
    errorMessage?: string | null;
    sentAt?: Date;
  }
) {
  return prisma.message.update({
    where: { id },
    data,
  });
}
