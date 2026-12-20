import { recordAuditLog } from "@/lib/audit";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { PaymentMethod } from "@prisma/client";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { listPaymentsByCompany } from "@/repositories/paymentRepository";
import { recordBillPayment } from "@/services/paymentService";

export async function GET() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payments = await listPaymentsByCompany(user.companyId);
  return NextResponse.json({ payments });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const billId = typeof body.billId === "string" ? body.billId.trim() : "";
    const amount = Number(body.amount);
    const validMethods: PaymentMethod[] = ["CASH", "MOBILE_MONEY", "BANK"];
    const method: PaymentMethod = validMethods.includes(body.method) ? body.method : "CASH";
    const reference = typeof body.reference === "string" ? body.reference : undefined;

    if (!billId || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Select a bill and enter a valid payment amount." },
        { status: 400 }
      );
    }

    const result = await recordBillPayment({
      companyId: user.companyId,
      billId,
      recordedById: user.id,
      amount,
      method,
      reference,
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    await recordAuditLog({ actorEmail: "system", action: "PAYMENT_RECORDED", entityType: "Payment", entityId: "batch", summary: "Payment recorded" });
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to record payment." }, { status: 500 });
  }
}
