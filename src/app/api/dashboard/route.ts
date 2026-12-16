import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getBillsDueWithinDays } from "@/services/dueReminderService";

export async function GET() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const currentMonth = new Date().toISOString().slice(0, 7);

  const [activeCustomers, monthBills, dueSoon] = await Promise.all([
    prisma.customer.count({
      where: { companyId: user.companyId, isActive: true },
    }),
    prisma.bill.findMany({
      where: { companyId: user.companyId, billingMonth: currentMonth },
      select: { amountDue: true, amountPaid: true },
    }),
    getBillsDueWithinDays(user.companyId, 5),
  ]);

  const amountBilled = monthBills.reduce((sum, b) => sum + Number(b.amountDue), 0);
  const amountCollected = monthBills.reduce((sum, b) => sum + Number(b.amountPaid), 0);
  const amountOutstanding = amountBilled - amountCollected;

  return NextResponse.json({
    billingMonth: currentMonth,
    kpis: {
      activeCustomers,
      amountBilled,
      amountCollected,
      amountOutstanding,
    },
    dueSoon,
  });
}
