import { PlanType } from "@prisma/client";

export interface ValidatedCustomerRow {
  rowNumber: number;
  name: string;
  whatsappNumber: string;
  areaName: string;
  address: string;
  planType: PlanType;
}

export interface BadCsvRow {
  rowNumber: number;
  raw: string;
  reason: string;
}

export function parseAndValidateCustomerCsv(csvText: string) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const validRows: ValidatedCustomerRow[] = [];
  const badRows: BadCsvRow[] = [];

  if (lines.length === 0) {
    return { validRows, badRows };
  }

  const startIndex = lines[0].toLowerCase().startsWith("name,") ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const rowNumber = i + 1;
    const parts = lines[i].split(",").map((cell) => cell.trim());

    if (parts.length < 4) {
      badRows.push({
        rowNumber,
        raw: lines[i],
        reason: "Expected columns: name, whatsapp_number, area, address, plan",
      });
      continue;
    }

    const [name, rawPhone, areaName, address, rawPlan] = parts;
    const normalizedPhone = rawPhone.replace(/\s+/g, "");

    if (!name) {
      badRows.push({ rowNumber, raw: lines[i], reason: "Customer name is missing" });
      continue;
    }

    if (!/^\+?[0-9]{10,15}$/.test(normalizedPhone)) {
      badRows.push({
        rowNumber,
        raw: lines[i],
        reason: `Invalid WhatsApp number (${rawPhone}) — must be 10 to 15 digits with country code`,
      });
      continue;
    }

    if (!areaName) {
      badRows.push({ rowNumber, raw: lines[i], reason: "Area name is missing" });
      continue;
    }

    if (!address) {
      badRows.push({ rowNumber, raw: lines[i], reason: "Address is missing" });
      continue;
    }

    const planType: PlanType =
      rawPlan && rawPlan.toUpperCase() === "BUSINESS" ? "BUSINESS" : "HOUSEHOLD";

    validRows.push({
      rowNumber,
      name,
      whatsappNumber: normalizedPhone.startsWith("+") ? normalizedPhone : `+${normalizedPhone}`,
      areaName,
      address,
      planType,
    });
  }

  return { validRows, badRows };
}
