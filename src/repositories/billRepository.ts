import { BillStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function listBills(filters: {
  companyId: string;
  billingMonth?: string;
  areaId?: string;
  status?: BillStatus;
}) {
  return prisma.bill.findMany({
    where: {
      companyId: filters.companyId,
      ...(filters.billingMonth ? { billingMonth: filters.billingMonth } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.areaId ? { customer: { areaId: filters.areaId } } : {}),
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          whatsappNumber: true,
          planType: true,
          area: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: [{ billingMonth: "desc" }, { createdAt: "desc" }],
  });
}
