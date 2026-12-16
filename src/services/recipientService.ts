import { prisma } from "@/lib/prisma";

export type RecipientAudience = "SINGLE" | "AREA" | "UNPAID" | "EVERYONE";

export async function resolveRecipients(params: {
  companyId: string;
  audience: RecipientAudience;
  customerId?: string;
  areaId?: string;
  billingMonth?: string;
}) {
  if (params.audience === "SINGLE") {
    if (!params.customerId) return [];
    return prisma.customer.findMany({
      where: {
        companyId: params.companyId,
        id: params.customerId,
        isActive: true,
        optedOut: false,
      },
      select: { id: true, name: true, whatsappNumber: true, areaId: true },
    });
  }

  if (params.audience === "AREA") {
    if (!params.areaId) return [];
    return prisma.customer.findMany({
      where: {
        companyId: params.companyId,
        areaId: params.areaId,
        isActive: true,
        optedOut: false,
      },
      select: { id: true, name: true, whatsappNumber: true, areaId: true },
    });
  }

  if (params.audience === "UNPAID") {
    const unpaidBills = await prisma.bill.findMany({
      where: {
        companyId: params.companyId,
        status: { in: ["UNPAID", "PART_PAID", "OVERDUE"] },
        ...(params.billingMonth ? { billingMonth: params.billingMonth } : {}),
        customer: {
          isActive: true,
          optedOut: false,
        },
      },
      select: {
        customer: {
          select: { id: true, name: true, whatsappNumber: true, areaId: true },
        },
      },
      distinct: ["customerId"],
    });

    return unpaidBills.map((b) => b.customer);
  }

  return prisma.customer.findMany({
    where: {
      companyId: params.companyId,
      isActive: true,
      optedOut: false,
    },
    select: { id: true, name: true, whatsappNumber: true, areaId: true },
  });
}
