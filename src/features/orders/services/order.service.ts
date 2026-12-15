import { authFetch, API_BASE_URL } from '@/config/api.config';
import {
  Order,
  PlaceOrderDto,
  UpdateOrderStatusDto,
  GetMyOrdersParams,
  OrderPagination,
  PaginatedOrdersResponse,
} from '../types/order.types';
import {
  QueryAdminOrderDto,
  UpdateAdminOrderDto,
  UpdateAdminOrderTrackingDto,
  UpdateAdminOrderPaymentDto,
  CancelAdminOrderDto,
  AdminOrdersListResponse,
  AdminOrdersAnalyticsResponse,
} from '@/features/admin/types/adminOrder.types';
import { adminOrderService } from '@/features/admin/services/adminOrder.service';

export function normalizeOrder(raw: any): Order {
  if (!raw) {
    throw new Error('Order data is missing or invalid.');
  }

  const shippingAddr = raw.shippingAddress || raw.shipping_address || {};
  const customerDoc = raw.customer || raw.user || (raw.userId && typeof raw.userId === 'object' ? raw.userId : null);

  return {
    id: String(raw.id || raw._id || raw.uniqueId || ''),
    _id: raw._id,
    uniqueId: raw.uniqueId,
    orderNumber: raw.orderNumber || raw.order_number || `ADW-${raw.id || 'ORDER'}`,
    userId: typeof raw.userId === 'string' ? raw.userId : customerDoc?.id || customerDoc?._id || raw.user_id,
    customer: customerDoc
      ? {
          id: String(customerDoc.id || customerDoc._id || ''),
          name: customerDoc.name || shippingAddr.name || 'Valued Patron',
          email: customerDoc.email || '',
          phone: customerDoc.phone || shippingAddr.phone || '',
        }
      : undefined,
    user: customerDoc
      ? {
          id: String(customerDoc.id || customerDoc._id || ''),
          name: customerDoc.name || shippingAddr.name || 'Valued Patron',
          email: customerDoc.email || '',
          phone: customerDoc.phone || shippingAddr.phone || '',
        }
      : undefined,
    items: Array.isArray(raw.items)
      ? raw.items.map((it: any) => ({
          productId: it.productId || it.product_id || it.product?._id || it.product?.id,
          variantId: it.variantId || it.variant_id || it.variant?._id || it.variant?.id || '',
          productName: it.productName || it.product_name || it.product?.name || 'Adwika Heirloom',
          productSlug: it.productSlug || it.product_slug || it.product?.slug,
          productImageUrl:
            it.productImageUrl ||
            it.product_image_url ||
            it.product?.imageUrl ||
            it.imageUrl ||
            '/images/default.jpg',
          sku: it.sku || it.variant?.sku,
          size: it.size || it.variant?.fitSizeId?.name || it.variant?.size,
          color: it.color || it.variant?.productColorId?.name || it.variant?.color,
          colorCode: it.colorCode || it.variant?.productColorId?.code,
          price: Number(it.price ?? 0),
          quantity: Number(it.quantity ?? 1),
          totalPrice: Number(it.totalPrice ?? ((it.price ?? 0) * (it.quantity || 1))),
          customizationNotes: it.customizationNotes || it.customization_notes,
        }))
      : [],
    itemCount: Number(
      raw.itemCount ?? raw.item_count ?? (Array.isArray(raw.items) ? raw.items.length : 0)
    ),
    shippingAddress: {
      name: shippingAddr.name || customerDoc?.name || 'Valued Patron',
      phone: shippingAddr.phone || customerDoc?.phone || '',
      alternatePhone: shippingAddr.alternatePhone || shippingAddr.alternate_phone,
      addressLine1: shippingAddr.addressLine1 || shippingAddr.address_line1 || shippingAddr.address || '',
      addressLine2: shippingAddr.addressLine2 || shippingAddr.address_line2,
      landmark: shippingAddr.landmark,
      city: shippingAddr.city || '',
      state: shippingAddr.state || '',
      postalCode: shippingAddr.postalCode || shippingAddr.postal_code || shippingAddr.pinCode || '',
      country: shippingAddr.country || 'India',
      addressType: shippingAddr.addressType || shippingAddr.address_type || 'HOME',
    },
    subtotal: Number(raw.subtotal ?? raw.totalAmount ?? 0),
    shippingFee: Number(raw.shippingFee ?? raw.shipping_fee ?? 0),
    discount: Number(raw.discount ?? 0),
    totalAmount: Number(raw.totalAmount ?? raw.total_amount ?? 0),
    currency: raw.currency || 'INR',
    orderStatus: (raw.orderStatus || raw.order_status || 'CONFIRMED') as any,
    paymentStatus: (raw.paymentStatus || raw.payment_status || 'PENDING') as any,
    paymentMethod: (raw.paymentMethod || raw.payment_method || 'COD') as any,
    trackingNumber: raw.trackingNumber || raw.tracking_number,
    courierPartner: raw.courierPartner || raw.courier_partner,
    trackingUrl: raw.trackingUrl || raw.tracking_url,
    paymentTransactionId: raw.paymentTransactionId || raw.payment_transaction_id,
    razorpayOrderId: raw.razorpayOrderId || raw.razorpay_order_id,
    adminNotes: raw.adminNotes || raw.admin_notes,
    cancellationReason: raw.cancellationReason || raw.cancellation_reason,
    cancelledAt: raw.cancelledAt || raw.cancelled_at,
    shippedAt: raw.shippedAt || raw.shipped_at,
    deliveredAt: raw.deliveredAt || raw.delivered_at,
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.updated_at,
  };
}

