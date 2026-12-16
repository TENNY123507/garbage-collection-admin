import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BillStatus } from "@prisma/client";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { listBills } from "@/repositories/billRepository";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const billingMonth = searchParams.get("billingMonth") || undefined;
  const areaId = searchParams.get("areaId") || undefined;
  const rawStatus = searchParams.get("status");
  const validStatuses: BillStatus[] = ["UNPAID", "PART_PAID", "PAID", "OVERDUE"];
  const status = validStatuses.includes(rawStatus as BillStatus)
    ? (rawStatus as BillStatus)
    : undefined;

  const bills = await listBills({
    companyId: user.companyId,
    billingMonth,
    areaId,
    status,
  });

  return NextResponse.json({ bills });
}
