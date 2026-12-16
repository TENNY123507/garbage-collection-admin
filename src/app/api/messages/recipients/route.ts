import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { RecipientAudience, resolveRecipients } from "@/services/recipientService";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const rawAudience = searchParams.get("audience") || "EVERYONE";
  const validAudiences: RecipientAudience[] = ["SINGLE", "AREA", "UNPAID", "EVERYONE"];
  const audience: RecipientAudience = validAudiences.includes(rawAudience as RecipientAudience)
    ? (rawAudience as RecipientAudience)
    : "EVERYONE";

  const customerId = searchParams.get("customerId") || undefined;
  const areaId = searchParams.get("areaId") || undefined;
  const billingMonth = searchParams.get("billingMonth") || undefined;

  const recipients = await resolveRecipients({
    companyId: user.companyId,
    audience,
    customerId,
    areaId,
    billingMonth,
  });

  return NextResponse.json({
    count: recipients.length,
    recipients,
  });
}
