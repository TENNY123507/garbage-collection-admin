import { prisma } from "@/lib/prisma";

export async function listAreasByCompany(companyId: string) {
  return prisma.area.findMany({
    where: { companyId },
    include: {
      _count: { select: { customers: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function createArea(companyId: string, name: string, collectionDay: string) {
  return prisma.area.create({
    data: {
      companyId,
      name: name.trim(),
      collectionDay: collectionDay.trim(),
    },
  });
}

export async function updateArea(
  id: string,
  companyId: string,
  name: string,
  collectionDay: string
) {
  return prisma.area.updateMany({
    where: { id, companyId },
    data: {
      name: name.trim(),
      collectionDay: collectionDay.trim(),
    },
  });
}
