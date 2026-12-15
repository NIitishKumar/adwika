import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ArrowRight, Loader2 } from 'lucide-react';
import {
  orderService,
  Order,
  OrderCard,
  OrderDetailModal,
  CancelOrderModal,
} from '@/features/orders';
import { Button } from '@/components/ui';
import { useThemeStore } from '@/stores';
import { cn } from '@/lib/utils';
import { getCurrentUser } from '@/config/auth.config';
import { showToast } from '@/config/toast.config';

export const ProfileOrdersSection: React.FC = () => {
  const navigate = useNavigate();
  const isLight = useThemeStore((state) => state.theme === 'light');
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);

  const role = getCurrentUser()?.role?.toUpperCase();
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN';

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await orderService.getMyOrders(isAdmin ? { myOrders: true } : undefined);
      setOrders(list);
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Unable to Load Orders',
        message: err?.message || 'Could not retrieve your recent orders.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleViewDetails = async (order: Order) => {
    setSelectedOrder(order);
    const idOrNumber = order.id || order._id || order.orderNumber;
    if (!idOrNumber) return;
    try {
      const fresh = await orderService.getOrderById(idOrNumber);
      setSelectedOrder(fresh);
    } catch {
      // Keep existing snapshot if refresh fails
    }
  };

  const handleConfirmCancel = async (orderId: string, reason: string) => {
    await orderService.cancelOrder(orderId, reason);
    showToast({
      type: 'success',
      title: 'Consignment Cancelled',
      message: 'Your order has been cancelled.',
    });
    setCancellingOrder(null);
    await loadOrders();
  };

  return (
    <div
      className={cn(
        'border p-6 sm:p-8 space-y-6 transition-colors',
        isLight
          ? 'border-[#e8e4de] bg-white text-neutral-900'
          : 'border-neutral-800/80 bg-[#121113] text-neutral-100'
      )}
    >
      <div
        className={cn(
          'flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4',
          isLight ? 'border-[#e8e4de]' : 'border-neutral-800/70'
        )}
      >
        <div>
          <h2 className={cn('font-serif text-lg sm:text-xl uppercase tracking-wider', isLight ? 'text-neutral-900' : 'text-neutral-100')}>
            Recent Consignments
          </h2>
          <p className={cn('text-xs mt-1', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
            Track shipments, view invoices, or manage active orders.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => navigate('/orders')}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span>Full Orders Page</span>
          <ArrowRight size={13} />
        </Button>
      </div>

      {isLoading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-neutral-400">
          <Loader2 size={16} className="animate-spin text-adwika-sand" />
          <span>Loading consignments...</span>
        </div>
      ) : orders.length === 0 ? (
        <div
          className={cn(
            'py-12 text-center space-y-3 border border-dashed',
            isLight ? 'border-[#d6c4b2]' : 'border-neutral-800'
          )}
        >
          <Package size={20} className="mx-auto text-neutral-500" />
          <p className={cn('text-xs', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
            You have not placed any orders yet.
          </p>
          <Button variant="filled" size="sm" onClick={() => navigate('/kurtis')}>
            Explore Collections
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.slice(0, 5).map((order) => (
            <OrderCard
              key={order.id || order._id || order.orderNumber}
              order={order}
              onViewDetails={handleViewDetails}
              onCancelOrder={(ord) => setCancellingOrder(ord)}
            />
          ))}
        </div>
      )}

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          isOpen={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          onOpenCancelModal={(ord) => {
            setSelectedOrder(null);
            setCancellingOrder(ord);
          }}
        />
      )}

      {cancellingOrder && (
        <CancelOrderModal
          order={cancellingOrder}
          isOpen={Boolean(cancellingOrder)}
          onClose={() => setCancellingOrder(null)}
          onConfirmCancel={handleConfirmCancel}
        />
      )}
    </div>
  );
};
