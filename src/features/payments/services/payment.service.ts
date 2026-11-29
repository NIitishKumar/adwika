import { API_BASE_URL, authFetch } from '@/config/api.config';
import type {
  RazorpayOrderData,
  RazorpayVerifyData,
  VerifyRazorpayPaymentDto,
} from '../types/payment.types';

/**
 * Unwraps the backend response envelope (`data.data` or `data`).
 */
function unwrapResponse<T>(json: any): T {
  return (json?.data?.data ?? json?.data ?? json) as T;
}

/**
 * Extracts a human-readable error message from a failed Response.
 */
async function extractErrorMessage(res: Response, fallback: string): Promise<string> {
  const errData = await res.json().catch(() => null);
  if (Array.isArray(errData?.message)) {
    return errData.message.join(', ');
  }
  return errData?.message || fallback;
}

export const paymentService = {
  /**
   * POST /api/v1/payments/razorpay/create-order
   * Initializes a Razorpay order for an existing backend order.
   */
  async createRazorpayOrder(orderId: string): Promise<RazorpayOrderData> {
    const res = await authFetch(`${API_BASE_URL}/payments/razorpay/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    });

    if (!res.ok) {
      throw new Error(await extractErrorMessage(res, 'Failed to initialize Razorpay order.'));
    }

    const json = await res.json();
    return unwrapResponse<RazorpayOrderData>(json);
  },

  /**
   * POST /api/v1/payments/razorpay/verify
   * Verifies the Razorpay payment signature and confirms the order.
   */
  async verifyRazorpayPayment(dto: VerifyRazorpayPaymentDto): Promise<RazorpayVerifyData> {
    const res = await authFetch(`${API_BASE_URL}/payments/razorpay/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: dto.orderId,
        razorpayOrderId: dto.razorpayOrderId,
        razorpayPaymentId: dto.razorpayPaymentId,
        razorpaySignature: dto.razorpaySignature,
      }),
    });

    if (!res.ok) {
      throw new Error(await extractErrorMessage(res, 'Payment verification failed.'));
    }

    const json = await res.json();
    return unwrapResponse<RazorpayVerifyData>(json);
  },
};
