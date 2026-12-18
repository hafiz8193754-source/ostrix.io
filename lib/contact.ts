export const CONTACT_TOPICS = [
  { value: "general", label: "General question" },
  { value: "booking", label: "Booking a visit" },
  { value: "payment", label: "Payment / Easypaisa, JazzCash, bank transfer" },
  { value: "prescription", label: "Prescription" },
  { value: "doctor_joining", label: "Joining as a doctor" },
  { value: "technical", label: "Technical problem" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"];
export const CONTACT_TOPIC_VALUES = CONTACT_TOPICS.map((t) => t.value) as [ContactTopic, ...ContactTopic[]];

export type ContactStatus = "new" | "read" | "resolved";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  topic: ContactTopic;
  message: string;
  status: ContactStatus;
  created_at: string;
  updated_at: string;
}

export function topicLabel(topic: string): string {
  return CONTACT_TOPICS.find((t) => t.value === topic)?.label ?? topic;
}
