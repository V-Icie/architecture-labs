export type PaymentStatus = "paid" | "processing" | "failed";

export function normalizePaymentStatus(providerStatus: string): PaymentStatus {
  switch (providerStatus) {
    case "succeeded":
      return "paid";
    case "declined":
      return "failed";
    case "requires_action":
    default:
      return "processing";
  }
}
