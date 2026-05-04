import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export interface Review {
  id: string;
  listingId: string;
  userId: string;
  rating: number;
  comment: string | null;
  helpfulCount: number;
  response: string | null;
  responseDate: string | null;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    profilePictureUrl: string | null;
  };
}

export interface ReviewPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ReviewsResponse {
  data: Review[];
  pagination: ReviewPagination;
}

export type ReviewSortBy = 'recent' | 'rating-high' | 'rating-low' | 'helpful';

/**
 * useListingReviews hook
 * Fetch reviews for a specific listing with sorting and pagination
 */
export const useListingReviews = (
  listingId: string,
  sortBy: ReviewSortBy = 'recent',
  limit: number = 10
) => {
  return useInfiniteQuery({
    queryKey: ['reviews', listingId, sortBy, limit],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await fetch(
        `${API_BASE_URL}/reviews?listingId=${listingId}&page=${pageParam}&limit=${limit}&sortBy=${sortBy}`,
        { credentials: 'include' }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch reviews');
      }

      const data = await response.json();
      return data as ReviewsResponse;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination.hasNextPage) {
        return lastPage.pagination.page + 1;
      }
      return undefined;
    },
    enabled: !!listingId,
  });
};

/**
 * useSubmitReview hook
 * Submit a review for a completed rental
 */
export const useSubmitReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reviewData: {
      listingId: string;
      rating: number;
      comment: string;
    }) => {
      const response = await fetch(`${API_BASE_URL}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(reviewData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to submit review');
      }

      return await response.json();
    },
    onSuccess: (data) => {
      // Invalidate reviews for this listing
      queryClient.invalidateQueries({
        queryKey: ['reviews', data.data.listingId],
      });
      // Invalidate listing detail to update rating
      queryClient.invalidateQueries({
        queryKey: ['listing', data.data.listingId],
      });
      // Invalidate my rentals to update review status
      queryClient.invalidateQueries({
        queryKey: ['my-rentals'],
      });
    },
  });
};

/**
 * useMarkHelpful hook
 * Toggle helpfulness vote for a review with optimistic updates
 */
export const useMarkHelpful = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reviewId: string) => {
      const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}/helpful`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to toggle helpful vote');
      }

      return await response.json() as { success: boolean; data: Review & { voted: boolean } };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
    },
  });
};

/**
 * useRespondToReview hook
 * Listing owner responds to a review
 */
export const useRespondToReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reviewId, response }: { reviewId: string; response: string }) => {
      const res = await fetch(`${API_BASE_URL}/reviews/${reviewId}/response`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ response }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error?.message || 'Failed to submit response');
      }

      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
    },
  });
};

/**
 * useDeleteReview hook
 * Delete a review (admin only)
 */
export const useDeleteReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reviewId: string) => {
      const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to delete review');
      }

      return await response.json();
    },
    onSuccess: () => {
      // Invalidate all reviews
      queryClient.invalidateQueries({
        queryKey: ['reviews'],
      });
    },
  });
};