function extractOrderList(resData: any): Order[] {
  if (!resData) return [];
  const candidate = resData.data?.data ?? resData.data ?? resData;
  const list = Array.isArray(candidate)
    ? candidate
    : candidate?.orders || candidate?.items;
  if (Array.isArray(list)) {
    return list.map(normalizeOrder);
  }
  return [];
}

export const orderService = {
  /**
   * POST /api/v1/orders (or /orders/place, /orders/checkout)
   * Places a new order from cart or direct items
   */
  async placeOrder(dto: PlaceOrderDto): Promise<Order> {
    const addrId = dto.shippingAddressId || dto.addressId;
    const isCart = dto.useCart !== undefined ? dto.useCart : (dto.fromCart !== undefined ? dto.fromCart : true);

    const payload: Record<string, any> = {
      shippingAddressId: addrId,
      addressId: addrId,
      paymentMethod: dto.paymentMethod,
      useCart: isCart,
      fromCart: isCart,
    };

    if (dto.notes) payload.notes = dto.notes;
    if (dto.shippingFee !== undefined) payload.shippingFee = dto.shippingFee;
    if (dto.discount !== undefined) payload.discount = dto.discount;
    if (dto.items && dto.items.length > 0) payload.items = dto.items;

    let res = await authFetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/orders/place`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/orders/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to place order.');
    }

    const data = await res.json();
    const candidate = data.data?.data || data.data || data;
    return normalizeOrder(candidate);
  },

  /**
   * GET /api/v1/orders (or /orders/my-orders)
   * Fetches customer's orders with optional status filters, myOrders flag, & pagination
   */
  async getMyOrders(params?: GetMyOrdersParams): Promise<Order[]> {
    const query = new URLSearchParams();
    const st = params?.status || params?.orderStatus;
    if (st && st !== 'ALL') {
      query.set('status', st);
      query.set('orderStatus', st);
    }
    if (params?.paymentStatus && params.paymentStatus !== 'ALL') {
      query.set('paymentStatus', params.paymentStatus);
    }
    if (params?.myOrders) {
      query.set('myOrders', 'true');
    }
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));

    const queryString = query.toString() ? `?${query.toString()}` : '';

    let res = await authFetch(`${API_BASE_URL}/orders${queryString}`);

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/orders/my-orders${queryString}`);
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to fetch orders.');
    }

    const data = await res.json();
    return extractOrderList(data);
  },

  /**
   * GET /api/v1/orders (with pagination metadata from API response)
   */
  async getMyOrdersPaginated(params?: GetMyOrdersParams): Promise<PaginatedOrdersResponse> {
    const query = new URLSearchParams();
    if (params?.orderStatus || params?.status) {
      const st = (params.orderStatus || params.status || '').toUpperCase();
      if (st && st !== 'ALL') query.set('orderStatus', st);
    }
    if (params?.paymentStatus && params.paymentStatus !== 'ALL') {
      query.set('paymentStatus', params.paymentStatus);
    }
    if (params?.myOrders) {
      query.set('myOrders', 'true');
    }
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));

    const queryString = query.toString() ? `?${query.toString()}` : '';

    let res = await authFetch(`${API_BASE_URL}/orders${queryString}`);
    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/orders/my-orders${queryString}`);
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to fetch orders.');
    }

    const raw = await res.json();
    const orders = extractOrderList(raw);
    const rawPag = raw?.pagination || raw?.data?.pagination || raw?.meta || {};
    const page = Number(rawPag.page ?? params?.page ?? 1);
    const limit = Number(rawPag.limit ?? params?.limit ?? (orders.length || 10));
    const total = Number(rawPag.total ?? orders.length);
    const totalPages = Number(rawPag.totalPages ?? (Math.ceil(total / Math.max(limit, 1)) || 1));

    const pagination: OrderPagination = {
      page,
      limit,
      total,
      totalPages,
      hasNextPage:
        rawPag.hasNextPage !== undefined ? Boolean(rawPag.hasNextPage) : page < totalPages,
      hasPrevPage:
        rawPag.hasPrevPage !== undefined ? Boolean(rawPag.hasPrevPage) : page > 1,
    };

    return { orders, pagination };
  },

  /**
   * GET /api/v1/orders/:id
   * Views order details by mongo ID or readable orderNumber
   */
  async getOrderById(idOrNumber: string): Promise<Order> {
    const res = await authFetch(`${API_BASE_URL}/orders/${encodeURIComponent(idOrNumber)}`);

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to fetch order details.');
    }

    const data = await res.json();
    const candidate = data.data?.data || data.data || data;
    return normalizeOrder(candidate);
  },

  /**
   * PATCH /api/v1/orders/:id/cancel
   * Cancels a customer order before delivery
   */
  async cancelOrder(orderId: string, reason: string): Promise<Order> {
    const res = await authFetch(`${API_BASE_URL}/orders/${orderId}/cancel`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to cancel order.');
    }

    const data = await res.json();
    const candidate = data.data?.data || data.data || data;
    return normalizeOrder(candidate);
  },

  /**
   * PATCH /api/v1/orders/:id/status (or /admin/orders/:id/status)
   * Updates orderStatus & paymentStatus
   */
  async updateOrderStatus(orderId: string, dto: UpdateOrderStatusDto): Promise<Order> {
    try {
      return await adminOrderService.updateStatus(orderId, dto);
    } catch {
      // Fallback to customer/standard orders endpoint
      const res = await authFetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || 'Failed to update order status.');
      }

      const data = await res.json();
      const candidate = data.data?.data || data.data || data;
      return normalizeOrder(candidate);
    }
  },

  // ==========================================
  // Administrative Order APIs
  // ==========================================

  /**
   * GET /api/v1/admin/orders
   * findAll → orderService.getAllOrdersAdmin
   */
  async getAllOrdersAdmin(params?: QueryAdminOrderDto): Promise<AdminOrdersListResponse> {
    return adminOrderService.getAll(params);
  },

  /**
   * PATCH /api/v1/admin/orders/:id
   * update → orderService.updateOrderAdmin
   */
  async updateOrderAdmin(id: string, dto: UpdateAdminOrderDto): Promise<Order> {
    return adminOrderService.update(id, dto);
  },

  /**
   * PATCH /api/v1/admin/orders/:id/tracking
   * updateTracking → orderService.updateTracking
   */
  async updateTracking(id: string, dto: UpdateAdminOrderTrackingDto): Promise<Order> {
    return adminOrderService.updateTracking(id, dto);
  },

  /**
   * PATCH /api/v1/admin/orders/:id/payment
   * updatePayment → orderService.updatePayment
   */
  async updatePayment(id: string, dto: UpdateAdminOrderPaymentDto): Promise<Order> {
    return adminOrderService.updatePayment(id, dto);
  },

  /**
   * PATCH /api/v1/admin/orders/:id/cancel
   * cancelOrder → orderService.cancelOrder (admin)
   */
  async cancelOrderAdmin(id: string, dto?: CancelAdminOrderDto | string): Promise<Order> {
    return adminOrderService.cancelOrder(id, dto);
  },

  /**
   * GET /api/v1/admin/orders/analytics
   */
  async getAnalyticsAdmin(): Promise<AdminOrdersAnalyticsResponse> {
    return adminOrderService.getAnalytics();
  },
};
