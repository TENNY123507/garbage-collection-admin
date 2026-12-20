import { recordAuditLog } from "@/lib/audit";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { PlanType } from "@prisma/client";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { updateCustomer } from "@/repositories/customerRepository";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const updatePayload: {
      areaId?: string;
      name?: string;
      whatsappNumber?: string;
      address?: string;
      planType?: PlanType;
      isActive?: boolean;
    } = {};

    if (typeof body.name === "string" && body.name.trim()) updatePayload.name = body.name.trim();
    if (typeof body.whatsappNumber === "string" && body.whatsappNumber.trim()) {
      updatePayload.whatsappNumber = body.whatsappNumber.trim();
    }
    if (typeof body.areaId === "string" && body.areaId.trim()) updatePayload.areaId = body.areaId.trim();
    if (typeof body.address === "string" && body.address.trim()) {
      updatePayload.address = body.address.trim();
    }
    if (body.planType === "BUSINESS" || body.planType === "HOUSEHOLD") {
      updatePayload.planType = body.planType;
    }
    if (typeof body.isActive === "boolean") {
      updatePayload.isActive = body.isActive;
    }

    await updateCustomer(id, user.companyId, updatePayload);
    await recordAuditLog({ actorEmail: "system", action: "CUSTOMER_UPDATED", entityType: "Customer", entityId: "batch", summary: "Customer record updated" });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to update customer." }, { status: 400 });
  }
}
