import React, { useState, useEffect, useCallback } from 'react';
import {
  Package,
  Search,
  RefreshCw,
  Eye,
  Edit,
  Truck,
  CreditCard,
  Ban,
  SlidersHorizontal,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  MapPin,
  Copy,
  Check,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import {
  Order,
  OrderStatus,
  PaymentStatus,
  getOrderStatusBadge,
  getPaymentStatusBadge,
} from '@/features/orders';
import {
  adminOrderService,
  QueryAdminOrderDto,
  AdminOrderMetrics,
  AdminOrderPagination,
} from '@/features/admin';
import { Modal, Button } from '@/components/ui';
import { showToast } from '@/config/toast.config';
import { useAdminTheme } from '../../context/AdminThemeContext';
import { cn } from '@/lib/utils';

const STATUS_TABS: { label: string; value: string }[] = [
  { label: 'All Orders', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Crafting', value: 'PROCESSING' },
  { label: 'Shipped', value: 'SHIPPED' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const COURIER_PARTNERS = [
  'BlueDart',
  'Delhivery',
  'DTDC',
  'FedEx',
  'DHL Express',
  'India Post Speed Post',
  'Professional Couriers',
  'Shadowfax',
  'Ecom Express',
  'Bespoke Concierge',
];

export const AdminOrdersPage: React.FC = () => {
  const { isLight } = useAdminTheme();

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [pagination, setPagination] = useState<AdminOrderPagination>({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
  });
  const [metrics, setMetrics] = useState<AdminOrderMetrics>({
    totalOrders: 0,
    totalRevenue: 0,
    pendingCount: 0,
    confirmedCount: 0,
    processingCount: 0,
    shippedCount: 0,
    deliveredCount: 0,
    cancelledCount: 0,
  });

  // Filter States
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [minAmount, setMinAmount] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(20);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState<boolean>(false);

  // Modals
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [statusOrder, setStatusOrder] = useState<Order | null>(null);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);
  const [cancelOrderModal, setCancelOrderModal] = useState<Order | null>(null);
  const [fullEditOrder, setFullEditOrder] = useState<Order | null>(null);

  // Form State: Status Update
  const [statusVal, setStatusVal] = useState<OrderStatus>('CONFIRMED');
  const [statusPaymentVal, setStatusPaymentVal] = useState<PaymentStatus>('PENDING');
  const [statusTxId, setStatusTxId] = useState<string>('');
  const [statusCancelReason, setStatusCancelReason] = useState<string>('');
  const [isSubmittingStatus, setIsSubmittingStatus] = useState<boolean>(false);

  // Form State: Tracking Update (trackingNumber REQUIRED)
  const [trackNumber, setTrackNumber] = useState<string>('');
  const [courierPartner, setCourierPartner] = useState<string>('BlueDart');
  const [customCourier, setCustomCourier] = useState<string>('');
  const [trackUrl, setTrackUrl] = useState<string>('');
  const [isSubmittingTracking, setIsSubmittingTracking] = useState<boolean>(false);

  // Form State: Payment Update (paymentStatus REQUIRED)
  const [paymentStatusVal, setPaymentStatusVal] = useState<PaymentStatus>('PAID');
  const [paymentTxId, setPaymentTxId] = useState<string>('');
  const [isSubmittingPayment, setIsSubmittingPayment] = useState<boolean>(false);

  // Form State: Admin Cancel Order
  const [cancelReason, setCancelReason] = useState<string>('');
  const [isSubmittingCancel, setIsSubmittingCancel] = useState<boolean>(false);

  // Form State: Full Administrative Edit
  const [editOrderStatus, setEditOrderStatus] = useState<OrderStatus>('CONFIRMED');
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>('PENDING');
  const [editTrackingNum, setEditTrackingNum] = useState<string>('');
  const [editCourier, setEditCourier] = useState<string>('');
  const [editTrackUrl, setEditTrackUrl] = useState<string>('');
  const [editTxId, setEditTxId] = useState<string>('');
  const [editAdminNotes, setEditAdminNotes] = useState<string>('');
  const [editCancelReason, setEditCancelReason] = useState<string>('');
  const [isSubmittingFullEdit, setIsSubmittingFullEdit] = useState<boolean>(false);

  // Copied state indicator
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Fetch Orders
  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: QueryAdminOrderDto = {
        page: currentPage,
        limit,
        sortBy,
        sortOrder,
      };

      if (statusFilter !== 'ALL') params.orderStatus = statusFilter;
      if (paymentFilter !== 'ALL') params.paymentStatus = paymentFilter;
      if (methodFilter !== 'ALL') params.paymentMethod = methodFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (minAmount && !isNaN(Number(minAmount))) params.minAmount = Number(minAmount);
      if (maxAmount && !isNaN(Number(maxAmount))) params.maxAmount = Number(maxAmount);

      const res = await adminOrderService.getAll(params);
      setOrders(res.items);
      setPagination(res.pagination);
      if (res.metrics) {
        setMetrics(res.metrics);
      }
    } catch (err: any) {
      console.error('Failed to load admin orders:', err);
      showToast({
        type: 'error',
        title: 'Error Loading Orders',
        message: err?.message || 'Could not fetch admin orders from server.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [
    currentPage,
    limit,
    statusFilter,
    paymentFilter,
    methodFilter,
    searchQuery,
    startDate,
    endDate,
    minAmount,
    maxAmount,
    sortBy,
    sortOrder,
  ]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Reset all filters
  const handleResetFilters = () => {
    setStatusFilter('ALL');
    setPaymentFilter('ALL');
    setMethodFilter('ALL');
    setSearchQuery('');
    setStartDate('');
    setEndDate('');
    setMinAmount('');
    setMaxAmount('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setCurrentPage(1);
    setIsFilterDrawerOpen(false);
  };

  // 1. OPEN STATUS MODAL
  const handleOpenStatusModal = (order: Order) => {
    setStatusOrder(order);
    setStatusVal(order.orderStatus);
    setStatusPaymentVal(order.paymentStatus);
    setStatusTxId(order.paymentTransactionId || '');
    setStatusCancelReason(order.cancellationReason || '');
  };

  // 1. SUBMIT STATUS UPDATE (PATCH /api/v1/admin/orders/:id/status)
  const handleSubmitStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusOrder) return;

    if (statusVal === 'CANCELLED' && !statusCancelReason.trim()) {
      showToast({
        type: 'error',
        title: 'Cancellation Reason Required',
        message: 'Please provide a reason for cancelling this consignment.',
      });
      return;
    }

    setIsSubmittingStatus(true);
    try {
      const updated = await adminOrderService.updateStatus(statusOrder.id || statusOrder.orderNumber, {
        orderStatus: statusVal,
        paymentStatus: statusPaymentVal,
        paymentTransactionId: statusTxId.trim() || undefined,
        cancellationReason: statusCancelReason.trim() || undefined,
      });

      showToast({
        type: 'success',
        title: 'Status Updated',
        message: `Order #${updated.orderNumber} advanced to ${updated.orderStatus}.`,
      });

      setStatusOrder(null);
      await fetchOrders();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Status Update Failed',
        message: err?.message || 'Could not update order status.',
      });
    } finally {
      setIsSubmittingStatus(false);
    }
  };

  // 2. OPEN TRACKING MODAL
  const handleOpenTrackingModal = (order: Order) => {
    setTrackingOrder(order);
    setTrackNumber(order.trackingNumber || '');
    const isCustom = order.courierPartner && !COURIER_PARTNERS.includes(order.courierPartner);
    if (isCustom) {
      setCourierPartner('Other');
      setCustomCourier(order.courierPartner || '');
    } else {
      setCourierPartner(order.courierPartner || 'BlueDart');
      setCustomCourier('');
    }
    setTrackUrl(order.trackingUrl || '');
  };

  // 2. SUBMIT TRACKING UPDATE (PATCH /api/v1/admin/orders/:id/tracking)
  // trackingNumber is REQUIRED
  const handleSubmitTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingOrder) return;

    if (!trackNumber.trim()) {
      showToast({
        type: 'error',
        title: 'Tracking Number Required',
        message: 'A valid courier consignment / tracking number is required by the backend API.',
      });
      return;
    }

    const resolvedCourier = courierPartner === 'Other' ? customCourier.trim() : courierPartner;

    setIsSubmittingTracking(true);
    try {
      const updated = await adminOrderService.updateTracking(
        trackingOrder.id || trackingOrder.orderNumber,
        {
          trackingNumber: trackNumber.trim(),
          courierPartner: resolvedCourier || undefined,
          trackingUrl: trackUrl.trim() || undefined,
        }
      );

      showToast({
        type: 'success',
        title: 'Tracking Dispatched',
        message: `Consignment #${updated.orderNumber} tracking saved. Order status marked SHIPPED.`,
      });

      setTrackingOrder(null);
      await fetchOrders();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Tracking Update Failed',
        message: err?.message || 'Could not update tracking details.',
      });
    } finally {
      setIsSubmittingTracking(false);
    }
  };

  // 3. OPEN PAYMENT MODAL
  const handleOpenPaymentModal = (order: Order) => {
    setPaymentOrder(order);
    setPaymentStatusVal(order.paymentStatus || 'PAID');
    setPaymentTxId(order.paymentTransactionId || '');
  };

  // 3. SUBMIT PAYMENT UPDATE (PATCH /api/v1/admin/orders/:id/payment)
  // paymentStatus is REQUIRED
  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentOrder) return;

    setIsSubmittingPayment(true);
    try {
      const updated = await adminOrderService.updatePayment(paymentOrder.id || paymentOrder.orderNumber, {
        paymentStatus: paymentStatusVal,
        paymentTransactionId: paymentTxId.trim() || undefined,
      });

      showToast({
        type: 'success',
        title: 'Payment Status Updated',
        message: `Order #${updated.orderNumber} payment marked as ${updated.paymentStatus}.`,
      });

      setPaymentOrder(null);
      await fetchOrders();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Payment Update Failed',
        message: err?.message || 'Could not update payment status.',
      });
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  // 4. OPEN CANCEL MODAL
  const handleOpenCancelModal = (order: Order) => {
    setCancelOrderModal(order);
    setCancelReason('');
  };

  // 4. SUBMIT CANCEL ORDER (PATCH /api/v1/admin/orders/:id/cancel)
  const handleSubmitCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelOrderModal) return;

    if (!cancelReason.trim()) {
      showToast({
        type: 'error',
        title: 'Cancellation Reason Required',
        message: 'Please provide a valid reason for administrative cancellation and inventory restock.',
      });
      return;
    }

    setIsSubmittingCancel(true);
    try {
      const updated = await adminOrderService.cancelOrder(
        cancelOrderModal.id || cancelOrderModal.orderNumber,
        {
          reason: cancelReason.trim(),
        }
      );

      showToast({
        type: 'success',
        title: 'Consignment Cancelled',
        message: `Order #${updated.orderNumber} cancelled. Garment quantities restocked to inventory.`,
      });

      setCancelOrderModal(null);
      await fetchOrders();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Cancellation Failed',
        message: err?.message || 'Could not cancel order.',
      });
    } finally {
      setIsSubmittingCancel(false);
    }
  };

  // 5. OPEN FULL EDIT MODAL
  const handleOpenFullEditModal = (order: Order) => {
    setFullEditOrder(order);
    setEditOrderStatus(order.orderStatus);
    setEditPaymentStatus(order.paymentStatus);
    setEditTrackingNum(order.trackingNumber || '');
    setEditCourier(order.courierPartner || '');
    setEditTrackUrl(order.trackingUrl || '');
    setEditTxId(order.paymentTransactionId || '');
    setEditAdminNotes(order.adminNotes || '');
    setEditCancelReason(order.cancellationReason || '');
  };

  // 5. SUBMIT FULL ADMINISTRATIVE UPDATE (PATCH /api/v1/admin/orders/:id)
  const handleSubmitFullEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullEditOrder) return;

    setIsSubmittingFullEdit(true);
    try {
      const updated = await adminOrderService.update(fullEditOrder.id || fullEditOrder.orderNumber, {
        orderStatus: editOrderStatus,
        paymentStatus: editPaymentStatus,
        trackingNumber: editTrackingNum.trim() || undefined,
        courierPartner: editCourier.trim() || undefined,
        trackingUrl: editTrackUrl.trim() || undefined,
        paymentTransactionId: editTxId.trim() || undefined,
        adminNotes: editAdminNotes.trim() || undefined,
        cancellationReason: editCancelReason.trim() || undefined,
      });

      showToast({
        type: 'success',
        title: 'Consignment Updated',
        message: `Order #${updated.orderNumber} successfully updated.`,
      });

      setFullEditOrder(null);
      await fetchOrders();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        message: err?.message || 'Could not update order.',
      });
    } finally {
      setIsSubmittingFullEdit(false);
    }
  };

  const hasActiveFilters =
    statusFilter !== 'ALL' ||
    paymentFilter !== 'ALL' ||
    methodFilter !== 'ALL' ||
    searchQuery.trim() !== '' ||
    startDate !== '' ||
    endDate !== '' ||
    minAmount !== '' ||
    maxAmount !== '';

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Editorial Header */}
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b transition-colors',
          isLight ? 'border-[#e8e4de]' : 'border-[#26221f]'
        )}
      >
        <div>
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                'p-2 rounded border transition-colors',
                isLight
                  ? 'bg-[#f4eee6] text-[#6d4d3c] border-[#dfd4c7]'
                  : 'bg-[#29221b] text-[#c9a87c] border-[#4d3a2b]'
              )}
            >
              <Package size={20} />
            </span>
            <div>
              <h1
                className={cn(
                  'font-serif text-2xl uppercase tracking-wider font-medium',
                  isLight ? 'text-[#1c1917]' : 'text-neutral-100'
                )}
              >
                Orders & Consignments
              </h1>
              <p
                className={cn(
                  'text-xs mt-0.5',
                  isLight ? 'text-[#78716c]' : 'text-neutral-400'
                )}
              >
                Manage patron consignments, dispatch logistics, payment settlements, and inventory restock workflows.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
            className={cn(
              'px-3.5 py-2 rounded border text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer',
              hasActiveFilters
                ? isLight
                  ? 'bg-[#6d4d3c] text-white border-[#6d4d3c]'
                  : 'bg-[#c9a87c] text-neutral-950 border-[#c9a87c] font-bold'
                : isLight
                ? 'bg-white text-[#44403c] border-[#e8e4de] hover:bg-[#faf7f2]'
                : 'bg-[#191715] text-neutral-300 border-[#332e29] hover:bg-[#24201c]'
            )}
          >
            <SlidersHorizontal size={13} />
            <span>Filters {hasActiveFilters && '• Active'}</span>
          </button>

          <button
            type="button"
            onClick={fetchOrders}
            disabled={isLoading}
            className={cn(
              'p-2 text-xs font-mono rounded border transition-colors flex items-center gap-1.5 cursor-pointer',
              isLight
                ? 'bg-white text-[#44403c] border-[#e8e4de] hover:bg-[#faf7f2]'
                : 'bg-[#191715] text-neutral-300 border-[#332e29] hover:bg-[#24201c]'
            )}
            title="Refresh Consignments"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div
          className={cn(
            'p-4 rounded-xl border transition-colors',
            isLight
              ? 'bg-white border-[#e8e4de] shadow-xs'
              : 'bg-[#141414] border-[#2b2723]'
          )}
        >
          <span
            className={cn(
              'text-[10px] uppercase tracking-widest font-mono block mb-1',
              isLight ? 'text-[#78716c]' : 'text-neutral-500'
            )}
          >
            Total Orders
          </span>
          <span
            className={cn(
              'text-2xl font-serif font-medium',
              isLight ? 'text-[#1c1917]' : 'text-neutral-100'
            )}
          >
            {metrics.totalOrders ?? pagination.total}
          </span>
        </div>

        <div
          className={cn(
            'p-4 rounded-xl border transition-colors',
            isLight
              ? 'bg-white border-[#e8e4de] shadow-xs'
              : 'bg-[#141414] border-[#2b2723]'
          )}
        >
          <span className="text-[10px] uppercase tracking-widest text-amber-500 font-mono block mb-1">
            Pending / Awaiting
          </span>
          <span className="text-2xl font-serif text-amber-400 font-medium">
            {metrics.pendingCount || 0}
          </span>
        </div>

        <div
          className={cn(
            'p-4 rounded-xl border transition-colors',
            isLight
              ? 'bg-white border-[#e8e4de] shadow-xs'
              : 'bg-[#141414] border-[#2b2723]'
          )}
        >
          <span className="text-[10px] uppercase tracking-widest text-blue-500 font-mono block mb-1">
            Confirmed & Crafting
          </span>
          <span className="text-2xl font-serif text-blue-400 font-medium">
            {(metrics.confirmedCount || 0) + (metrics.processingCount || 0)}
          </span>
        </div>

        <div
          className={cn(
            'p-4 rounded-xl border transition-colors',
            isLight
              ? 'bg-white border-[#e8e4de] shadow-xs'
              : 'bg-[#141414] border-[#2b2723]'
          )}
        >
          <span className="text-[10px] uppercase tracking-widest text-purple-500 font-mono block mb-1">
            In Transit / Shipped
          </span>
          <span className="text-2xl font-serif text-purple-400 font-medium">
            {metrics.shippedCount || 0}
          </span>
        </div>

        <div
          className={cn(
            'p-4 rounded-xl border transition-colors',
            isLight
              ? 'bg-white border-[#e8e4de] shadow-xs'
              : 'bg-[#141414] border-[#2b2723]'
          )}
        >
          <span className="text-[10px] uppercase tracking-widest text-emerald-500 font-mono block mb-1">
            Delivered
          </span>
          <span className="text-2xl font-serif text-emerald-400 font-medium">
            {metrics.deliveredCount || 0}
          </span>
        </div>

        <div
          className={cn(
            'p-4 rounded-xl border transition-colors',
            isLight
              ? 'bg-white border-[#e8e4de] shadow-xs'
              : 'bg-[#141414] border-[#2b2723]'
          )}
        >
          <span
            className={cn(
              'text-[10px] uppercase tracking-widest font-mono block mb-1',
              isLight ? 'text-[#6d4d3c]' : 'text-[#c9a87c]'
            )}
          >
            Gross Revenue
          </span>
          <span
            className={cn(
              'text-2xl font-serif font-medium',
              isLight ? 'text-[#6d4d3c]' : 'text-[#e0cfba]'
            )}
          >
            ₹{Number(metrics.totalRevenue || 0).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Filter Toolbar & Status Tabs */}
      <div
        className={cn(
          'p-4 rounded-xl border transition-colors space-y-4',
          isLight
            ? 'bg-white border-[#e8e4de] shadow-xs'
            : 'bg-[#141414] border-[#2b2723]'
        )}
      >
        {/* Status Horizontal Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
          {STATUS_TABS.map((tab) => {
            const isSelected = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setCurrentPage(1);
                }}
                className={cn(
                  'px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap cursor-pointer',
                  isSelected
                    ? isLight
                      ? 'bg-[#6d4d3c] text-white font-medium'
                      : 'bg-[#29221b] text-[#e0cfba] font-medium border border-[#4d3a2b]'
                    : isLight
                    ? 'text-[#78716c] hover:text-[#1c1917] hover:bg-[#f5f2eb]'
                    : 'text-neutral-400 hover:text-white hover:bg-[#1a1816]'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search & Quick Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-6 relative">
            <Search size={14} className="absolute left-3.5 top-3 text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by Order #, Patron Name, Phone, City, Tracking #..."
              className={cn(
                'w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border outline-none transition-colors font-sans',
                isLight
                  ? 'bg-[#faf7f2] border-[#e8e4de] text-[#1c1917] placeholder:text-[#a8a29e] focus:border-[#6d4d3c]'
                  : 'bg-[#1b1917] border-[#332e29] text-neutral-200 placeholder:text-neutral-500 focus:border-[#c9a87c]'
              )}
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value);
                setCurrentPage(1);
              }}
              className={cn(
                'w-full py-2 px-3 text-xs rounded-lg border outline-none transition-colors font-mono',
                isLight
                  ? 'bg-[#faf7f2] border-[#e8e4de] text-[#1c1917] focus:border-[#6d4d3c]'
                  : 'bg-[#1b1917] border-[#332e29] text-neutral-300 focus:border-[#c9a87c]'
              )}
            >
              <option value="ALL">All Payments</option>
              <option value="PAID">PAID</option>
              <option value="PENDING">PENDING</option>
              <option value="FAILED">FAILED</option>
              <option value="REFUNDED">REFUNDED</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={methodFilter}
              onChange={(e) => {
                setMethodFilter(e.target.value);
                setCurrentPage(1);
              }}
              className={cn(
                'w-full py-2 px-3 text-xs rounded-lg border outline-none transition-colors font-mono',
                isLight
                  ? 'bg-[#faf7f2] border-[#e8e4de] text-[#1c1917] focus:border-[#6d4d3c]'
                  : 'bg-[#1b1917] border-[#332e29] text-neutral-300 focus:border-[#c9a87c]'
              )}
            >
              <option value="ALL">All Payment Methods</option>
              <option value="COD">COD (Cash on Delivery)</option>
              <option value="ONLINE">Online Payment</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Credit / Debit Card</option>
              <option value="NETBANKING">Net Banking</option>
            </select>
          </div>
        </div>

        {/* Advanced Filters Expandable Drawer */}
        {isFilterDrawerOpen && (
          <div
            className={cn(
              'pt-4 mt-2 border-t grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono',
              isLight ? 'border-[#e8e4de]' : 'border-[#26221f]'
            )}
          >
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1">
                Start Date (From)
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setCurrentPage(1);
                }}
                className={cn(
                  'w-full p-2 text-xs rounded border outline-none',
                  isLight
                    ? 'bg-[#faf7f2] border-[#e8e4de] text-[#1c1917]'
                    : 'bg-[#1b1917] border-[#332e29] text-neutral-200'
                )}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1">
                End Date (To)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setCurrentPage(1);
                }}
                className={cn(
                  'w-full p-2 text-xs rounded border outline-none',
                  isLight
                    ? 'bg-[#faf7f2] border-[#e8e4de] text-[#1c1917]'
                    : 'bg-[#1b1917] border-[#332e29] text-neutral-200'
                )}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1">
                Min Investment (₹)
              </label>
              <input
                type="number"
                value={minAmount}
                placeholder="e.g. 5000"
                onChange={(e) => {
                  setMinAmount(e.target.value);
                  setCurrentPage(1);
                }}
                className={cn(
                  'w-full p-2 text-xs rounded border outline-none',
                  isLight
                    ? 'bg-[#faf7f2] border-[#e8e4de] text-[#1c1917]'
                    : 'bg-[#1b1917] border-[#332e29] text-neutral-200'
                )}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1">
                Max Investment (₹)
              </label>
              <input
                type="number"
                value={maxAmount}
                placeholder="e.g. 50000"
                onChange={(e) => {
                  setMaxAmount(e.target.value);
                  setCurrentPage(1);
                }}
                className={cn(
                  'w-full p-2 text-xs rounded border outline-none',
                  isLight
                    ? 'bg-[#faf7f2] border-[#e8e4de] text-[#1c1917]'
                    : 'bg-[#1b1917] border-[#332e29] text-neutral-200'
                )}
              />
            </div>

            <div className="sm:col-span-4 flex items-center justify-between pt-2">
              <span className="text-[11px] text-neutral-500">
                Sorted by <strong className="text-neutral-300 font-mono">{sortBy}</strong> ({sortOrder.toUpperCase()})
              </span>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-[#c9a87c] hover:underline cursor-pointer flex items-center gap-1 font-mono uppercase"
              >
                <X size={12} />
                <span>Reset All Filters</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Consignments Data Table */}
      <div
        className={cn(
          'overflow-hidden rounded-xl border shadow-xl transition-colors',
          isLight
            ? 'bg-white border-[#e8e4de]'
            : 'bg-[#141414] border-[#2e2a27]'
        )}
      >
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="py-24 text-center">
              <div className="w-8 h-8 border-2 border-[#c9a87c] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p
                className={cn(
                  'text-xs font-mono uppercase tracking-widest',
                  isLight ? 'text-[#78716c]' : 'text-neutral-400'
                )}
              >
                Loading Consignment Pipeline...
              </p>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-24 text-center">
              <Package size={40} className="text-neutral-600 mx-auto mb-3" />
              <p
                className={cn(
                  'font-serif text-lg uppercase tracking-wider',
                  isLight ? 'text-[#1c1917]' : 'text-neutral-200'
                )}
              >
                No Consignments Found
              </p>
              <p
                className={cn(
                  'text-xs mt-1 max-w-sm mx-auto',
                  isLight ? 'text-[#78716c]' : 'text-neutral-500'
                )}
              >
                No patron orders match your current query parameters or status filters.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 px-4 py-2 rounded bg-[#1c1917] text-[#c9a87c] text-xs font-mono uppercase border border-[#332e29] hover:bg-[#26221f] transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead
                className={cn(
                  'border-b font-mono uppercase text-[10px] tracking-wider transition-colors',
                  isLight
                    ? 'bg-[#faf7f2] border-[#e8e4de] text-[#78716c]'
                    : 'bg-[#1b1917] border-[#2e2a27] text-neutral-400'
                )}
              >
                <tr>
                  <th className="py-3.5 px-4 font-medium">Consignment</th>
                  <th className="py-3.5 px-4 font-medium">Patron Details</th>
                  <th className="py-3.5 px-4 font-medium">Pieces</th>
                  <th className="py-3.5 px-4 font-medium">Investment</th>
                  <th className="py-3.5 px-4 font-medium">Payment</th>
                  <th className="py-3.5 px-4 font-medium">Fulfillment Status</th>
                  <th className="py-3.5 px-4 font-medium">Logistics & Tracking</th>
                  <th className="py-3.5 px-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody
                className={cn(
                  'divide-y transition-colors',
                  isLight ? 'divide-[#f0ece5]' : 'divide-[#24201d]'
                )}
              >
                {orders.map((order) => {
                  const dateStr = new Date(order.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });
                  const timeStr = new Date(order.createdAt).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  const patronName = order.customer?.name || order.shippingAddress?.name || 'Valued Patron';
                  const patronPhone = order.customer?.phone || order.shippingAddress?.phone || '';
                  const patronCity = order.shippingAddress?.city || '';
                  const itemCount = order.itemCount || order.items?.length || 0;

                  return (
                    <tr
                      key={order.id || order.orderNumber}
                      className={cn(
                        'transition-colors group',
                        isLight ? 'hover:bg-[#faf7f2]' : 'hover:bg-[#181614]'
                      )}
                    >
                      {/* Order Number & Placed Time */}
                      <td className="py-3.5 px-4 font-mono">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              'font-medium text-xs',
                              isLight ? 'text-[#1c1917]' : 'text-neutral-200'
                            )}
                          >
                            #{order.orderNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(order.orderNumber, `order-${order.id}`)}
                            className="text-neutral-500 hover:text-[#c9a87c] transition-colors"
                            title="Copy Order #"
                          >
                            {copiedKey === `order-${order.id}` ? (
                              <Check size={11} className="text-emerald-400" />
                            ) : (
                              <Copy size={11} />
                            )}
                          </button>
                        </div>
                        <div className="text-[10px] text-neutral-500 flex items-center gap-1 mt-0.5">
                          <span>{dateStr}</span>
                          <span>·</span>
                          <span>{timeStr}</span>
                        </div>
                      </td>

                      {/* Customer Info */}
                      <td className="py-3.5 px-4">
                        <div
                          className={cn(
                            'font-serif uppercase font-medium text-xs',
                            isLight ? 'text-[#1c1917]' : 'text-neutral-200'
                          )}
                        >
                          {patronName}
                        </div>
                        <div className="text-[11px] text-neutral-400">
                          {patronCity}
                          {order.shippingAddress?.state ? `, ${order.shippingAddress.state}` : ''}
                        </div>
                        {patronPhone && (
                          <div className="text-[10px] text-neutral-500 font-mono">
                            +91 {patronPhone}
                          </div>
                        )}
                      </td>

                      {/* Items Count and Preview */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-neutral-300">
                          {itemCount} {itemCount === 1 ? 'piece' : 'pieces'}
                        </span>
                        <div className="text-[10px] text-neutral-500 truncate max-w-[150px]">
                          {order.items[0]?.productName || 'Garment'}
                          {itemCount > 1 ? ` +${itemCount - 1} more` : ''}
                        </div>
                      </td>

                      {/* Total Amount */}
                      <td className="py-3.5 px-4 font-serif font-medium text-sm text-neutral-100">
                        ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                      </td>

                      {/* Payment Status & Method */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={cn(
                              'font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded border',
                              isLight
                                ? 'bg-[#f5f5f4] border-[#e7e5e4] text-[#57534e]'
                                : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                            )}
                          >
                            {order.paymentMethod}
                          </span>
                          {getPaymentStatusBadge(order.paymentStatus)}
                        </div>
                      </td>

                      {/* Fulfillment Status */}
                      <td className="py-3.5 px-4">
                        {getOrderStatusBadge(order.orderStatus)}
                      </td>

                      {/* Logistics & Tracking */}
                      <td className="py-3.5 px-4">
                        {order.trackingNumber ? (
                          <div className="space-y-0.5 font-mono text-[11px]">
                            <div className="flex items-center gap-1.5 text-[#c9a87c]">
                              <Truck size={12} />
                              <span className="font-medium truncate max-w-[120px]">
                                {order.courierPartner || 'Courier'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-neutral-400 text-[10px]">
                              <span>{order.trackingNumber}</span>
                              {order.trackingUrl && (
                                <a
                                  href={order.trackingUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-neutral-500 hover:text-white"
                                  title="Open tracking page"
                                >
                                  <ExternalLink size={10} />
                                </a>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[10px] text-neutral-500 font-mono italic">
                            Unassigned
                          </span>
                        )}
                      </td>

                      {/* Action Triggers */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          {/* View details */}
                          <button
                            type="button"
                            onClick={() => setViewingOrder(order)}
                            className="p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded transition-colors cursor-pointer"
                            title="View Consignment Details"
                          >
                            <Eye size={14} />
                          </button>

                          {/* Update Status */}
                          <button
                            type="button"
                            onClick={() => handleOpenStatusModal(order)}
                            className="p-1.5 text-[#c9a87c] hover:text-[#e0cfba] hover:bg-neutral-800 rounded transition-colors cursor-pointer"
                            title="Update Fulfillment Status"
                          >
                            <Edit size={14} />
                          </button>

                          {/* Tracking & Dispatch */}
                          <button
                            type="button"
                            onClick={() => handleOpenTrackingModal(order)}
                            className="p-1.5 text-purple-400 hover:text-purple-300 hover:bg-neutral-800 rounded transition-colors cursor-pointer"
                            title="Update Tracking & Dispatch Info"
                          >
                            <Truck size={14} />
                          </button>

                          {/* Update Payment */}
                          <button
                            type="button"
                            onClick={() => handleOpenPaymentModal(order)}
                            className="p-1.5 text-emerald-400 hover:text-emerald-300 hover:bg-neutral-800 rounded transition-colors cursor-pointer"
                            title="Update Payment Settlement"
                          >
                            <CreditCard size={14} />
                          </button>

                          {/* Cancel Order */}
                          {order.orderStatus !== 'CANCELLED' && order.orderStatus !== 'DELIVERED' && (
                            <button
                              type="button"
                              onClick={() => handleOpenCancelModal(order)}
                              className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-neutral-800 rounded transition-colors cursor-pointer"
                              title="Cancel Order & Restock Inventory"
                            >
                              <Ban size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Bar */}
        {orders.length > 0 && (
          <div
            className={cn(
              'p-3.5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono transition-colors',
              isLight
                ? 'bg-[#faf7f2] border-[#e8e4de] text-[#78716c]'
                : 'bg-[#181614] border-[#2e2a27] text-neutral-400'
            )}
          >
            <div className="flex items-center gap-2">
              <span>Show</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className={cn(
                  'px-2 py-1 rounded border outline-none font-mono text-xs',
                  isLight
                    ? 'bg-white border-[#e8e4de] text-[#1c1917]'
                    : 'bg-[#1b1917] border-[#332e29] text-neutral-200'
                )}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              <span>per page</span>
              <span className="text-neutral-500 ml-2">
                (Page {pagination.page} of {pagination.totalPages || 1} · Total {pagination.total} orders)
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1 || isLoading}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1.5 rounded border border-[#332e29] bg-[#191715] text-neutral-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#24201c] transition-colors cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft size={13} />
                <span>Prev</span>
              </button>

              <button
                type="button"
                disabled={currentPage >= pagination.totalPages || isLoading}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-2.5 py-1.5 rounded border border-[#332e29] bg-[#191715] text-neutral-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#24201c] transition-colors cursor-pointer flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================
          MODAL 1: FULFILLMENT STATUS UPDATE
          PATCH /api/v1/admin/orders/:id/status
      ======================================================== */}
      {statusOrder && (
        <Modal
          isOpen={Boolean(statusOrder)}
          onClose={() => setStatusOrder(null)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSubmitStatus} className="text-left space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
              <Edit size={16} className="text-[#c9a87c]" />
              <h3 className="font-serif text-base uppercase tracking-wider text-neutral-100">
                Update Fulfillment Status #{statusOrder.orderNumber}
              </h3>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5 font-sans">
                Order Status
              </label>
              <select
                value={statusVal}
                onChange={(e) => setStatusVal(e.target.value as OrderStatus)}
                className="w-full bg-[#1b1917] border border-[#332e29] focus:border-[#c9a87c] rounded p-2.5 text-xs text-neutral-200 outline-none font-mono"
              >
                <option value="PENDING">PENDING (Awaiting Confirmation)</option>
                <option value="CONFIRMED">CONFIRMED (Accepted Consignment)</option>
                <option value="PROCESSING">PROCESSING (In Atelier Crafting)</option>
                <option value="SHIPPED">SHIPPED (En Route / Dispatched)</option>
                <option value="DELIVERED">DELIVERED (Safely Received)</option>
                <option value="CANCELLED">CANCELLED (Terminated with Restock)</option>
              </select>
            </div>

            {statusVal === 'CANCELLED' && (
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-rose-400 mb-1.5 font-sans">
                  Cancellation Reason (Required)
                </label>
                <textarea
                  required
                  rows={2}
                  value={statusCancelReason}
                  onChange={(e) => setStatusCancelReason(e.target.value)}
                  placeholder="Provide detailed cancellation explanation for customer and inventory audit log..."
                  className="w-full bg-[#1b1917] border border-rose-900 focus:border-rose-500 rounded p-2.5 text-xs text-neutral-200 outline-none font-sans placeholder:text-neutral-600"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5 font-sans">
                Payment Status
              </label>
              <select
                value={statusPaymentVal}
                onChange={(e) => setStatusPaymentVal(e.target.value as PaymentStatus)}
                className="w-full bg-[#1b1917] border border-[#332e29] focus:border-[#c9a87c] rounded p-2.5 text-xs text-neutral-200 outline-none font-mono"
              >
                <option value="PENDING">PENDING</option>
                <option value="PAID">PAID</option>
                <option value="FAILED">FAILED</option>
                <option value="REFUNDED">REFUNDED</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5 font-sans">
                Payment Transaction Reference (Optional)
              </label>
              <input
                type="text"
                value={statusTxId}
                onChange={(e) => setStatusTxId(e.target.value)}
                placeholder="e.g. pay_9812739103 or UPI Ref"
                className="w-full bg-[#1b1917] border border-[#332e29] focus:border-[#c9a87c] rounded p-2.5 text-xs text-neutral-200 outline-none font-mono placeholder:text-neutral-600"
              />
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setStatusOrder(null)}
                disabled={isSubmittingStatus}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="filled"
                size="sm"
                isLoading={isSubmittingStatus}
                className={cn(
                  isLight
                    ? 'bg-[#54382c] border-[#54382c] text-white hover:bg-[#3e271d] hover:text-white'
                    : 'bg-[#c9a87c] border-[#c9a87c] text-neutral-950 hover:bg-[#b89566] hover:text-neutral-950'
                )}
              >
                Save Status
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================
          MODAL 2: LOGISTICS, DISPATCH & TRACKING
          PATCH /api/v1/admin/orders/:id/tracking
          Note: trackingNumber is REQUIRED (@IsNotEmpty())
      ======================================================== */}
      {trackingOrder && (
        <Modal
          isOpen={Boolean(trackingOrder)}
          onClose={() => setTrackingOrder(null)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSubmitTracking} className="text-left space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
              <Truck size={16} className="text-purple-400" />
              <h3 className="font-serif text-base uppercase tracking-wider text-neutral-100">
                Dispatch & Tracking #{trackingOrder.orderNumber}
              </h3>
            </div>

            <div className="p-3 bg-purple-950/30 border border-purple-900/50 rounded text-xs text-purple-200 leading-relaxed font-sans">
              Updating courier tracking details will automatically advance order status to{' '}
              <strong className="text-purple-300 font-mono">SHIPPED</strong> and record the dispatch timestamp.
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5 font-sans">
                Tracking / Consignment Number <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={trackNumber}
                onChange={(e) => setTrackNumber(e.target.value)}
                placeholder="e.g. BLUEDART-88291039"
                className="w-full bg-[#1b1917] border border-[#332e29] focus:border-purple-400 rounded p-2.5 text-xs text-neutral-200 outline-none font-mono placeholder:text-neutral-600"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5 font-sans">
                Courier Partner
              </label>
              <select
                value={courierPartner}
                onChange={(e) => setCourierPartner(e.target.value)}
                className="w-full bg-[#1b1917] border border-[#332e29] focus:border-purple-400 rounded p-2.5 text-xs text-neutral-200 outline-none font-sans"
              >
                {COURIER_PARTNERS.map((cp) => (
                  <option key={cp} value={cp}>
                    {cp}
                  </option>
                ))}
                <option value="Other">Other / Custom Logistics</option>
              </select>
            </div>

            {courierPartner === 'Other' && (
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5 font-sans">
                  Custom Courier Partner Name
                </label>
                <input
                  type="text"
                  required
                  value={customCourier}
                  onChange={(e) => setCustomCourier(e.target.value)}
                  placeholder="Enter logistics carrier name..."
                  className="w-full bg-[#1b1917] border border-[#332e29] focus:border-purple-400 rounded p-2.5 text-xs text-neutral-200 outline-none font-sans placeholder:text-neutral-600"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5 font-sans">
                Consignment Tracking URL (Optional)
              </label>
              <input
                type="url"
                value={trackUrl}
                onChange={(e) => setTrackUrl(e.target.value)}
                placeholder="https://www.bluedart.com/track/..."
                className="w-full bg-[#1b1917] border border-[#332e29] focus:border-purple-400 rounded p-2.5 text-xs text-neutral-200 outline-none font-mono placeholder:text-neutral-600"
              />
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setTrackingOrder(null)}
                disabled={isSubmittingTracking}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="filled"
                size="sm"
                isLoading={isSubmittingTracking}
                className="bg-purple-600 hover:bg-purple-500 text-white"
              >
                Dispatch Consignment
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================
          MODAL 3: PAYMENT STATUS SETTLEMENT
          PATCH /api/v1/admin/orders/:id/payment
          Note: paymentStatus is REQUIRED (@IsNotEmpty())
      ======================================================== */}
      {paymentOrder && (
        <Modal
          isOpen={Boolean(paymentOrder)}
          onClose={() => setPaymentOrder(null)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSubmitPayment} className="text-left space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
              <CreditCard size={16} className="text-emerald-400" />
              <h3 className="font-serif text-base uppercase tracking-wider text-neutral-100">
                Payment Settlement #{paymentOrder.orderNumber}
              </h3>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5 font-sans">
                Payment Status <span className="text-rose-400">*</span>
              </label>
              <select
                value={paymentStatusVal}
                onChange={(e) => setPaymentStatusVal(e.target.value as PaymentStatus)}
                className="w-full bg-[#1b1917] border border-[#332e29] focus:border-emerald-400 rounded p-2.5 text-xs text-neutral-200 outline-none font-mono"
              >
                <option value="PAID">PAID (Payment Captured & Reconciled)</option>
                <option value="PENDING">PENDING (Awaiting Cash or Settlement)</option>
                <option value="FAILED">FAILED (Transaction Terminated)</option>
                <option value="REFUNDED">REFUNDED (Remittance Disbursed to Patron)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5 font-sans">
                Transaction Reference ID (Optional)
              </label>
              <input
                type="text"
                value={paymentTxId}
                onChange={(e) => setPaymentTxId(e.target.value)}
                placeholder="e.g. pay_OXYZ123456789 or Bank Ref"
                className="w-full bg-[#1b1917] border border-[#332e29] focus:border-emerald-400 rounded p-2.5 text-xs text-neutral-200 outline-none font-mono placeholder:text-neutral-600"
              />
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPaymentOrder(null)}
                disabled={isSubmittingPayment}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="filled"
                size="sm"
                isLoading={isSubmittingPayment}
                className="bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                Update Payment
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================
          MODAL 4: ADMIN CANCEL WITH INVENTORY RESTOCK
          PATCH /api/v1/admin/orders/:id/cancel
      ======================================================== */}
      {cancelOrderModal && (
        <Modal
          isOpen={Boolean(cancelOrderModal)}
          onClose={() => setCancelOrderModal(null)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSubmitCancel} className="text-left space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-rose-900/40">
              <Ban size={16} className="text-rose-400" />
              <h3 className="font-serif text-base uppercase tracking-wider text-neutral-100">
                Cancel Consignment #{cancelOrderModal.orderNumber}
              </h3>
            </div>

            <div className="p-3 bg-rose-950/40 border border-rose-900/60 rounded text-xs text-rose-200 space-y-1 font-sans leading-relaxed">
              <p className="font-medium flex items-center gap-1.5 text-rose-300">
                <AlertTriangle size={13} />
                <span>Inventory Restoration Notice</span>
              </p>
              <p className="text-[11px] text-rose-300/80">
                Cancelling this order will immediately restore all reserved garment variants back to active stock
                and trigger restock alerts to waiting patrons.
              </p>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1.5 font-sans">
                Cancellation Reason <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Patron requested cancellation / Quality inspection defect / Damaged in warehouse..."
                className="w-full bg-[#1b1917] border border-[#332e29] focus:border-rose-400 rounded p-2.5 text-xs text-neutral-200 outline-none font-sans placeholder:text-neutral-600"
              />
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCancelOrderModal(null)}
                disabled={isSubmittingCancel}
              >
                Retain Order
              </Button>
              <Button
                type="submit"
                variant="filled"
                size="sm"
                isLoading={isSubmittingCancel}
                className="bg-rose-700 hover:bg-rose-600 text-white"
              >
                Confirm Cancellation
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================
          MODAL 5: FULL ADMINISTRATIVE UPDATE
          PATCH /api/v1/admin/orders/:id
      ======================================================== */}
      {fullEditOrder && (
        <Modal
          isOpen={Boolean(fullEditOrder)}
          onClose={() => setFullEditOrder(null)}
          maxWidth="max-w-xl"
        >
          <form onSubmit={handleSubmitFullEdit} className="text-left space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-neutral-800">
              <FileText size={16} className="text-[#c9a87c]" />
              <h3 className="font-serif text-base uppercase tracking-wider text-neutral-100">
                Administrative Record #{fullEditOrder.orderNumber}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1 font-sans">
                  Order Status
                </label>
                <select
                  value={editOrderStatus}
                  onChange={(e) => setEditOrderStatus(e.target.value as OrderStatus)}
                  className="w-full bg-[#1b1917] border border-[#332e29] focus:border-[#c9a87c] rounded p-2 text-xs text-neutral-200 outline-none font-mono"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="DELIVERED">DELIVERED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1 font-sans">
                  Payment Status
                </label>
                <select
                  value={editPaymentStatus}
                  onChange={(e) => setEditPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full bg-[#1b1917] border border-[#332e29] focus:border-[#c9a87c] rounded p-2 text-xs text-neutral-200 outline-none font-mono"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PAID">PAID</option>
                  <option value="FAILED">FAILED</option>
                  <option value="REFUNDED">REFUNDED</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1 font-sans">
                  Courier Partner
                </label>
                <input
                  type="text"
                  value={editCourier}
                  onChange={(e) => setEditCourier(e.target.value)}
                  placeholder="e.g. BlueDart"
                  className="w-full bg-[#1b1917] border border-[#332e29] focus:border-[#c9a87c] rounded p-2 text-xs text-neutral-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1 font-sans">
                  Tracking Number
                </label>
                <input
                  type="text"
                  value={editTrackingNum}
                  onChange={(e) => setEditTrackingNum(e.target.value)}
                  placeholder="e.g. BLUEDART-88291039"
                  className="w-full bg-[#1b1917] border border-[#332e29] focus:border-[#c9a87c] rounded p-2 text-xs text-neutral-200 outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1 font-sans">
                  Tracking URL
                </label>
                <input
                  type="url"
                  value={editTrackUrl}
                  onChange={(e) => setEditTrackUrl(e.target.value)}
                  placeholder="https://www.bluedart.com/track/..."
                  className="w-full bg-[#1b1917] border border-[#332e29] focus:border-[#c9a87c] rounded p-2 text-xs text-neutral-200 outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1 font-sans">
                  Transaction Reference ID
                </label>
                <input
                  type="text"
                  value={editTxId}
                  onChange={(e) => setEditTxId(e.target.value)}
                  placeholder="pay_OXYZ123456789"
                  className="w-full bg-[#1b1917] border border-[#332e29] focus:border-[#c9a87c] rounded p-2 text-xs text-neutral-200 outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 mb-1 font-sans">
                  Internal Atelier Notes
                </label>
                <textarea
                  rows={2}
                  value={editAdminNotes}
                  onChange={(e) => setEditAdminNotes(e.target.value)}
                  placeholder="Internal notes regarding packaging, delivery requirements, patron preferences..."
                  className="w-full bg-[#1b1917] border border-[#332e29] focus:border-[#c9a87c] rounded p-2 text-xs text-neutral-200 outline-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFullEditOrder(null)}
                disabled={isSubmittingFullEdit}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="filled"
                size="sm"
                isLoading={isSubmittingFullEdit}
                className={cn(
                  isLight
                    ? 'bg-[#54382c] border-[#54382c] text-white hover:bg-[#3e271d] hover:text-white'
                    : 'bg-[#c9a87c] border-[#c9a87c] text-neutral-950 hover:bg-[#b89566] hover:text-neutral-950'
                )}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================
          MODAL 6: DETAILED CONSIGNMENT RECEIPT & SNAPSHOT
          Includes action triggers to update status, tracking, payment, cancel
      ======================================================== */}
      {viewingOrder && (
        <Modal
          isOpen={Boolean(viewingOrder)}
          onClose={() => setViewingOrder(null)}
          maxWidth="max-w-2xl"
        >
          <div className="text-left space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
              <div>
                <div className="flex items-center gap-2">
                  <Package size={18} className="text-[#c9a87c]" />
                  <h3 className="font-serif text-lg uppercase tracking-wider text-neutral-100">
                    Order #{viewingOrder.orderNumber}
                  </h3>
                </div>
                <p className="text-xs text-neutral-500 font-mono mt-0.5">
                  Placed on{' '}
                  {new Date(viewingOrder.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {getOrderStatusBadge(viewingOrder.orderStatus)}
                {getPaymentStatusBadge(viewingOrder.paymentStatus)}
              </div>
            </div>

            {/* Quick Action Pills inside Receipt */}
            <div className="flex items-center gap-2 flex-wrap pb-2 border-b border-neutral-800/60">
              <button
                type="button"
                onClick={() => {
                  const target = viewingOrder;
                  setViewingOrder(null);
                  handleOpenStatusModal(target);
                }}
                className="px-2.5 py-1.5 rounded bg-[#1e1b18] border border-[#3d332a] text-[#c9a87c] text-xs font-mono uppercase hover:bg-[#2e261f] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Edit size={12} />
                <span>Update Status</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = viewingOrder;
                  setViewingOrder(null);
                  handleOpenTrackingModal(target);
                }}
                className="px-2.5 py-1.5 rounded bg-purple-950/40 border border-purple-800/60 text-purple-300 text-xs font-mono uppercase hover:bg-purple-900/40 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Truck size={12} />
                <span>Dispatch / Tracking</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = viewingOrder;
                  setViewingOrder(null);
                  handleOpenPaymentModal(target);
                }}
                className="px-2.5 py-1.5 rounded bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs font-mono uppercase hover:bg-emerald-900/40 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <CreditCard size={12} />
                <span>Payment Settlement</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = viewingOrder;
                  setViewingOrder(null);
                  handleOpenFullEditModal(target);
                }}
                className={cn(
                  'px-2.5 py-1.5 rounded border text-xs font-mono uppercase transition-colors flex items-center gap-1.5 cursor-pointer',
                  isLight
                    ? 'bg-[#f5f5f4] border-[#e8e4de] text-[#57534e] hover:bg-[#ebe7e0]'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                )}
              >
                <FileText size={12} />
                <span>Full Edit</span>
              </button>
            </div>

            {/* Logistics & Tracking Banner if Dispatched */}
            {viewingOrder.trackingNumber && (
              <div className="p-3.5 bg-purple-950/40 border border-purple-900/60 rounded flex items-start justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-purple-300 font-medium">
                    <Truck size={14} />
                    <span>Courier: {viewingOrder.courierPartner || 'Assigned Logistics Carrier'}</span>
                  </div>
                  <p className="font-mono text-purple-200">
                    Waybill # {viewingOrder.trackingNumber}
                  </p>
                </div>
                {viewingOrder.trackingUrl && (
                  <a
                    href={viewingOrder.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded bg-purple-900/60 hover:bg-purple-800 text-white font-mono text-[11px] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>Track Consignment</span>
                    <ExternalLink size={10} />
                  </a>
                )}
              </div>
            )}

            {/* Internal Notes if present */}
            {viewingOrder.adminNotes && (
              <div className="p-3 bg-[#181614] border border-[#3d332a] rounded text-xs">
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#c9a87c] block mb-0.5">
                  Internal Atelier Note
                </span>
                <p className="text-neutral-300">{viewingOrder.adminNotes}</p>
              </div>
            )}

            {/* Items List */}
            <div>
              <h4 className="text-[11px] uppercase tracking-widest text-neutral-400 font-mono mb-3">
                Reserved Pieces ({viewingOrder.items.length})
              </h4>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {viewingOrder.items.map((item, idx) => (
                  <div
                    key={`${item.variantId}-${idx}`}
                    className="flex items-center gap-3.5 p-3 bg-[#121113] border border-neutral-800/80 rounded"
                  >
                    <img
                      src={item.productImageUrl || '/images/default.jpg'}
                      alt={item.productName}
                      className="w-14 h-18 object-cover bg-neutral-900 border border-neutral-800 shrink-0 rounded-xs"
                    />
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-serif text-neutral-100 uppercase truncate">
                        {item.productName}
                      </h5>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-neutral-400 flex-wrap">
                        {item.color && (
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="w-2 h-2 rounded-full border border-black/40"
                              style={{ backgroundColor: item.colorCode || '#888' }}
                            />
                            <span>{item.color}</span>
                          </span>
                        )}
                        {item.size && <span className="font-mono">· {item.size}</span>}
                        {item.sku && <span className="font-mono text-neutral-500">· {item.sku}</span>}
                      </div>
                      {item.customizationNotes && (
                        <p className="text-[10px] text-[#c9a87c] italic mt-1">
                          Note: {item.customizationNotes}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-serif text-neutral-200">
                        ₹{item.totalPrice.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] text-neutral-500 font-mono">
                        Qty: {item.quantity} × ₹{item.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Address & Payment Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* Shipping Address */}
              <div className="p-4 bg-[#121113] border border-neutral-800 rounded space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#c9a87c] mb-1">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={12} />
                    <span>Consignment Destination</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyToClipboard(
                        `${viewingOrder.shippingAddress.name}, ${viewingOrder.shippingAddress.addressLine1}, ${viewingOrder.shippingAddress.city}, ${viewingOrder.shippingAddress.state} - ${viewingOrder.shippingAddress.postalCode}, Phone: ${viewingOrder.shippingAddress.phone}`,
                        'dest-addr'
                      )
                    }
                    className="text-neutral-500 hover:text-white"
                    title="Copy full address"
                  >
                    {copiedKey === 'dest-addr' ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                  </button>
                </div>
                <p className="font-serif font-medium text-neutral-100 uppercase text-xs">
                  {viewingOrder.shippingAddress.name}
                </p>
                <p className="text-neutral-400 text-[11px]">
                  {viewingOrder.shippingAddress.addressLine1}
                  {viewingOrder.shippingAddress.addressLine2 ? `, ${viewingOrder.shippingAddress.addressLine2}` : ''}
                </p>
                <p className="text-neutral-400 text-[11px]">
                  {viewingOrder.shippingAddress.city}, {viewingOrder.shippingAddress.state} —{' '}
                  <span className="font-mono text-neutral-300">
                    {viewingOrder.shippingAddress.postalCode}
                  </span>
                </p>
                <p className="text-neutral-400 font-mono text-[10px] pt-1">
                  Phone: +91 {viewingOrder.shippingAddress.phone}
                </p>
              </div>

              {/* Payment Details & Price Breakdown */}
              <div className="p-4 bg-[#121113] border border-neutral-800 rounded space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#c9a87c] mb-1">
                  <CreditCard size={12} />
                  <span>Payment Settlement</span>
                </div>
                <div className="flex justify-between text-neutral-400 text-[11px]">
                  <span>Payment Method</span>
                  <span className="font-mono uppercase text-neutral-200">{viewingOrder.paymentMethod}</span>
                </div>
                {viewingOrder.paymentTransactionId && (
                  <div className="flex justify-between text-neutral-400 text-[11px]">
                    <span>Transaction ID</span>
                    <span className="font-mono text-neutral-200 text-[10px] truncate max-w-[120px]">
                      {viewingOrder.paymentTransactionId}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-400 text-[11px]">
                  <span>Subtotal</span>
                  <span className="font-mono text-neutral-200">
                    ₹{viewingOrder.subtotal.toLocaleString('en-IN')}
                  </span>
                </div>
                {viewingOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-400 text-[11px]">
                    <span>Privilege Savings</span>
                    <span className="font-mono">- ₹{viewingOrder.discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-400 text-[11px]">
                  <span>Insured Courier</span>
                  <span className="text-[#c9a87c] uppercase text-[10px]">
                    {viewingOrder.shippingFee === 0 ? 'Complimentary' : `₹${viewingOrder.shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-neutral-800 font-medium">
                  <span className="uppercase tracking-wider text-neutral-200 text-xs">Total Amount</span>
                  <span className={cn('text-base font-serif', isLight ? 'text-[#1c1917]' : 'text-white')}>
                    ₹{viewingOrder.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-neutral-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] text-neutral-500 uppercase tracking-widest font-mono">
                <ShieldCheck size={13} className="text-[#c9a87c]" />
                <span>Adwika Master Consignment Record</span>
              </div>

              <Button
                type="button"
                variant="filled"
                size="sm"
                onClick={() => setViewingOrder(null)}
                className={cn(
                  'text-xs',
                  isLight
                    ? 'bg-[#54382c] border-[#54382c] text-white hover:bg-[#3e271d] hover:text-white'
                    : 'bg-[#c9a87c] border-[#c9a87c] text-neutral-950 hover:bg-[#b89566] hover:text-neutral-950'
                )}
              >
                Close Snapshot
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminOrdersPage;
