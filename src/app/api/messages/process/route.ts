import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { processMessageQueue } from "@/services/messageQueueService";

export async function POST() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await processMessageQueue(user.companyId, 25);
    return NextResponse.json(summary);
  } catch {
    return NextResponse.json({ error: "Failed to process message queue." }, { status: 500 });
  }
}
