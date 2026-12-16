import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const customer = await prisma.customer.findFirst({
    where: { id, companyId: user.companyId },
    include: {
      area: { select: { name: true, collectionDay: true } },
      bills: {
        include: { payments: { orderBy: { paidAt: "asc" } } },
        orderBy: { billingMonth: "desc" },
      },
    },
  });

  if (!customer) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }

  const totalBilled = customer.bills.reduce((acc, b) => acc + Number(b.amountDue), 0);
  const totalPaid = customer.bills.reduce((acc, b) => acc + Number(b.amountPaid), 0);

  return NextResponse.json({
    customer,
    summary: {
      totalBilled,
      totalPaid,
      balance: totalBilled - totalPaid,
    },
  });
}
