import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { createArea, listAreasByCompany } from "@/repositories/areaRepository";

export async function GET() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const areas = await listAreasByCompany(user.companyId);
  return NextResponse.json({ areas });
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
    const collectionDay = typeof body.collectionDay === "string" ? body.collectionDay.trim() : "";

    if (!name || !collectionDay) {
      return NextResponse.json(
        { error: "Area name and collection day are required." },
        { status: 400 }
      );
    }

    const area = await createArea(user.companyId, name, collectionDay);
    return NextResponse.json({ area }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Area already exists or could not be saved." },
      { status: 400 }
    );
  }
}
