import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BadCsvRow, parseAndValidateCustomerCsv } from "@/services/csvImportService";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const csvText = typeof body.csvText === "string" ? body.csvText : "";

    if (!csvText.trim()) {
      return NextResponse.json({ error: "Please provide CSV content." }, { status: 400 });
    }

    const { validRows, badRows } = parseAndValidateCustomerCsv(csvText);
    const areas = await prisma.area.findMany({
      where: { companyId: user.companyId },
      select: { id: true, name: true },
    });

    const areaMap = new Map(areas.map((a) => [a.name.toLowerCase(), a.id]));
    const allBadRows: BadCsvRow[] = [...badRows];
    const toInsert: {
      companyId: string;
      areaId: string;
      name: string;
      whatsappNumber: string;
      address: string;
      planType: "HOUSEHOLD" | "BUSINESS";
    }[] = [];

    for (const row of validRows) {
      const areaId = areaMap.get(row.areaName.toLowerCase());
      if (!areaId) {
        allBadRows.push({
          rowNumber: row.rowNumber,
          raw: `${row.name}, ${row.whatsappNumber}, ${row.areaName}`,
          reason: `Unknown area "${row.areaName}"`,
        });
        continue;
      }

      toInsert.push({
        companyId: user.companyId,
        areaId,
        name: row.name,
        whatsappNumber: row.whatsappNumber,
        address: row.address,
        planType: row.planType,
      });
    }

    if (toInsert.length > 0) {
      await prisma.customer.createMany({ data: toInsert });
    }

    return NextResponse.json({
      importedCount: toInsert.length,
      badRows: allBadRows,
    });
  } catch {
    return NextResponse.json({ error: "Failed to process CSV import." }, { status: 500 });
  }
}
