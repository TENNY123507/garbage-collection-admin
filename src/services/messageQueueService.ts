import {
  listDueQueuedMessages,
  updateMessageDelivery,
} from "@/repositories/messageRepository";
import { sendWhatsAppTemplate } from "@/services/whatsappProvider";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function processMessageQueue(companyId: string, batchSize = 25) {
  const queue = await listDueQueuedMessages(companyId, batchSize);
  let sentCount = 0;
  let failedCount = 0;
  let skippedOptOut = 0;

  for (const item of queue) {
    if (item.customer.optedOut) {
      await updateMessageDelivery(item.id, {
        status: "FAILED",
        retryCount: 3,
        errorMessage: "Skipped: customer opted out (STOP)",
      });
      skippedOptOut++;
      continue;
    }

    const payloadObj =
      item.payload && typeof item.payload === "object" && !Array.isArray(item.payload)
        ? (item.payload as { bodyParams?: string[] })
        : {};

    const result = await sendWhatsAppTemplate({
      to: item.customer.whatsappNumber,
      templateName: item.templateName,
      bodyParams: payloadObj.bodyParams,
    });

    if (result.ok) {
      await updateMessageDelivery(item.id, {
        status: "SENT",
        sentAt: new Date(),
        errorMessage: null,
      });
      sentCount++;
    } else {
      await updateMessageDelivery(item.id, {
        status: "FAILED",
        retryCount: item.retryCount + 1,
        errorMessage: result.error || "Provider delivery error",
      });
      failedCount++;
    }

    // Rate-limit pacing between provider requests
    await sleep(120);
  }

  return {
    processed: queue.length,
    sentCount,
    failedCount,
    skippedOptOut,
  };
}
