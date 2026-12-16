import { PlanType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function listRatesByCompany(companyId: string) {
  return prisma.planRate.findMany({
    where: { companyId },
    orderBy: { planType: "asc" },
  });
}

export async function upsertPlanRate(
  companyId: string,
  planType: PlanType,
  monthlyRate: number
) {
  return prisma.planRate.upsert({
    where: { companyId_planType: { companyId, planType } },
    update: { monthlyRate },
    create: { companyId, planType, monthlyRate },
  });
}
