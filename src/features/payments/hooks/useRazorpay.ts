import { useState, useCallback } from 'react';
import { getCurrentUser } from '@/config/auth.config';
import { paymentService } from '../services/payment.service';
import { loadRazorpayScript } from '../utils/razorpayLoader';
import type {
  RazorpayCheckoutOptions,
  RazorpayVerifyData,
} from '../types/payment.types';

export interface InitiateRazorpayParams {
  orderId: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
}

export class PaymentCancelledError extends Error {
  constructor(message = 'Payment was cancelled before completion.') {
    super(message);
    this.name = 'PaymentCancelledError';
  }
}

/**
 * Hook that encapsulates the Razorpay Checkout flow:
 * 1. Loads checkout.js
 * 2. Creates a Razorpay order via backend
 * 3. Opens the Razorpay modal
 * 4. Verifies the payment signature via backend
 */
export function useRazorpay() {
  const [isProcessing, setIsProcessing] = useState(false);

  const initiatePayment = useCallback(
    async ({ orderId, prefill }: InitiateRazorpayParams): Promise<RazorpayVerifyData> => {
      setIsProcessing(true);

      try {
        const isLoaded = await loadRazorpayScript();
        if (!isLoaded || !window.Razorpay) {
          throw new Error('Unable to load Razorpay Checkout. Please check your internet connection.');
        }

        const rzpOrder = await paymentService.createRazorpayOrder(orderId);
        const currentUser = getCurrentUser();

        return await new Promise<RazorpayVerifyData>((resolve, reject) => {
          let settled = false;

          const options: RazorpayCheckoutOptions = {
            key: rzpOrder.keyId,
            amount: rzpOrder.amount,
            currency: rzpOrder.currency,
            name: 'Adwika',
            description: `Order #${rzpOrder.orderNumber}`,
            order_id: rzpOrder.razorpayOrderId,
            prefill: {
              name: prefill?.name || undefined,
              email: prefill?.email || currentUser?.email || undefined,
              contact: prefill?.contact || undefined,
            },
            theme: {
              color: '#c9a87c',
            },
            handler: async (response) => {
              if (settled) return;
              settled = true;

              try {
                const verified = await paymentService.verifyRazorpayPayment({
                  orderId: rzpOrder.orderId,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                });
                resolve(verified);
              } catch (verifyErr) {
                reject(
                  verifyErr instanceof Error
                    ? verifyErr
                    : new Error('Payment verification failed.')
                );
              }
            },
            modal: {
              ondismiss: () => {
                if (settled) return;
                settled = true;
                reject(new PaymentCancelledError());
              },
            },
          };

          const RazorpayConstructor = window.Razorpay!;
          const rzp = new RazorpayConstructor(options);

          rzp.on('payment.failed', (failure) => {
            if (settled) return;
            settled = true;
            const reason =
              failure?.error?.description ||
              failure?.error?.reason ||
              'Payment failed. Please try again.';
            reject(new Error(reason));
          });

          rzp.open();
        });
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  return {
    initiatePayment,
    isProcessing,
  };
}
