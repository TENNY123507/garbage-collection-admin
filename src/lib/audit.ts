import { prisma } from "@/lib/prisma";

export interface AuditEntryInput {
  actorEmail: string;
  action:
    | "CUSTOMER_UPDATED"
    | "BILL_RUN_CREATED"
    | "PAYMENT_RECORDED"
    | "NOTICE_QUEUED"
    | "OPT_OUT_UPDATED";
  entityType: "Customer" | "Bill" | "Payment" | "Notification";
  entityId: string;
  summary: string;
}

export async function recordAuditLog(entry: AuditEntryInput): Promise<void> {
  await prisma.auditLog.create({
    data: {
      actorEmail: entry.actorEmail,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      summary: entry.summary,
    },
  });
}
