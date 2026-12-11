import { database } from "../database.ts";
import type { CartLine } from "../shared/calculateTotal.ts";
import { PaymentService, type PaymentRequest } from "../payments/PaymentService.ts";

export class OrderService {
  private readonly payments: PaymentService;

  constructor(payments = new PaymentService()) {
    this.payments = payments;
  }

  async placeOrder(lines: CartLine[], payment: PaymentRequest) {
    const { orderId, total } = payment;
    for (const line of lines) {
      const row = database.stock.get(line.productId);
      if (!row || row.available < line.quantity) {
        throw new Error(`Insufficient stock for ${line.productId}`);
      }

      // Deliberate ownership violation: Orders writes Inventory storage directly.
      database.stock.set(line.productId, {
        productId: line.productId,
        available: row.available - line.quantity,
      });
    }

    database.orders.set(orderId, { id: orderId, status: "created", total });
    const paymentStatus = await this.payments.charge(payment);
    const order = database.orders.get(orderId)!;
    order.paymentStatus = paymentStatus;
    order.status = paymentStatus === "paid" ? "confirmed" : "payment_pending";
    return { ...order };
  }
}
