import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Listing, ListingDetail, ListingFilters, PaginatedListings, CreateListingDTO, UpdateListingDTO } from '../types/listing';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * useListings hook
 * Fetch listings with filters and pagination
 */
export const useListings = (filters?: ListingFilters) => {
  const queryParams = new URLSearchParams();

  if (filters?.search) queryParams.append('search', filters.search);
  if (filters?.category) queryParams.append('category', filters.category);
  if (filters?.minPrice !== undefined) queryParams.append('minPrice', filters.minPrice.toString());
  if (filters?.maxPrice !== undefined) queryParams.append('maxPrice', filters.maxPrice.toString());
  if (filters?.sortBy) queryParams.append('sortBy', filters.sortBy);
  if (filters?.page) queryParams.append('page', filters.page.toString());
  if (filters?.limit) queryParams.append('limit', filters.limit.toString());

  return useQuery({
    queryKey: ['listings', filters],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/listings?${queryParams}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch listings');
      }

      const data = await response.json();
      return data.data as PaginatedListings;
    },
  });
};

/**
 * useListing hook
 * Fetch a single listing by ID
 */
export const useListing = (id: string) => {
  return useQuery({
    queryKey: ['listing', id],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/listings/${id}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch listing');
      }

      const data = await response.json();
      return data.data as ListingDetail;
    },
    enabled: !!id,
  });
};

/**
 * useCreateListing hook
 * Create a new listing
 */
export const useCreateListing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (listingData: CreateListingDTO) => {
      const response = await fetch(`${API_BASE_URL}/listings/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(listingData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to create listing');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
};

/**
 * useUpdateListing hook
 * Update an existing listing
 */
export const useUpdateListing = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updateData: UpdateListingDTO) => {
      const response = await fetch(`${API_BASE_URL}/listings/${id}/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to update listing');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', id] });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
};

/**
 * useDeleteListing hook
 * Delete a listing
 */
export const useDeleteListing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${API_BASE_URL}/listings/${id}/delete`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to delete listing');
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
};
