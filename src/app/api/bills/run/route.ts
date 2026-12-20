import { recordAuditLog } from "@/lib/audit";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { runMonthlyBills } from "@/services/billingService";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const billingMonth = typeof body.billingMonth === "string" ? body.billingMonth.trim() : "";
    const dueDate = typeof body.dueDate === "string" ? body.dueDate.trim() : "";

    if (!/^\d{4}-\d{2}$/.test(billingMonth) || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      return NextResponse.json(
        { error: "Valid billing month (YYYY-MM) and due date (YYYY-MM-DD) are required." },
        { status: 400 }
      );
    }

    const result = await runMonthlyBills({
      companyId: user.companyId,
      createdById: user.id,
      billingMonth,
      dueDate,
    });

    await recordAuditLog({ actorEmail: "system", action: "BILL_RUN_CREATED", entityType: "Bill", entityId: "batch", summary: "Monthly bill run executed" });
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to run monthly bills." }, { status: 500 });
  }
}
