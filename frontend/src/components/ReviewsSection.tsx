import React, { useState } from 'react';
import { Star, ThumbsUp, ChevronDown, Loader, MessageSquare } from 'lucide-react';
import { useListingReviews, useMarkHelpful, useRespondToReview, ReviewSortBy, Review } from '../hooks/useReviews';
import { useAuth } from '../hooks/useAuth';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Card } from './Card';

interface ReviewsSectionProps {
  listingId: string;
  reviewCount: number;
  averageRating: number;
  listingOwnerId?: string;
}

/**
 * StarDisplay - Read-only star rating display
 */
function StarDisplay({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const sizeClass = size === 'md' ? 'w-5 h-5' : 'w-4 h-4';
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${sizeClass} ${
            star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
          }`}
        />
      ))}
    </div>
  );
}

/**
 * RatingBar - Visual bar for rating distribution
 */
function RatingBar({ label, count, total }: { label: string; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-6 text-right text-gray-600">{label}</span>
      <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-8 text-gray-500">{pct}%</span>
    </div>
  );
}

/**
 * ReviewCard - Individual review display
 */
function ReviewCard({
  review,
  voted,
  onMarkHelpful,
  isMarkingHelpful,
  ownerResponse,
  isOwner,
  onRespond,
}: {
  review: Review;
  voted: boolean;
  onMarkHelpful: (id: string) => void;
  isMarkingHelpful: boolean;
  ownerResponse?: { text: string; date: string } | null;
  isOwner: boolean;
  onRespond: (reviewId: string, text: string) => Promise<void>;
}) {
  const { user } = useAuth();
  const isOwnReview = user?.id === review.userId;
  const [showResponseForm, setShowResponseForm] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [isSubmittingResponse, setIsSubmittingResponse] = useState(false);

  const initials = review.user.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const formattedDate = new Date(review.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleSubmitResponse = async () => {
    if (!responseText.trim()) return;
    setIsSubmittingResponse(true);
    try {
      await onRespond(review.id, responseText.trim());
      setShowResponseForm(false);
      setResponseText('');
    } finally {
      setIsSubmittingResponse(false);
    }
  };

  return (
    <Card className="p-5">
      <div className="flex gap-4">
        <div className="flex-shrink-0">
          <Avatar
            src={review.user.profilePictureUrl || undefined}
            initials={initials}
            size="md"
          />
        </div>

        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <p className="font-semibold text-gray-900">{review.user.fullName}</p>
              <p className="text-xs text-gray-500 mt-0.5">{formattedDate}</p>
            </div>
            <StarDisplay rating={review.rating} />
          </div>

          {/* Comment */}
          {review.comment && (
            <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>
          )}

          {/* Owner response display */}
          {ownerResponse && (
            <div className="mt-3 pl-3 border-l-2 border-blue-300 bg-blue-50 rounded-r-lg p-3">
              <p className="text-xs font-semibold text-blue-700 mb-1">Owner Response</p>
              <p className="text-sm text-gray-700">{ownerResponse.text}</p>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(ownerResponse.date).toLocaleDateString('en-US', {
                  year: 'numeric', month: 'long', day: 'numeric',
                })}
              </p>
            </div>
          )}

          {/* Owner response form */}
          {isOwner && !ownerResponse && showResponseForm && (
            <div className="mt-3 space-y-2">
              <textarea
                value={responseText}
                onChange={(e) => setResponseText(e.target.value.slice(0, 2000))}
                placeholder="Write your response..."
                rows={3}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSubmitResponse}
                  disabled={!responseText.trim() || isSubmittingResponse}
                >
                  {isSubmittingResponse ? 'Submitting...' : 'Submit Response'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => { setShowResponseForm(false); setResponseText(''); }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Action row */}
          <div className="flex items-center gap-3 mt-3">
            {/* Helpful button */}
            <button
              onClick={() => !isOwnReview && onMarkHelpful(review.id)}
              disabled={isMarkingHelpful || isOwnReview}
              className={`flex items-center gap-1.5 text-xs transition-colors rounded px-2 py-1 ${
                isOwnReview
                  ? 'text-gray-400 cursor-default'
                  : voted
                  ? 'text-blue-600 bg-blue-50 font-medium cursor-pointer'
                  : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50 cursor-pointer'
              } disabled:opacity-50`}
              title={isOwnReview ? "You can't vote on your own review" : voted ? 'Remove vote' : 'Mark as helpful'}
              aria-pressed={voted}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${voted ? 'fill-blue-600' : ''}`} />
              <span>Helpful</span>
              {review.helpfulCount > 0 && (
                <span className={voted ? 'text-blue-500' : 'text-gray-400'}>
                  ({review.helpfulCount})
                </span>
              )}
            </button>

            {/* Respond button (owner only, no existing response) */}
            {isOwner && !ownerResponse && !showResponseForm && (
              <button
                onClick={() => setShowResponseForm(true)}
                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-600 transition-colors rounded px-2 py-1 hover:bg-blue-50"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Respond</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

const SORT_OPTIONS: { value: ReviewSortBy; label: string }[] = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'rating-high', label: 'Highest Rating' },
  { value: 'rating-low', label: 'Lowest Rating' },
  { value: 'helpful', label: 'Most Helpful' },
];

/**
 * ReviewsSection - Full reviews section for ProductDetailPage
 * Includes rating summary, sort controls, review list, and "Load More"
 */
export default function ReviewsSection({
  listingId,
  reviewCount,
  averageRating,
  listingOwnerId,
}: ReviewsSectionProps) {
  const [sortBy, setSortBy] = useState<ReviewSortBy>('recent');
  const [markingHelpfulId, setMarkingHelpfulId] = useState<string | null>(null);
  const [votedReviewIds, setVotedReviewIds] = useState<Set<string>>(new Set());

  const { user } = useAuth();
  const isOwner = !!listingOwnerId && user?.id === listingOwnerId;

  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    error,
  } = useListingReviews(listingId, sortBy, 10);

  const { mutate: markHelpful } = useMarkHelpful();
  const { mutateAsync: respondToReview } = useRespondToReview();

  const allReviews = data?.pages.flatMap((page) => page.data) ?? [];
  const totalLoaded = allReviews.length;

  const handleMarkHelpful = (reviewId: string) => {
    setMarkingHelpfulId(reviewId);
    // Optimistic toggle
    setVotedReviewIds((prev) => {
      const next = new Set(prev);
      if (next.has(reviewId)) next.delete(reviewId);
      else next.add(reviewId);
      return next;
    });
    markHelpful(reviewId, {
      onError: () => {
        // Revert optimistic update on error
        setVotedReviewIds((prev) => {
          const next = new Set(prev);
          if (next.has(reviewId)) next.delete(reviewId);
          else next.add(reviewId);
          return next;
        });
      },
      onSettled: () => setMarkingHelpfulId(null),
    });
  };

  // Rating distribution (computed from loaded reviews as approximation)
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: allReviews.filter((r) => r.rating === star).length,
  }));

  return (
    <section className="mt-12 max-w-3xl" aria-labelledby="reviews-heading">
      {/* Section header */}
      <div className="flex items-center justify-between mb-6">
        <h2 id="reviews-heading" className="text-2xl font-bold text-gray-900">
          Reviews
          {reviewCount > 0 && (
            <span className="ml-2 text-lg font-normal text-gray-500">({reviewCount})</span>
          )}
        </h2>

        {/* Sort dropdown */}
        {reviewCount > 0 && (
          <div className="relative">
            <label htmlFor="review-sort" className="sr-only">
              Sort reviews
            </label>
            <select
              id="review-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ReviewSortBy)}
              className="appearance-none pl-3 pr-8 py-2 text-sm border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          </div>
        )}
      </div>

      {/* Rating summary */}
      {reviewCount > 0 && (
        <Card className="p-5 mb-6">
          <div className="flex gap-8 items-center">
            <div className="text-center flex-shrink-0">
              <p className="text-5xl font-bold text-gray-900">{averageRating.toFixed(1)}</p>
              <StarDisplay rating={Math.round(averageRating)} size="md" />
              <p className="text-sm text-gray-500 mt-1">{reviewCount} reviews</p>
            </div>
            <div className="flex-1 space-y-1.5">
              {ratingCounts.map(({ star, count }) => (
                <RatingBar key={star} label={String(star)} count={count} total={totalLoaded} />
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm">Failed to load reviews. Please try again.</p>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && reviewCount === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
          <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No reviews yet</p>
          <p className="text-gray-500 text-sm mt-1">
            Be the first to review this item after renting it.
          </p>
        </div>
      )}

      {/* Review list */}
      {!isLoading && allReviews.length > 0 && (
        <div className="space-y-4">
          {allReviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              voted={votedReviewIds.has(review.id)}
              onMarkHelpful={handleMarkHelpful}
              isMarkingHelpful={markingHelpfulId === review.id}
              ownerResponse={
                review.response
                  ? { text: review.response, date: review.responseDate! }
                  : null
              }
              isOwner={isOwner}
              onRespond={async (reviewId, text) => {
                await respondToReview({ reviewId, response: text });
              }}
            />
          ))}
        </div>
      )}

      {/* Load More button */}
      {hasNextPage && (
        <div className="mt-6 text-center">
          <Button
            variant="secondary"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="min-w-[160px]"
          >
            {isFetchingNextPage ? (
              <span className="flex items-center gap-2">
                <Loader className="w-4 h-4 animate-spin" />
                Loading...
              </span>
            ) : (
              'Load More Reviews'
            )}
          </Button>
        </div>
      )}

      {!hasNextPage && totalLoaded > 0 && reviewCount > 10 && (
        <p className="text-center text-sm text-gray-500 mt-6">
          Showing all {totalLoaded} reviews
        </p>
      )}
    </section>
  );
}
