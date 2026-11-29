import React, { useMemo } from 'react';
import { ReviewStats, ProductReview } from '../types/review.types';
import { RatingStars } from './RatingStars';
import { Button } from '@/components/ui';
import { Award, PenLine, LogIn, X } from 'lucide-react';
import { showToast } from '@/config/toast.config';

interface ReviewStatsSummaryProps {
  stats: ReviewStats;
  reviews?: ProductReview[];
  onOpenWriteModal: () => void;
  isLoggedIn: boolean;
  selectedRating?: number | null;
  onSelectRating?: (rating: number | null) => void;
}

export const ReviewStatsSummary: React.FC<ReviewStatsSummaryProps> = ({
  stats,
  reviews,
  onOpenWriteModal,
  isLoggedIn,
  selectedRating,
  onSelectRating,
}) => {
  const { averageRating, totalReviews, distribution } = stats;

  // Dynamically reconcile distribution with zero risk of showing 0% when reviews exist
  const effectiveDistribution = useMemo(() => {
    const dist: Record<1 | 2 | 3 | 4 | 5, number> = {
      1: Number(distribution?.[1] || 0),
      2: Number(distribution?.[2] || 0),
      3: Number(distribution?.[3] || 0),
      4: Number(distribution?.[4] || 0),
      5: Number(distribution?.[5] || 0),
    };

    const distSum = dist[1] + dist[2] + dist[3] + dist[4] + dist[5];

    // Priority 1: If reviews array is present and distribution sum is less than reviews count,
    // recalculate directly from the actual loaded reviews
    if (reviews && reviews.length > 0 && distSum < reviews.length) {
      const computed: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      reviews.forEach((r) => {
        const raw = Number(r.rating);
        const star = Math.min(5, Math.max(1, Math.round(isNaN(raw) ? 5 : raw))) as 1 | 2 | 3 | 4 | 5;
        computed[star] = (computed[star] || 0) + 1;
      });
      return computed;
    }

    // Priority 2: If distribution sum is 0 but we have total reviews and an average rating,
    // gracefully assign the count to the rounded average star rating
    if (distSum === 0 && (totalReviews > 0 || (reviews && reviews.length > 0))) {
      const activeTotal = totalReviews || reviews?.length || 1;
      const targetStar = Math.min(5, Math.max(1, Math.round(averageRating || 5))) as 1 | 2 | 3 | 4 | 5;
      dist[targetStar] = activeTotal;
      return dist;
    }

    return dist;
  }, [distribution, reviews, totalReviews, averageRating]);

  const effectiveSum =
    effectiveDistribution[1] +
    effectiveDistribution[2] +
    effectiveDistribution[3] +
    effectiveDistribution[4] +
    effectiveDistribution[5];

  const effectiveTotal = Math.max(totalReviews, effectiveSum, reviews?.length || 0);

  // Effective score calculation
  const effectiveAverage = useMemo(() => {
    if (averageRating > 0) return averageRating;
    if (effectiveSum > 0) {
      const weighted =
        effectiveDistribution[1] * 1 +
        effectiveDistribution[2] * 2 +
        effectiveDistribution[3] * 3 +
        effectiveDistribution[4] * 4 +
        effectiveDistribution[5] * 5;
      return Number((weighted / effectiveSum).toFixed(1));
    }
    return 5.0;
  }, [averageRating, effectiveSum, effectiveDistribution]);

  return (
    <div className="bg-[#121113] border border-neutral-800/90 p-6 sm:p-8 rounded-sm shadow-xl">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left: Overall Score */}
        <div className="md:col-span-4 text-center md:text-left md:border-r border-neutral-800 md:pr-8">
          <div className="flex items-baseline justify-center md:justify-start gap-2">
            <span className="font-serif text-4xl sm:text-5xl font-light text-white tracking-tight">
              {effectiveAverage.toFixed(1)}
            </span>
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">
              / 5.0
            </span>
          </div>

          <div className="mt-2.5 flex justify-center md:justify-start">
            <RatingStars rating={effectiveAverage} size={18} />
          </div>

          <p className="text-xs text-neutral-400 mt-2 font-sans">
            Based on{' '}
            <strong className="text-neutral-200 font-mono">
              {effectiveTotal} {effectiveTotal === 1 ? 'patron reflection' : 'patron reflections'}
            </strong>
          </p>

          <div className="mt-4 pt-4 border-t border-neutral-800/80 flex items-center justify-center md:justify-start gap-2 text-[11px] text-[#c9a87c]">
            <Award size={14} className="shrink-0" />
            <span className="uppercase tracking-wider font-sans font-medium">100% Authentic Handloom Appraisals</span>
          </div>
        </div>

        {/* Middle: 5-Star Breakdown Bars */}
        <div className="md:col-span-5 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-neutral-400 font-mono uppercase mb-1">
            <span>Rating Breakdown</span>
            {selectedRating && onSelectRating && (
              <button
                type="button"
                onClick={() => onSelectRating(null)}
                className="text-[#c9a87c] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Reset filter</span>
                <X size={11} />
              </button>
            )}
          </div>

          {[5, 4, 3, 2, 1].map((stars) => {
            const count = effectiveDistribution[stars as 1 | 2 | 3 | 4 | 5] || 0;
            const percentage = effectiveTotal > 0 ? Math.round((count / effectiveTotal) * 100) : 0;
            const isSelected = selectedRating === stars;
            const hasReviews = count > 0;

            return (
              <div
                key={stars}
                onClick={() => onSelectRating?.(isSelected ? null : stars)}
                className={`flex items-center gap-3 text-xs p-1.5 -m-1.5 rounded transition-all group ${
                  onSelectRating ? 'cursor-pointer' : ''
                } ${
                  isSelected
                    ? 'bg-[#1e1a17] ring-1 ring-[#c9a87c] shadow-md'
                    : onSelectRating && hasReviews
                    ? 'hover:bg-neutral-900/60'
                    : ''
                }`}
                title={hasReviews && onSelectRating ? `Filter by ${stars}-star reviews (${count})` : undefined}
              >
                <span
                  className={`w-10 text-[11px] font-mono shrink-0 text-right transition-colors ${
                    isSelected
                      ? 'text-[#c9a87c] font-semibold'
                      : hasReviews
                      ? 'text-neutral-300 group-hover:text-[#c9a87c]'
                      : 'text-neutral-500'
                  }`}
                >
                  {stars} ★
                </span>
                <div className="flex-1 h-2 bg-neutral-900 border border-neutral-800 overflow-hidden rounded-full">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      hasReviews ? 'bg-[#c9a87c]' : 'bg-neutral-800'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span
                  className={`min-w-[62px] text-[11px] font-mono shrink-0 text-left transition-colors ${
                    isSelected
                      ? 'text-[#c9a87c] font-bold'
                      : hasReviews
                      ? 'text-neutral-200 font-semibold'
                      : 'text-neutral-500'
                  }`}
                >
                  {percentage}% ({count})
                </span>
              </div>
            );
          })}
        </div>

        {/* Right: Write Review CTA (For Logged-In Users Only) */}
        <div className="md:col-span-3 flex flex-col items-center justify-center text-center md:border-l border-neutral-800 md:pl-8">
          <p className="text-xs text-neutral-300 font-serif uppercase tracking-wider mb-2">
            Cherish an Adwika Heirloom?
          </p>
          <p className="text-[11px] text-neutral-500 leading-relaxed mb-4">
            Share your reflection on texture, drape, and master craftsmanship.
          </p>
          {isLoggedIn ? (
            <Button
              variant="outline"
              size="md"
              onClick={onOpenWriteModal}
              className="w-full sm:w-auto flex items-center justify-center gap-2 border-[#3d332a] text-[#c9a87c] hover:bg-[#1a1714] text-xs py-2.5 px-5 uppercase tracking-widest cursor-pointer shadow-sm"
            >
              <PenLine size={14} />
              <span>Write an Appraisal</span>
            </Button>
          ) : (
            <div className="flex flex-col items-center gap-2 w-full">
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  showToast({
                    type: 'info',
                    title: 'Authentication Required',
                    message: 'Please sign in to write an appraisal for this heirloom piece.',
                  });
                  window.dispatchEvent(new CustomEvent('adwika:open-account-modal'));
                }}
                className="w-full sm:w-auto flex items-center justify-center gap-2 border-neutral-800 text-neutral-300 hover:text-white hover:border-[#c9a87c] hover:bg-[#1a1714] text-xs py-2.5 px-4 uppercase tracking-widest cursor-pointer"
              >
                <LogIn size={13} className="text-[#c9a87c]" />
                <span>Sign In to Review</span>
              </Button>
              <span className="text-[10px] text-neutral-500 font-mono tracking-wider">
                Exclusively for registered patrons
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
