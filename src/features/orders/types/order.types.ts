export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export type PaymentMethod = 'COD' | 'ONLINE' | 'UPI' | 'CARD' | 'NETBANKING';

export interface OrderItem {
  productId?: string;
  variantId: string;
  productName: string;
  productSlug?: string;
  productImageUrl?: string;
  sku?: string;
  size?: string;
  color?: string;
  colorCode?: string;
  price: number;
  quantity: number;
  totalPrice: number;
  customizationNotes?: string;
}

export interface OrderAddress {
  name: string;
  phone: string;
  alternatePhone?: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  addressType?: string;
}

export interface OrderCustomer {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
}

export interface Order {
  id: string;
  _id?: string;
  uniqueId?: string;
  orderNumber: string;
  userId?: string;
  customer?: OrderCustomer;
  user?: OrderCustomer;
  items: OrderItem[];
  itemCount?: number;
  shippingAddress: OrderAddress;
  subtotal: number;
  shippingFee: number;
  discount: number;
  totalAmount: number;
  currency: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  trackingNumber?: string;
  courierPartner?: string;
  trackingUrl?: string;
  paymentTransactionId?: string;
  razorpayOrderId?: string;
  adminNotes?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DirectOrderItemDto {
  variantId: string;
  quantity: number;
  customizationNotes?: string;
}

export interface PlaceOrderDto {
  addressId?: string;
  shippingAddressId?: string;
  fromCart?: boolean;
  useCart?: boolean;
  notes?: string;
  items?: DirectOrderItemDto[];
  paymentMethod: PaymentMethod;
  shippingFee?: number;
  discount?: number;
}

export interface CancelOrderDto {
  reason: string;
}

export interface UpdateOrderStatusDto {
  orderStatus: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentTransactionId?: string;
  cancellationReason?: string;
}

export interface GetMyOrdersParams {
  orderStatus?: string;
  status?: string;
  paymentStatus?: string;
  myOrders?: boolean;
  page?: number;
  limit?: number;
}

export interface OrderPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedOrdersResponse {
  orders: Order[];
  pagination: OrderPagination;
}
