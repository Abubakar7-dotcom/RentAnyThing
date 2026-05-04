import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DepositTransaction } from '@/types/rental';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Get user's deposit transaction history
 */
export function useDepositHistory(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['deposits', 'history', page, limit],
    queryFn: async () => {
      const response = await fetch(
        `${API_BASE_URL}/deposits/history?page=${page}&limit=${limit}`,
        { credentials: 'include' }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch deposit history');
      }

      return await response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Complete a rental and refund deposit
 */
export function useCompleteRental() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rentalId: string) => {
      const response = await fetch(`${API_BASE_URL}/rentals/${rentalId}/complete`, {
        method: 'PUT',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to complete rental');
      }

      return await response.json();
    },
    onSuccess: (data, rentalId) => {
      // Invalidate rental queries
      queryClient.invalidateQueries({ queryKey: ['my-rentals'] });
      queryClient.invalidateQueries({ queryKey: ['my-requests'] });
      queryClient.invalidateQueries({ queryKey: ['rental-detail', rentalId] });
      queryClient.invalidateQueries({ queryKey: ['deposits'] });
    },
  });
}

/**
 * Forfeit deposit for damage or policy violation
 */
export function useForfeitDeposit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ rentalId, reason }: { rentalId: string; reason: string }) => {
      const response = await fetch(`${API_BASE_URL}/rentals/${rentalId}/forfeit-deposit`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to forfeit deposit');
      }

      return await response.json();
    },
    onSuccess: (data, { rentalId }) => {
      // Invalidate rental queries
      queryClient.invalidateQueries({ queryKey: ['my-rentals'] });
      queryClient.invalidateQueries({ queryKey: ['my-requests'] });
      queryClient.invalidateQueries({ queryKey: ['rental-detail', rentalId] });
      queryClient.invalidateQueries({ queryKey: ['deposits'] });
    },
  });
}

/**
 * Calculate refund amount based on cancellation timing
 */
export function calculateRefundAmount(
  rentalCost: number,
  depositAmount: number,
  startDate: Date,
  cancelledAt: Date = new Date()
): {
  rentalRefund: number;
  depositRefund: number;
  totalRefund: number;
  reason: string;
} {
  const startDateObj = new Date(startDate);

  if (cancelledAt < startDateObj) {
    // Cancelled before start date - full refund
    return {
      rentalRefund: rentalCost,
      depositRefund: depositAmount,
      totalRefund: rentalCost + depositAmount,
      reason: 'Cancelled before rental start date - full refund',
    };
  } else {
    // Cancelled after start date - deposit only
    return {
      rentalRefund: 0,
      depositRefund: depositAmount,
      totalRefund: depositAmount,
      reason: 'Cancelled after rental start date - rental cost non-refundable, deposit refundable',
    };
  }
}

/**
 * Format deposit status for display
 */
export function formatDepositStatus(status: string): string {
  const statusMap: Record<string, string> = {
    HELD: 'Held',
    REFUNDED: 'Refunded',
    FORFEITED: 'Forfeited',
    RELEASED: 'Released',
  };
  return statusMap[status] || status;
}

/**
 * Get deposit status color for UI
 */
export function getDepositStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    HELD: 'bg-yellow-100 text-yellow-800',
    REFUNDED: 'bg-green-100 text-green-800',
    FORFEITED: 'bg-red-100 text-red-800',
    RELEASED: 'bg-blue-100 text-blue-800',
  };
  return colorMap[status] || 'bg-gray-100 text-gray-800';
}
