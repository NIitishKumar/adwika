import { Order, OrderStatus, PaymentStatus, PaymentMethod } from '@/features/orders/types/order.types';

export interface QueryAdminOrderDto {
  orderStatus?: OrderStatus | string;
  order_status?: string;
  paymentStatus?: PaymentStatus | string;
  payment_status?: string;
  paymentMethod?: PaymentMethod | string;
  payment_method?: string;
  search?: string;
  startDate?: string;
  start_date?: string;
  from?: string;
  endDate?: string;
  end_date?: string;
  to?: string;
  minAmount?: number;
  min_amount?: number;
  maxAmount?: number;
  max_amount?: number;
  sortBy?: string;
  sort_by?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface UpdateAdminOrderDto {
  orderStatus?: OrderStatus;
  order_status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  payment_status?: PaymentStatus;
  trackingNumber?: string;
  tracking_number?: string;
  courierPartner?: string;
  courier_partner?: string;
  trackingUrl?: string;
  tracking_url?: string;
  paymentTransactionId?: string;
  payment_transaction_id?: string;
  cancellationReason?: string;
  cancellation_reason?: string;
  adminNotes?: string;
  admin_notes?: string;
}

export interface UpdateAdminOrderStatusDto {
  orderStatus: OrderStatus;
  order_status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  payment_status?: PaymentStatus;
  paymentTransactionId?: string;
  payment_transaction_id?: string;
  cancellationReason?: string;
  cancellation_reason?: string;
}

export interface UpdateAdminOrderTrackingDto {
  trackingNumber: string; // Required and @IsNotEmpty()
  tracking_number?: string;
  courierPartner?: string;
  courier_partner?: string;
  trackingUrl?: string;
  tracking_url?: string;
}

export interface UpdateAdminOrderPaymentDto {
  paymentStatus: PaymentStatus; // Required and @IsNotEmpty()
  payment_status?: PaymentStatus;
  paymentTransactionId?: string;
  payment_transaction_id?: string;
}

export interface CancelAdminOrderDto {
  reason?: string;
  cancellationReason?: string;
  cancellation_reason?: string;
}

export interface AdminOrderPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminOrderMetrics {
  totalOrders: number;
  totalRevenue: number;
  pendingCount?: number;
  confirmedCount?: number;
  processingCount?: number;
  shippedCount?: number;
  deliveredCount?: number;
  cancelledCount?: number;
}

export interface AdminOrdersListResponse {
  items: Order[];
  pagination: AdminOrderPagination;
  metrics?: AdminOrderMetrics;
}

export interface AdminOrdersAnalyticsResponse {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  todaySales?: number;
  todayOrders?: number;
  monthlySales?: number;
  monthlyOrders?: number;
  statusBreakdown?: Record<string, number>;
  paymentMethodBreakdown?: Record<string, number>;
  paymentStatusBreakdown?: Record<string, number>;
  recentOrders?: Order[];
}
