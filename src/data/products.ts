import { Product } from '@/types';

// Deprecated mock collection — application uses live backend database API
export const PRODUCTS: Product[] = [];

export const CURRENCY_RATES = {
  INR: { code: 'INR' as const, symbol: '₹', rateFromINR: 1, label: 'INR' },
};
