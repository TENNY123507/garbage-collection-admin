import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { updateArea } from "@/repositories/areaRepository";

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
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const collectionDay = typeof body.collectionDay === "string" ? body.collectionDay.trim() : "";

    if (!name || !collectionDay) {
      return NextResponse.json(
        { error: "Area name and collection day are required." },
        { status: 400 }
      );
    }

    await updateArea(id, user.companyId, name, collectionDay);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to update area." }, { status: 400 });
  }
}
