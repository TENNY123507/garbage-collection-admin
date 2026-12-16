import { prisma } from "@/lib/prisma";

export async function getBillsDueWithinDays(companyId: string, days = 5) {
  const now = new Date();
  const cutoff = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  return prisma.bill.findMany({
    where: {
      companyId,
      status: { in: ["UNPAID", "PART_PAID"] },
      dueDate: {
        gte: now,
        lte: cutoff,
      },
      customer: {
        isActive: true,
      },
    },
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          whatsappNumber: true,
          optedOut: true,
          area: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { dueDate: "asc" },
  });
}
