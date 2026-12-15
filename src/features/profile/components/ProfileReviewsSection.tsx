import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Trash2, Loader2 } from 'lucide-react';
import { reviewService, ProductReview, RatingStars } from '@/features/reviews';
import { useThemeStore } from '@/stores';
import { cn } from '@/lib/utils';
import { showToast } from '@/config/toast.config';

export const ProfileReviewsSection: React.FC = () => {
  const isLight = useThemeStore((state) => state.theme === 'light');
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await reviewService.getMyReviews();
      setReviews(list);
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Unable to Load Reviews',
        message: err?.message || 'Could not retrieve your appraisals.',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleDelete = async (reviewId: string) => {
    setDeletingId(reviewId);
    try {
      await reviewService.deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      showToast({
        type: 'success',
        title: 'Review Removed',
        message: 'Your appraisal has been deleted.',
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        message: err?.message || 'Could not delete review.',
      });
    } finally {
      setDeletingId(null);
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
          My Appraisals
        </h2>
        <p className={cn('text-xs mt-1', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
          Reviews you have shared across Adwika silhouettes.
        </p>
      </div>

      {isLoading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-neutral-400">
          <Loader2 size={16} className="animate-spin text-adwika-sand" />
          <span>Loading your reviews...</span>
        </div>
      ) : reviews.length === 0 ? (
        <div
          className={cn(
            'py-12 text-center space-y-2 border border-dashed',
            isLight ? 'border-[#d6c4b2]' : 'border-neutral-800'
          )}
        >
          <MessageSquare size={20} className="mx-auto text-neutral-500" />
          <p className={cn('text-xs', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
            You have not written any reviews yet.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className={cn(
                'border p-4 flex items-start justify-between gap-4',
                isLight
                  ? 'border-[#e8e4de] bg-[#faf8f5]'
                  : 'border-neutral-800/80 bg-[#0a0a0c]'
              )}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <RatingStars rating={review.rating} size={13} />
                  {review.title && (
                    <span className={cn('text-xs font-medium', isLight ? 'text-neutral-900' : 'text-neutral-200')}>
                      {review.title}
                    </span>
                  )}
                </div>
                <p className={cn('text-xs leading-relaxed', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
                  {review.comment}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(review.id)}
                disabled={deletingId === review.id}
                className="p-1.5 text-neutral-500 hover:text-red-400 transition-colors disabled:opacity-40"
                aria-label="Delete review"
              >
                {deletingId === review.id ? (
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
