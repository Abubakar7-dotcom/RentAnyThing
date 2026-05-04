import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Rental, RentalDetail, PaginatedRentals, CreateRentalDTO, AvailabilityRange } from '../types/rental';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * useMyRentals hook
 * Fetch rentals where user is the renter
 */
export const useMyRentals = (page: number = 1, limit: number = 20) => {
  return useQuery({
    queryKey: ['my-rentals', page, limit],
    queryFn: async () => {
      const response = await fetch(
        `${API_BASE_URL}/rentals/my-rentals?page=${page}&limit=${limit}`,
        { credentials: 'include' }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch rentals');
      }

      const data = await response.json();
      return data.data as PaginatedRentals;
    },
  });
};

/**
 * useMyRequests hook
 * Fetch rental requests for listings owned by user
 */
export const useMyRequests = (page: number = 1, limit: number = 20) => {
  return useQuery({
    queryKey: ['my-requests', page, limit],
    queryFn: async () => {
      const response = await fetch(
        `${API_BASE_URL}/rentals/my-requests?page=${page}&limit=${limit}`,
        { credentials: 'include' }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch requests');
      }

      const data = await response.json();
      return data.data as PaginatedRentals;
    },
  });
};

/**
 * useCreateRental hook
 * Create a new rental request
 */
export const useCreateRental = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rentalData: CreateRentalDTO) => {
      const response = await fetch(`${API_BASE_URL}/rentals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          ...rentalData,
          startDate: rentalData.startDate.toISOString(),
          endDate: rentalData.endDate.toISOString(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to create rental');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-rentals'] });
    },
  });
};

/**
 * useApproveRental hook
 * Approve a rental request
 */
export const useApproveRental = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rentalId: string) => {
      const response = await fetch(`${API_BASE_URL}/rentals/${rentalId}/approve`, {
        method: 'PUT',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to approve rental');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-requests'] });
    },
  });
};

/**
 * useAvailability hook
 * Get unavailable date ranges for a listing
 */
export const useAvailability = (listingId: string) => {
  return useQuery({
    queryKey: ['availability', listingId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/listings/${listingId}/availability`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch availability');
      }

      const data = await response.json();
      return data.data.unavailableDates as AvailabilityRange[];
    },
    enabled: !!listingId,
  });
};

/**
 * useProcessPayment hook
 * Process payment for a rental
 */
export const useProcessPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rentalId: string) => {
      const response = await fetch(`${API_BASE_URL}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ rentalId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to process payment');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-rentals'] });
      queryClient.invalidateQueries({ queryKey: ['my-requests'] });
    },
  });
};

/**
 * useRejectRental hook
 * Reject a rental request
 */
export const useRejectRental = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rentalId: string) => {
      const response = await fetch(`${API_BASE_URL}/rentals/${rentalId}/reject`, {
        method: 'PUT',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to reject rental');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-requests'] });
    },
  });
};

/**
 * useCancelRental hook
 * Cancel a rental request
 */
export const useCancelRental = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rentalId: string) => {
      const response = await fetch(`${API_BASE_URL}/rentals/${rentalId}/cancel`, {
        method: 'PUT',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to cancel rental');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-rentals'] });
    },
  });
};

/**
 * useRentalDetail hook
 * Get rental details by ID
 */
export const useRentalDetail = (rentalId: string) => {
  return useQuery({
    queryKey: ['rental-detail', rentalId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/rentals/${rentalId}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch rental details');
      }

      const data = await response.json();
      return data.data as RentalDetail;
    },
    enabled: !!rentalId,
  });
};
