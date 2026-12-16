import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { PlanType } from "@prisma/client";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { listRatesByCompany, upsertPlanRate } from "@/repositories/rateRepository";

export async function GET() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rates = await listRatesByCompany(user.companyId);
  return NextResponse.json({ rates });
}

export async function PUT(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const planType: PlanType = body.planType === "BUSINESS" ? "BUSINESS" : "HOUSEHOLD";
    const monthlyRate = Number(body.monthlyRate);

    if (!Number.isFinite(monthlyRate) || monthlyRate <= 0) {
      return NextResponse.json({ error: "Monthly rate must be greater than zero." }, { status: 400 });
    }

    const rate = await upsertPlanRate(user.companyId, planType, monthlyRate);
    return NextResponse.json({ rate });
  } catch {
    return NextResponse.json({ error: "Unable to save plan rate." }, { status: 400 });
  }
}
