import { StripeClient } from "./internal/StripeClient.ts";
import { normalizePaymentStatus, type PaymentStatus } from "./internal/normalizePaymentStatus.ts";

export type PaymentRequest = {
  orderId: string;
  paymentToken: string;
  total: number;
  currency: string;
};

export type { PaymentStatus };

export class PaymentService {
  private readonly stripe = new StripeClient();

  async charge(request: PaymentRequest): Promise<PaymentStatus> {
    const response = await this.stripe.createCharge({
      id: request.paymentToken,
      amount: Math.round(request.total * 100),
      currency: request.currency,
      metadata: { orderId: request.orderId },
    });
    return normalizePaymentStatus(response.state);
  }
}
