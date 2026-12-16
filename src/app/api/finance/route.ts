import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BillStatus } from "@prisma/client";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const billingMonth = searchParams.get("billingMonth") || undefined;
  const areaId = searchParams.get("areaId") || undefined;
  const statusParam = searchParams.get("status") || undefined;

  const now = new Date();
  const rawBills = await prisma.bill.findMany({
    where: {
      companyId: user.companyId,
      ...(billingMonth ? { billingMonth } : {}),
      ...(areaId ? { customer: { areaId } } : {}),
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          whatsappNumber: true,
          area: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: [{ dueDate: "asc" }],
  });

  const enriched = rawBills.map((b) => {
    const isOverdue = b.status !== "PAID" && new Date(b.dueDate) < now;
    const effectiveStatus: BillStatus = isOverdue ? "OVERDUE" : b.status;
    return {
      ...b,
      effectiveStatus,
      balance: Number(b.amountDue) - Number(b.amountPaid),
    };
  });

  const filtered = statusParam
    ? enriched.filter((b) => b.effectiveStatus === statusParam)
    : enriched;

  const totals = filtered.reduce(
    (acc, b) => {
      acc.billed += Number(b.amountDue);
      acc.paid += Number(b.amountPaid);
      acc.outstanding += b.balance;
      if (b.effectiveStatus === "OVERDUE") acc.overdue += b.balance;
      return acc;
    },
    { billed: 0, paid: 0, outstanding: 0, overdue: 0 }
  );

  return NextResponse.json({ bills: filtered, totals });
}
