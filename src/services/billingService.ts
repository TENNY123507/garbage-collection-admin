import { prisma } from "@/lib/prisma";
import { listRatesByCompany } from "@/repositories/rateRepository";

export async function runMonthlyBills(params: {
  companyId: string;
  createdById: string;
  billingMonth: string;
  dueDate: string;
}) {
  const rates = await listRatesByCompany(params.companyId);
  const rateMap = new Map(rates.map((r) => [r.planType, Number(r.monthlyRate)]));

  const householdRate = rateMap.get("HOUSEHOLD") ?? 150;
  const businessRate = rateMap.get("BUSINESS") ?? 450;

  const activeCustomers = await prisma.customer.findMany({
    where: { companyId: params.companyId, isActive: true },
    select: { id: true, planType: true },
  });

  const existingBills = await prisma.bill.findMany({
    where: { companyId: params.companyId, billingMonth: params.billingMonth },
    select: { customerId: true },
  });

  const alreadyBilledIds = new Set(existingBills.map((b) => b.customerId));
  const dueDateObj = new Date(`${params.dueDate}T23:59:59Z`);

  const billsToCreate = activeCustomers
    .filter((c) => !alreadyBilledIds.has(c.id))
    .map((c) => ({
      companyId: params.companyId,
      customerId: c.id,
      createdById: params.createdById,
      billingMonth: params.billingMonth,
      amountDue: c.planType === "BUSINESS" ? businessRate : householdRate,
      amountPaid: 0,
      dueDate: dueDateObj,
      status: "UNPAID" as const,
    }));

  if (billsToCreate.length > 0) {
    await prisma.bill.createMany({ data: billsToCreate });
  }

  return {
    createdCount: billsToCreate.length,
    skippedCount: activeCustomers.length - billsToCreate.length,
  };
}
