export interface SendTemplateInput {
  to: string;
  templateName: string;
  languageCode?: string;
  bodyParams?: string[];
}

export interface SendTemplateResult {
  ok: boolean;
  providerMessageId?: string;
  mode: "META_LIVE" | "MOCK_FALLBACK";
  error?: string;
}

export async function sendWhatsAppTemplate(
  input: SendTemplateInput
): Promise<SendTemplateResult> {
  const token = process.env.WHATSAPP_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const cleanPhone = input.to.replace(/[^0-9]/g, "");

  if (!token || !phoneNumberId) {
    return {
      ok: true,
      providerMessageId: `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      mode: "MOCK_FALLBACK",
    };
  }

  const components =
    input.bodyParams && input.bodyParams.length > 0
      ? [
          {
            type: "body",
            parameters: input.bodyParams.map((text) => ({ type: "text", text })),
          },
        ]
      : undefined;

  try {
    const response = await fetch(
      `https://facebook.com{phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: cleanPhone,
          type: "template",
          template: {
            name: input.templateName,
            language: { code: input.languageCode || "en_US" },
            ...(components ? { components } : {}),
          },
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return {
        ok: false,
        mode: "META_LIVE",
        error: data?.error?.message || `Meta API HTTP ${response.status}`,
      };
    }

    return {
      ok: true,
      providerMessageId: data?.messages?.[0]?.id,
      mode: "META_LIVE",
    };
  } catch (err) {
    return {
      ok: false,
      mode: "META_LIVE",
      error: err instanceof Error ? err.message : "Network error calling Meta API",
    };
  }
}
