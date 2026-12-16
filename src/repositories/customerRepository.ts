import { PlanType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface CustomerFilters {
  companyId: string;
  search?: string;
  areaId?: string;
  includeInactive?: boolean;
}

export async function listCustomers(filters: CustomerFilters) {
  const search = filters.search?.trim();
  return prisma.customer.findMany({
    where: {
      companyId: filters.companyId,
      ...(filters.areaId ? { areaId: filters.areaId } : {}),
      ...(filters.includeInactive ? {} : { isActive: true }),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { whatsappNumber: { contains: search, mode: "insensitive" } },
              { address: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      area: { select: { id: true, name: true, collectionDay: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createCustomer(data: {
  companyId: string;
  areaId: string;
  name: string;
  whatsappNumber: string;
  address: string;
  planType: PlanType;
}) {
  return prisma.customer.create({
    data: {
      companyId: data.companyId,
      areaId: data.areaId,
      name: data.name.trim(),
      whatsappNumber: data.whatsappNumber.trim(),
      address: data.address.trim(),
      planType: data.planType,
      isActive: true,
    },
  });
}

export async function updateCustomer(
  id: string,
  companyId: string,
  data: {
    areaId?: string;
    name?: string;
    whatsappNumber?: string;
    address?: string;
    planType?: PlanType;
    isActive?: boolean;
  }
) {
  return prisma.customer.updateMany({
    where: { id, companyId },
    data,
  });
}
