import { PaymentMethod } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function listPaymentsByCompany(companyId: string) {
  return prisma.payment.findMany({
    where: { companyId },
    include: {
      bill: {
        select: {
          id: true,
          billingMonth: true,
          amountDue: true,
          amountPaid: true,
          status: true,
          customer: {
            select: {
              id: true,
              name: true,
              area: { select: { name: true } },
            },
          },
        },
      },
      recordedBy: { select: { name: true, email: true } },
    },
    orderBy: { paidAt: "desc" },
  });
}

export async function createPaymentRecord(data: {
  companyId: string;
  billId: string;
  recordedById: string;
  amount: number;
  method: PaymentMethod;
  reference?: string;
}) {
  return prisma.payment.create({
    data: {
      companyId: data.companyId,
      billId: data.billId,
      recordedById: data.recordedById,
      amount: data.amount,
      method: data.method,
      reference: data.reference?.trim() || null,
    },
  });
}
