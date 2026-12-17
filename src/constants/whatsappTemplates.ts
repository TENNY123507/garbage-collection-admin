export type NoticeTemplateKey =
  | "bills_ready"
  | "bill_due_5_days"
  | "collection_coming"
  | "missed_pickup";

export interface TemplateDefinition {
  key: NoticeTemplateKey;
  label: string;
  description: string;
  preview: string;
}

export const WHATSAPP_TEMPLATES: Record<NoticeTemplateKey, TemplateDefinition> = {
  bills_ready: {
    key: "bills_ready",
    label: "Bills Are Ready",
    description: "Sent after a monthly bill run with amount and due date",
    preview:
      "Hello {{name}}, your EcoCollect waste bill for {{month}} of ZMW {{amount}} is ready. Due date: {{dueDate}}. Reply STOP to opt out.",
  },
  bill_due_5_days: {
    key: "bill_due_5_days",
    label: "Bill Due in 5 Days",
    description: "Reminder sent 5 days before the bill due date",
    preview:
      "Reminder {{name}}: your EcoCollect bill of ZMW {{amount}} is due in 5 days on {{dueDate}}. Reply STOP to opt out.",
  },
  collection_coming: {
    key: "collection_coming",
    label: "Collection Coming to Your Area",
    description: "Area notice to take the trash out (send now or schedule)",
    preview:
      "EcoCollect Notice for {{name}}: waste collection in {{area}} is scheduled for {{date}} at {{time}}. Please place bins outside. Reply STOP to opt out.",
  },
  missed_pickup: {
    key: "missed_pickup",
    label: "Missed or Delayed Collection",
    description: "Area notice with rescheduled pickup date",
    preview:
      "EcoCollect Update for {{name}}: collection in {{area}} was delayed. Your new pickup date is {{newDate}}. Reply STOP to opt out.",
  },
};
