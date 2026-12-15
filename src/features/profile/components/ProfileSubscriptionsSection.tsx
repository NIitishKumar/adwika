import React, { useState, useEffect, useCallback } from 'react';
import { Bell, Trash2, Loader2 } from 'lucide-react';
import { stockNotificationApi, StockNotification } from '@/features/stock-notifications';
import { useThemeStore } from '@/stores';
import { cn } from '@/lib/utils';
import { showToast } from '@/config/toast.config';

export const ProfileSubscriptionsSection: React.FC = () => {
  const isLight = useThemeStore((state) => state.theme === 'light');
  const [subscriptions, setSubscriptions] = useState<StockNotification[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [unsubscribingId, setUnsubscribingId] = useState<string | null>(null);

  const loadSubscriptions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await stockNotificationApi.getMySubscriptions();
      setSubscriptions(Array.isArray(res?.data) ? res.data : []);
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Unable to Load Alerts',
        message: err?.message || 'Could not retrieve your restock alerts.',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscriptions();
  }, [loadSubscriptions]);

  const handleUnsubscribe = async (sub: StockNotification) => {
    setUnsubscribingId(sub.id);
    try {
      await stockNotificationApi.unsubscribe({
        email: sub.email,
        variantId: sub.variantId,
      });
      setSubscriptions((prev) => prev.filter((s) => s.id !== sub.id));
      showToast({
        type: 'success',
        title: 'Alert Removed',
        message: 'You will no longer receive restock notifications for this piece.',
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Unsubscribe Failed',
        message: err?.message || 'Could not remove restock alert.',
      });
    } finally {
      setUnsubscribingId(null);
    }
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
      <div className={cn('border-b pb-4', isLight ? 'border-[#e8e4de]' : 'border-neutral-800/70')}>
        <h2 className={cn('font-serif text-lg sm:text-xl uppercase tracking-wider', isLight ? 'text-neutral-900' : 'text-neutral-100')}>
          Restock Alerts
        </h2>
        <p className={cn('text-xs mt-1', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
          Receive a private notification when sold-out silhouettes return to the atelier.
        </p>
      </div>

      {isLoading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-neutral-400">
          <Loader2 size={16} className="animate-spin text-adwika-sand" />
          <span>Loading restock alerts...</span>
        </div>
      ) : subscriptions.length === 0 ? (
        <div
          className={cn(
            'py-12 text-center space-y-2 border border-dashed',
            isLight ? 'border-[#d6c4b2]' : 'border-neutral-800'
          )}
        >
          <Bell size={20} className="mx-auto text-neutral-500" />
          <p className={cn('text-xs', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
            You have no active restock alerts.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {subscriptions.map((sub) => (
            <div
              key={sub.id}
              className={cn(
                'border p-4 flex items-center justify-between gap-4',
                isLight
                  ? 'border-[#e8e4de] bg-[#faf8f5]'
                  : 'border-neutral-800/80 bg-[#0a0a0c]'
              )}
            >
              <div className="space-y-1">
                <p className={cn('text-xs font-medium', isLight ? 'text-neutral-900' : 'text-neutral-200')}>
                  {sub.product?.name || `Variant ${sub.variantId}`}
                </p>
                <p className={cn('text-[11px] font-mono', isLight ? 'text-neutral-600' : 'text-neutral-500')}>
                  {sub.email} · {sub.status}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleUnsubscribe(sub)}
                disabled={unsubscribingId === sub.id}
                className="p-1.5 text-neutral-500 hover:text-red-400 transition-colors disabled:opacity-40"
                aria-label="Unsubscribe from alert"
              >
                {unsubscribingId === sub.id ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
