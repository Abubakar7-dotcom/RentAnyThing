import React, { useState } from 'react';
import { Search, Loader, Trash2 } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { useToast } from '../hooks/useToast';
import {
  useAdminListings,
  useDeleteListing,
  useChangeListingStatus,
  AdminListing,
} from '../hooks/useAdmin';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

function ConfirmModal({ title, message, confirmLabel, onConfirm, onCancel, isLoading }: ConfirmModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="p-6 max-w-sm w-full">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onCancel} disabled={isLoading}>Cancel</Button>
          <Button variant="danger" className="flex-1" onClick={onConfirm} disabled={isLoading}>
            {isLoading ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: AdminListing['status'] }) {
  const map: Record<AdminListing['status'], { variant: 'success' | 'warning' | 'danger'; label: string }> = {
    AVAILABLE: { variant: 'success', label: 'Available' },
    UNAVAILABLE: { variant: 'warning', label: 'Unavailable' },
    DELETED: { variant: 'danger', label: 'Deleted' },
  };
  const { variant, label } = map[status];
  return <Badge variant={variant} size="sm">{label}</Badge>;
}

export default function AdminListingsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const { addToast } = useToast();
  const { data, isLoading, error } = useAdminListings({
    page,
    search,
    category: categoryFilter,
    status: statusFilter,
  });
  const deleteListing = useDeleteListing();
  const changeStatus = useChangeListingStatus();

  const listings: AdminListing[] = data?.data ?? [];
  const pagination = data?.pagination;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      await deleteListing.mutateAsync(confirmDeleteId);
      addToast('success', 'Listing deleted successfully');
      setConfirmDeleteId(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete listing';
      addToast('error', 'Delete failed', message);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await changeStatus.mutateAsync({ id, status });
      addToast('success', `Listing status changed to ${status}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update status';
      addToast('error', 'Status update failed', message);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Listing Moderation</h1>
        <p className="text-gray-600 mt-1">Manage and moderate platform listings</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-64">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or owner..."
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <Button variant="primary" type="submit" size="sm">Search</Button>
          {search && (
            <Button variant="secondary" size="sm" onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}>
              Clear
            </Button>
          )}
        </form>

        <input
          type="text"
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
          placeholder="Category filter..."
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-40"
        />

        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="UNAVAILABLE">Unavailable</option>
          <option value="DELETED">Deleted</option>
        </select>
      </div>

      {pagination && (
        <p className="text-sm text-gray-500 mb-4">{pagination.total} listing{pagination.total !== 1 ? 's' : ''} found</p>
      )}

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Failed to load listings. Please try again.</p>
        </div>
      )}

      {!isLoading && listings.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No listings found.</p>
        </Card>
      )}

      {!isLoading && listings.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-700">Listing</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Owner</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Rentals</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Created</th>
                <th className="text-right px-4 py-3 font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => (
                <tr key={listing.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 max-w-48 truncate">{listing.name}</p>
                    <p className="text-gray-500 text-xs">${Number(listing.dailyPrice).toFixed(2)}/day</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-gray-900">{listing.owner.fullName}</p>
                    <p className="text-gray-500 text-xs">{listing.owner.email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{listing.category}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={listing.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-600">{listing._count.rentals}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(listing.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <select
                        value={listing.status}
                        onChange={(e) => handleStatusChange(listing.id, e.target.value)}
                        className="text-xs px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                        title="Change status"
                      >
                        <option value="AVAILABLE">Available</option>
                        <option value="UNAVAILABLE">Unavailable</option>
                        <option value="DELETED">Deleted</option>
                      </select>
                      <button
                        onClick={() => setConfirmDeleteId(listing.id)}
                        disabled={listing.status === 'DELETED'}
                        title="Delete listing"
                        className="p-1.5 rounded hover:bg-red-50 disabled:opacity-50 text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="flex items-center px-4 text-sm text-gray-600">Page {page} of {pagination.totalPages}</span>
          <Button variant="secondary" disabled={page === pagination.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}

      {confirmDeleteId && (
        <ConfirmModal
          title="Delete Listing"
          message="Are you sure you want to delete this listing? This action cannot be undone. The listing must have no active rentals."
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setConfirmDeleteId(null)}
          isLoading={deleteListing.isPending}
        />
      )}
    </div>
  );
}
