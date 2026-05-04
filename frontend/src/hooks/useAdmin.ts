import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// ============================================================================
// Types
// ============================================================================

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: 'GUEST' | 'USER' | 'ADMIN';
  isSuspended: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  profilePictureUrl?: string;
}

export interface AdminListing {
  id: string;
  name: string;
  description: string;
  category: string;
  dailyPrice: number;
  depositAmount: number;
  status: 'AVAILABLE' | 'UNAVAILABLE' | 'DELETED';
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  owner: { id: string; fullName: string; email: string };
  images: Array<{ imageUrl: string }>;
  _count: { rentals: number; reviews: number };
}

export interface AdminRental {
  id: string;
  startDate: string;
  endDate: string;
  totalCost: number;
  depositAmount: number;
  status: 'PENDING' | 'APPROVED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  listing: { id: string; name: string; ownerId: string };
  renter: { id: string; fullName: string; email: string };
}

export interface AuditLog {
  id: string;
  userId: string | null;
  actionType: string;
  entityType: string;
  entityId: string | null;
  oldValues: Record<string, unknown> | null;
  newValues: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  user: { id: string; email: string; fullName: string } | null;
}

export interface SystemHealth {
  status: 'healthy' | 'degraded';
  timestamp: string;
  uptime: { ms: number; formatted: string };
  database: { status: 'healthy' | 'degraded' | 'down'; responseMs: number };
  counts: { users: number; listings: number; rentals: number; reviews: number; auditLogs: number };
  activeMetrics: { activeRentals: number; pendingRentals: number; newUsersThisWeek: number };
  responseTimeMs: number;
}

export interface AdminOverview {
  counts: { users: number; listings: number; rentals: number; reviews: number };
  metrics: { activeRentals: number; pendingRentals: number; newUsersThisWeek: number };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

// ============================================================================
// Helper
// ============================================================================

async function adminFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, { credentials: 'include', ...options });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || 'Request failed');
  }
  return data;
}

// ============================================================================
// Overview
// ============================================================================

export function useAdminOverview() {
  return useQuery({
    queryKey: ['admin-overview'],
    queryFn: () =>
      adminFetch<{ success: true; data: AdminOverview }>(`${API_BASE_URL}/admin/overview`),
    select: (d) => d.data,
  });
}

// ============================================================================
// Users
// ============================================================================

export function useAdminUsers(params: { page: number; search?: string; role?: string }) {
  const query = new URLSearchParams({ page: String(params.page), limit: '20' });
  if (params.search) query.set('search', params.search);
  if (params.role) query.set('role', params.role);

  return useQuery({
    queryKey: ['admin-users', params],
    queryFn: () =>
      adminFetch<{ success: true; data: AdminUser[]; pagination: Pagination }>(
        `${API_BASE_URL}/admin/users?${query}`
      ),
  });
}

export function useChangeUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      adminFetch(`${API_BASE_URL}/admin/users/${id}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });
}

export function useToggleUserSuspension() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      adminFetch(`${API_BASE_URL}/admin/users/${id}/suspend`, { method: 'PUT' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      adminFetch(`${API_BASE_URL}/admin/users/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });
}

// ============================================================================
// Listings
// ============================================================================

export function useAdminListings(params: {
  page: number;
  search?: string;
  category?: string;
  status?: string;
}) {
  const query = new URLSearchParams({ page: String(params.page), limit: '20' });
  if (params.search) query.set('search', params.search);
  if (params.category) query.set('category', params.category);
  if (params.status) query.set('status', params.status);

  return useQuery({
    queryKey: ['admin-listings', params],
    queryFn: () =>
      adminFetch<{ success: true; data: AdminListing[]; pagination: Pagination }>(
        `${API_BASE_URL}/admin/listings?${query}`
      ),
  });
}

export function useDeleteListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      adminFetch(`${API_BASE_URL}/admin/listings/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-listings'] }),
  });
}

export function useChangeListingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      adminFetch(`${API_BASE_URL}/admin/listings/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-listings'] }),
  });
}

// ============================================================================
// Rentals
// ============================================================================

export function useAdminRentals(params: { page: number; search?: string; status?: string }) {
  const query = new URLSearchParams({ page: String(params.page), limit: '20' });
  if (params.search) query.set('search', params.search);
  if (params.status) query.set('status', params.status);

  return useQuery({
    queryKey: ['admin-rentals', params],
    queryFn: () =>
      adminFetch<{ success: true; data: AdminRental[]; pagination: Pagination }>(
        `${API_BASE_URL}/admin/rentals?${query}`
      ),
  });
}

export function useChangeRentalStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      adminFetch(`${API_BASE_URL}/admin/rentals/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-rentals'] }),
  });
}

// ============================================================================
// Audit Logs
// ============================================================================

export function useAdminAuditLogs(params: {
  page: number;
  search?: string;
  userId?: string;
  actionType?: string;
  dateFrom?: string;
  dateTo?: string;
}) {
  const query = new URLSearchParams({ page: String(params.page), limit: '20' });
  if (params.search) query.set('search', params.search);
  if (params.userId) query.set('userId', params.userId);
  if (params.actionType) query.set('actionType', params.actionType);
  if (params.dateFrom) query.set('dateFrom', params.dateFrom);
  if (params.dateTo) query.set('dateTo', params.dateTo);

  return useQuery({
    queryKey: ['admin-audit-logs', params],
    queryFn: () =>
      adminFetch<{ success: true; data: AuditLog[]; pagination: Pagination }>(
        `${API_BASE_URL}/admin/audit-logs?${query}`
      ),
  });
}

// ============================================================================
// System Health
// ============================================================================

export function useSystemHealth(refetchInterval?: number) {
  return useQuery({
    queryKey: ['admin-system-health'],
    queryFn: () =>
      adminFetch<{ success: true; data: SystemHealth }>(`${API_BASE_URL}/admin/system-health`),
    select: (d) => d.data,
    refetchInterval: refetchInterval ?? 30000,
  });
}
