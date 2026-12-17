import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { getBillsDueWithinDays } from "@/services/dueReminderService";
import { enqueueMessages } from "@/repositories/messageRepository";
import { processMessageQueue } from "@/services/messageQueueService";

export async function POST() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const dueBills = await getBillsDueWithinDays(user.companyId, 5);
    const eligible = dueBills.filter((b) => !b.customer.optedOut);

    if (eligible.length === 0) {
      return NextResponse.json({
        queuedCount: 0,
        sentCount: 0,
        failedCount: 0,
        message: "No eligible unpaid bills due within 5 days.",
      });
    }

    await enqueueMessages(
      eligible.map((b) => {
        const balance = Number(b.amountDue) - Number(b.amountPaid);
        return {
          companyId: user.companyId,
          customerId: b.customer.id,
          sentById: user.id,
          templateName: "bill_due_5_days",
          payload: {
            bodyParams: [
              b.customer.name,
              balance.toFixed(2),
              new Date(b.dueDate).toISOString().slice(0, 10),
            ],
          },
        };
      })
    );

    const delivery = await processMessageQueue(user.companyId, eligible.length);
    return NextResponse.json({
      queuedCount: eligible.length,
      ...delivery,
    });
  } catch {
    return NextResponse.json({ error: "Failed to run 5-day due reminders." }, { status: 500 });
  }
}
