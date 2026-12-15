import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, MoreHorizontal, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useThemeStore } from '@/stores';

export interface PaginationProps {
  page: number;
  totalPages: number;
  total?: number;
  limit?: number;
  limitOptions?: number[];
  onLimitChange?: (nextLimit: number) => void;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
  onPageChange: (nextPage: number) => void;
  isLoading?: boolean;
  variant?: 'light' | 'dark';
  itemLabel?: string;
  scrollToTop?: boolean;
  className?: string;
}

function buildPageNumbers(current: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(totalPages - 1, current + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p++) pages.push(p);
  if (right < totalPages - 1) pages.push('ellipsis');

  pages.push(totalPages);
  return pages;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  total,
  limit,
  limitOptions = [5, 10, 20, 50],
  onLimitChange,
  hasNextPage,
  hasPrevPage,
  onPageChange,
  isLoading = false,
  variant,
  itemLabel = 'items',
  scrollToTop = true,
  className,
}) => {
  const storeIsLight = useThemeStore((state) => state.theme === 'light');
  const isLight = variant ? variant === 'light' : storeIsLight;

  const [isLimitOpen, setIsLimitOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isLimitOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsLimitOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsLimitOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isLimitOpen]);

  const hasMultiplePages = totalPages > 1;
  const showLimitSelector = Boolean(onLimitChange && limit !== undefined);

  if ((!hasMultiplePages && !showLimitSelector) || total === 0) {
    return null;
  }

  const handlePageSelect = (nextPage: number) => {
    onPageChange(nextPage);
    if (scrollToTop && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLimitSelect = (nextLimit: number) => {
    onLimitChange?.(nextLimit);
    if (scrollToTop && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const canGoPrev = (hasPrevPage ?? page > 1) && !isLoading;
  const canGoNext = (hasNextPage ?? page < totalPages) && !isLoading;
  const pages = buildPageNumbers(page, Math.max(1, totalPages));

  const startItem = total && limit ? (page - 1) * limit + 1 : null;
  const endItem = total && limit ? Math.min(page * limit, total) : null;

  const pillBaseClass = cn(
    'w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg text-xs font-mono border transition-all shrink-0',
    isLight
      ? 'border-[#e8e4de] bg-[#faf8f5] text-[#44403c] shadow-2xs hover:bg-[#f5efe8] hover:border-[#d6c4b2]'
      : 'border-neutral-800 bg-[#141315] text-neutral-300 hover:bg-[#1e1a17] hover:border-neutral-700'
  );

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t text-xs',
        isLight ? 'border-[#e8e4de] text-neutral-600' : 'border-neutral-800/80 text-neutral-400',
        className
      )}
    >
      {/* Item Range Summary */}
      <div className="font-mono text-[11px] text-center sm:text-left">
        {startItem !== null && endItem !== null && total !== undefined ? (
          <span>
            <strong className={isLight ? 'text-neutral-900' : 'text-neutral-200'}>
              {startItem}–{endItem}
            </strong>{' '}
            of{' '}
            <strong className={isLight ? 'text-neutral-900' : 'text-neutral-200'}>
              {total}
            </strong>{' '}
            {itemLabel}
          </span>
        ) : (
          <span>
            Page <strong className={isLight ? 'text-neutral-900' : 'text-neutral-200'}>{page}</strong> of{' '}
            <strong className={isLight ? 'text-neutral-900' : 'text-neutral-200'}>
              {Math.max(1, totalPages)}
            </strong>
          </span>
        )}
      </div>

      {/* Pill Controls + Custom Limit Dropdown */}
      <div className="flex flex-wrap items-center justify-center sm:justify-end gap-1.5 sm:gap-2">
        {hasMultiplePages && (
          <>
            <button
              type="button"
              disabled={!canGoPrev}
              onClick={() => handlePageSelect(page - 1)}
              className={cn(
                pillBaseClass,
                'cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
                isLight ? 'text-[#8b633b]' : 'text-[#c9a87c]'
              )}
              aria-label="Previous page"
              title="Previous page"
            >
              <ChevronLeft size={15} />
            </button>

            {pages.map((entry, idx) =>
              entry === 'ellipsis' ? (
                <span
                  key={`ellipsis-${idx}`}
                  className={cn(
                    pillBaseClass,
                    'cursor-default pointer-events-none',
                    isLight ? 'text-[#8b633b]' : 'text-[#c9a87c]'
                  )}
                  aria-hidden="true"
                >
                  <MoreHorizontal size={14} />
                </span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  disabled={isLoading || entry === page}
                  onClick={() => handlePageSelect(entry)}
                  aria-current={entry === page ? 'page' : undefined}
                  className={cn(
                    pillBaseClass,
                    'cursor-pointer disabled:cursor-default',
                    entry === page &&
                      (isLight
                        ? 'bg-[#54382c] border-[#54382c] text-white font-semibold shadow-sm hover:bg-[#54382c]'
                        : 'bg-[#c9a87c] border-[#c9a87c] text-neutral-950 font-semibold shadow-sm hover:bg-[#c9a87c]')
                  )}
                >
                  {entry}
                </button>
              )
            )}

            <button
              type="button"
              disabled={!canGoNext}
              onClick={() => handlePageSelect(page + 1)}
              className={cn(
                pillBaseClass,
                'cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
                isLight ? 'text-[#8b633b]' : 'text-[#c9a87c]'
              )}
              aria-label="Next page"
              title="Next page"
            >
              <ChevronRight size={15} />
            </button>
          </>
        )}

        {showLimitSelector && (
          <div ref={dropdownRef} className="relative ml-0.5">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => setIsLimitOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={isLimitOpen}
              aria-label="Items per page"
              className={cn(
                'h-8 sm:h-9 px-3 rounded-lg border inline-flex items-center gap-1.5 font-mono text-[11px] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap',
                isLight
                  ? 'bg-[#faf8f5] border-[#e8e4de] text-[#54382c] hover:bg-[#f5efe8] hover:border-[#d6c4b2]'
                  : 'bg-[#141315] border-neutral-800 text-[#c9a87c] hover:bg-[#1e1a17] hover:border-neutral-700'
              )}
            >
              <span>{limit} / Page</span>
              <ChevronDown
                size={13}
                className={cn('transition-transform duration-200', isLimitOpen && 'rotate-180')}
              />
            </button>

            {isLimitOpen && (
              <div
                role="listbox"
                aria-label="Items per page options"
                className={cn(
                  'absolute right-0 bottom-full mb-1.5 min-w-[116px] rounded-lg border p-1 shadow-lg z-30 animate-fadeIn',
                  isLight
                    ? 'bg-white border-[#e8e4de]'
                    : 'bg-[#141315] border-neutral-800'
                )}
              >
                {limitOptions.map((opt) => {
                  const selected = opt === limit;
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setIsLimitOpen(false);
                        if (opt !== limit) {
                          handleLimitSelect(opt);
                        }
                      }}
                      className={cn(
                        'w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-[11px] font-mono transition-colors cursor-pointer text-left',
                        selected
                          ? isLight
                            ? 'bg-[#54382c] text-white font-semibold'
                            : 'bg-[#c9a87c] text-neutral-950 font-semibold'
                          : isLight
                            ? 'text-[#44403c] hover:bg-[#f5efe8]'
                            : 'text-neutral-300 hover:bg-[#1e1a17]'
                      )}
                    >
                      <span>{opt} / Page</span>
                      {selected && <Check size={12} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
