import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enqueueMessages } from "@/repositories/messageRepository";
import { processMessageQueue } from "@/services/messageQueueService";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const billingMonth = typeof body.billingMonth === "string" ? body.billingMonth.trim() : "";

    if (!/^\d{4}-\d{2}$/.test(billingMonth)) {
      return NextResponse.json({ error: "Valid billing month (YYYY-MM) is required." }, { status: 400 });
    }

    const bills = await prisma.bill.findMany({
      where: {
        companyId: user.companyId,
        billingMonth,
        status: { in: ["UNPAID", "PART_PAID"] },
        customer: { isActive: true, optedOut: false },
      },
      include: {
        customer: { select: { id: true, name: true } },
      },
    });

    if (bills.length === 0) {
      return NextResponse.json(
        { error: "No active unpaid bills found for this month to notify." },
        { status: 400 }
      );
    }

    await enqueueMessages(
      bills.map((b) => ({
        companyId: user.companyId,
        customerId: b.customer.id,
        sentById: user.id,
        templateName: "bills_ready",
        payload: {
          bodyParams: [
            b.customer.name,
            b.billingMonth,
            Number(b.amountDue).toFixed(2),
            new Date(b.dueDate).toISOString().slice(0, 10),
          ],
        },
      }))
    );

    const delivery = await processMessageQueue(user.companyId, bills.length);
    return NextResponse.json({
      queuedCount: bills.length,
      ...delivery,
    });
  } catch {
    return NextResponse.json({ error: "Failed to send bills-ready notifications." }, { status: 500 });
  }
}
