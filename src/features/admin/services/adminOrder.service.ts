import { authFetch, API_BASE_URL } from '@/config/api.config';
import { Order } from '@/features/orders/types/order.types';
import {
  QueryAdminOrderDto,
  UpdateAdminOrderDto,
  UpdateAdminOrderStatusDto,
  UpdateAdminOrderTrackingDto,
  UpdateAdminOrderPaymentDto,
  CancelAdminOrderDto,
  AdminOrdersListResponse,
  AdminOrdersAnalyticsResponse,
} from '../types/adminOrder.types';

export function normalizeAdminOrder(raw: any): Order {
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
    adminNotes: raw.adminNotes || raw.admin_notes,
    cancellationReason: raw.cancellationReason || raw.cancellation_reason,
    cancelledAt: raw.cancelledAt || raw.cancelled_at,
    shippedAt: raw.shippedAt || raw.shipped_at,
    deliveredAt: raw.deliveredAt || raw.delivered_at,
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.updated_at,
  };
}

export const adminOrderService = {
  /**
   * GET /api/v1/admin/orders (or /admin/order)
   * Fetches all orders with filtering, searching, pagination & sort
   */
  async getAll(params?: QueryAdminOrderDto): Promise<AdminOrdersListResponse> {
    const query = new URLSearchParams();

    const orderSt = params?.orderStatus || params?.order_status;
    if (orderSt && orderSt !== 'ALL') {
      query.set('orderStatus', orderSt);
      query.set('order_status', orderSt);
    }

    const paymentSt = params?.paymentStatus || params?.payment_status;
    if (paymentSt && paymentSt !== 'ALL') {
      query.set('paymentStatus', paymentSt);
      query.set('payment_status', paymentSt);
    }

    const paymentMet = params?.paymentMethod || params?.payment_method;
    if (paymentMet && paymentMet !== 'ALL') {
      query.set('paymentMethod', paymentMet);
      query.set('payment_method', paymentMet);
    }

    if (params?.search?.trim()) {
      query.set('search', params.search.trim());
    }

    const start = params?.startDate || params?.start_date || params?.from;
    if (start) {
      query.set('startDate', start);
      query.set('start_date', start);
    }

    const end = params?.endDate || params?.end_date || params?.to;
    if (end) {
      query.set('endDate', end);
      query.set('end_date', end);
    }

    const minAmt = params?.minAmount ?? params?.min_amount;
    if (minAmt !== undefined && minAmt !== null) {
      query.set('minAmount', String(minAmt));
      query.set('min_amount', String(minAmt));
    }

    const maxAmt = params?.maxAmount ?? params?.max_amount;
    if (maxAmt !== undefined && maxAmt !== null) {
      query.set('maxAmount', String(maxAmt));
      query.set('max_amount', String(maxAmt));
    }

    const sortBy = params?.sortBy || params?.sort_by;
    if (sortBy) {
      query.set('sortBy', sortBy);
      query.set('sort_by', sortBy);
    }

    if (params?.sortOrder) {
      query.set('sortOrder', params.sortOrder);
    }

    if (params?.page) {
      query.set('page', String(params.page));
    }

    if (params?.limit) {
      query.set('limit', String(params.limit));
    }

    const qs = query.toString() ? `?${query.toString()}` : '';

    let res = await authFetch(`${API_BASE_URL}/admin/orders${qs}`);

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/admin/order${qs}`);
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to fetch admin orders.');
    }

    const json = await res.json();
    const data = json.data?.data || json.data || json;

    let itemsRaw: any[] = [];
    let pagination = {
      total: 0,
      page: params?.page || 1,
      limit: params?.limit || 20,
      totalPages: 1,
    };
    let metrics = data.metrics || json.metrics;

    if (Array.isArray(data.items)) {
      itemsRaw = data.items;
      if (data.pagination) {
        pagination = {
          total: Number(data.pagination.total ?? itemsRaw.length),
          page: Number(data.pagination.page ?? 1),
          limit: Number(data.pagination.limit ?? 20),
          totalPages: Number(data.pagination.totalPages ?? (Math.ceil(itemsRaw.length / 20) || 1)),
        };
      }
    } else if (Array.isArray(data)) {
      itemsRaw = data;
      pagination.total = itemsRaw.length;
      pagination.totalPages = Math.ceil(itemsRaw.length / pagination.limit) || 1;
    } else if (Array.isArray(json.items)) {
      itemsRaw = json.items;
      if (json.pagination) {
        pagination = {
          total: Number(json.pagination.total ?? itemsRaw.length),
          page: Number(json.pagination.page ?? 1),
          limit: Number(json.pagination.limit ?? 20),
          totalPages: Number(json.pagination.totalPages ?? (Math.ceil(itemsRaw.length / 20) || 1)),
        };
      }
    }

    const items = itemsRaw.map(normalizeAdminOrder);

    // Compute metrics if not provided by backend
    if (!metrics) {
      metrics = {
        totalOrders: pagination.total || items.length,
        totalRevenue: items
          .filter((o) => o.orderStatus !== 'CANCELLED')
          .reduce((sum, o) => sum + o.totalAmount, 0),
        pendingCount: items.filter((o) => o.orderStatus === 'PENDING').length,
        confirmedCount: items.filter((o) => o.orderStatus === 'CONFIRMED').length,
        processingCount: items.filter((o) => o.orderStatus === 'PROCESSING').length,
        shippedCount: items.filter((o) => o.orderStatus === 'SHIPPED').length,
        deliveredCount: items.filter((o) => o.orderStatus === 'DELIVERED').length,
        cancelledCount: items.filter((o) => o.orderStatus === 'CANCELLED').length,
      };
    }

    return {
      items,
      pagination,
      metrics,
    };
  },

  /**
   * GET /api/v1/admin/orders/:id
   * Fetches single admin order snapshot
   */
  async getById(id: string): Promise<Order> {
    let res = await authFetch(`${API_BASE_URL}/admin/orders/${encodeURIComponent(id)}`);

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/admin/order/${encodeURIComponent(id)}`);
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to fetch admin order details.');
    }

    const json = await res.json();
    const candidate = json.data?.data || json.data || json;
    return normalizeAdminOrder(candidate);
  },

  /**
   * PATCH /api/v1/admin/orders/:id
   * Full administrative update of an order
   */
  async update(id: string, dto: UpdateAdminOrderDto): Promise<Order> {
    const payload: Record<string, any> = {};

    if (dto.orderStatus) {
      payload.orderStatus = dto.orderStatus;
      payload.order_status = dto.orderStatus;
    }
    if (dto.paymentStatus) {
      payload.paymentStatus = dto.paymentStatus;
      payload.payment_status = dto.paymentStatus;
    }
    if (dto.trackingNumber !== undefined) {
      payload.trackingNumber = dto.trackingNumber;
      payload.tracking_number = dto.trackingNumber;
    }
    if (dto.courierPartner !== undefined) {
      payload.courierPartner = dto.courierPartner;
      payload.courier_partner = dto.courierPartner;
    }
    if (dto.trackingUrl !== undefined) {
      payload.trackingUrl = dto.trackingUrl;
      payload.tracking_url = dto.trackingUrl;
    }
    if (dto.paymentTransactionId !== undefined) {
      payload.paymentTransactionId = dto.paymentTransactionId;
      payload.payment_transaction_id = dto.paymentTransactionId;
    }
    if (dto.cancellationReason !== undefined) {
      payload.cancellationReason = dto.cancellationReason;
      payload.cancellation_reason = dto.cancellationReason;
    }
    if (dto.adminNotes !== undefined) {
      payload.adminNotes = dto.adminNotes;
      payload.admin_notes = dto.adminNotes;
    }

    let res = await authFetch(`${API_BASE_URL}/admin/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/admin/order/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to update administrative order.');
    }

    const json = await res.json();
    const candidate = json.data?.data || json.data || json;
    return normalizeAdminOrder(candidate);
  },

  /**
   * PATCH /api/v1/admin/orders/:id/status
   * Updates order fulfillment status (with optional cancellationReason, paymentStatus, paymentTransactionId)
   */
  async updateStatus(id: string, dto: UpdateAdminOrderStatusDto): Promise<Order> {
    const payload: Record<string, any> = {
      orderStatus: dto.orderStatus,
      order_status: dto.orderStatus,
    };

    if (dto.paymentStatus) {
      payload.paymentStatus = dto.paymentStatus;
      payload.payment_status = dto.paymentStatus;
    }
    if (dto.paymentTransactionId) {
      payload.paymentTransactionId = dto.paymentTransactionId;
      payload.payment_transaction_id = dto.paymentTransactionId;
    }
    if (dto.cancellationReason) {
      payload.cancellationReason = dto.cancellationReason;
      payload.cancellation_reason = dto.cancellationReason;
    }

    let res = await authFetch(`${API_BASE_URL}/admin/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/admin/order/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to update order status.');
    }

    const json = await res.json();
    const candidate = json.data?.data || json.data || json;
    return normalizeAdminOrder(candidate);
  },

  /**
   * PATCH /api/v1/admin/orders/:id/tracking
   * Updates shipping and tracking information (advances status to SHIPPED)
   * Note: trackingNumber is REQUIRED (@IsNotEmpty())
   */
  async updateTracking(id: string, dto: UpdateAdminOrderTrackingDto): Promise<Order> {
    const payload: Record<string, any> = {
      trackingNumber: dto.trackingNumber,
      tracking_number: dto.trackingNumber,
    };

    if (dto.courierPartner) {
      payload.courierPartner = dto.courierPartner;
      payload.courier_partner = dto.courierPartner;
    }
    if (dto.trackingUrl) {
      payload.trackingUrl = dto.trackingUrl;
      payload.tracking_url = dto.trackingUrl;
    }

    let res = await authFetch(`${API_BASE_URL}/admin/orders/${encodeURIComponent(id)}/tracking`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/admin/order/${encodeURIComponent(id)}/tracking`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to update tracking details.');
    }

    const json = await res.json();
    const candidate = json.data?.data || json.data || json;
    return normalizeAdminOrder(candidate);
  },

  /**
   * PATCH /api/v1/admin/orders/:id/payment
   * Updates payment status and transaction reference
   * Note: paymentStatus is REQUIRED (@IsNotEmpty())
   */
  async updatePayment(id: string, dto: UpdateAdminOrderPaymentDto): Promise<Order> {
    const payload: Record<string, any> = {
      paymentStatus: dto.paymentStatus,
      payment_status: dto.paymentStatus,
    };

    if (dto.paymentTransactionId) {
      payload.paymentTransactionId = dto.paymentTransactionId;
      payload.payment_transaction_id = dto.paymentTransactionId;
    }

    let res = await authFetch(`${API_BASE_URL}/admin/orders/${encodeURIComponent(id)}/payment`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/admin/order/${encodeURIComponent(id)}/payment`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to update payment status.');
    }

    const json = await res.json();
    const candidate = json.data?.data || json.data || json;
    return normalizeAdminOrder(candidate);
  },

  /**
   * PATCH /api/v1/admin/orders/:id/cancel
   * Administrative cancellation of order (triggers inventory restock)
   * Accepts reason or cancellationReason
   */
  async cancelOrder(id: string, dto?: CancelAdminOrderDto | string): Promise<Order> {
    const reasonText =
      typeof dto === 'string'
        ? dto
        : dto?.reason || dto?.cancellationReason || dto?.cancellation_reason || 'Administrative cancellation';

    const payload = {
      reason: reasonText,
      cancellationReason: reasonText,
      cancellation_reason: reasonText,
    };

    let res = await authFetch(`${API_BASE_URL}/admin/orders/${encodeURIComponent(id)}/cancel`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/admin/order/${encodeURIComponent(id)}/cancel`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to cancel order.');
    }

    const json = await res.json();
    const candidate = json.data?.data || json.data || json;
    return normalizeAdminOrder(candidate);
  },

  /**
   * GET /api/v1/admin/orders/analytics (or /stats)
   * High-level KPIs and velocity charts
   */
  async getAnalytics(): Promise<AdminOrdersAnalyticsResponse> {
    let res = await authFetch(`${API_BASE_URL}/admin/orders/analytics`);

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/admin/orders/stats`);
    }

    if (res.status === 404) {
      res = await authFetch(`${API_BASE_URL}/admin/order/analytics`);
    }

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.message || 'Failed to fetch order analytics.');
    }

    const json = await res.json();
    return json.data?.data || json.data || json;
  },
};
