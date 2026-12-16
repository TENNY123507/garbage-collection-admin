import { PaymentMethod } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createPaymentRecord } from "@/repositories/paymentRepository";

export async function recordBillPayment(params: {
  companyId: string;
  billId: string;
  recordedById: string;
  amount: number;
  method: PaymentMethod;
  reference?: string;
}) {
  const bill = await prisma.bill.findFirst({
    where: { id: params.billId, companyId: params.companyId },
  });

  if (!bill) {
    return { error: "Bill not found." };
  }

  const currentPaid = Number(bill.amountPaid);
  const totalDue = Number(bill.amountDue);
  const remaining = totalDue - currentPaid;

  if (params.amount <= 0 || params.amount > remaining + 0.001) {
    return {
      error: `Payment must be between ZMW 0.01 and ZMW ${remaining.toFixed(2)}.`,
    };
  }

  const newAmountPaid = Number((currentPaid + params.amount).toFixed(2));
  const newStatus =
    newAmountPaid >= totalDue
      ? "PAID"
      : newAmountPaid > 0
      ? "PART_PAID"
      : "UNPAID";

  const payment = await createPaymentRecord(params);

  await prisma.bill.update({
    where: { id: bill.id },
    data: {
      amountPaid: newAmountPaid,
      status: newStatus,
    },
  });

  return { payment, newStatus, newAmountPaid };
}
