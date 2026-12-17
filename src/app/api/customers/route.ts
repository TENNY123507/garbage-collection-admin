import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { PlanType } from "@prisma/client";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { createCustomer, listCustomers } from "@/repositories/customerRepository";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || undefined;
  const areaId = searchParams.get("areaId") || undefined;
  const includeInactive = searchParams.get("includeInactive") === "true";

  const customers = await listCustomers({
    companyId: user.companyId,
    search,
    areaId,
    includeInactive,
  });

  return NextResponse.json({ customers });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const whatsappNumber = typeof body.whatsappNumber === "string" ? body.whatsappNumber.trim() : "";
    const areaId = typeof body.areaId === "string" ? body.areaId.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const planType: PlanType = body.planType === "BUSINESS" ? "BUSINESS" : "HOUSEHOLD";

    if (!name || !whatsappNumber || !areaId || !address) {
      return NextResponse.json(
        { error: "Name, WhatsApp number, area, and address are required." },
        { status: 400 }
      );
    }

    const customer = await createCustomer({
      companyId: user.companyId,
      areaId,
      name,
      whatsappNumber,
      address,
      planType,
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create customer." }, { status: 400 });
  }
}
