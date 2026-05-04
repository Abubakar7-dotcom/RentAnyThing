import React, { useState } from 'react';
import { Search, Loader } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { useToast } from '../hooks/useToast';
import { useAdminRentals, useChangeRentalStatus, AdminRental } from '../hooks/useAdmin';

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
          <Button variant="primary" className="flex-1" onClick={onConfirm} disabled={isLoading}>
            {isLoading ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function RentalStatusBadge({ status }: { status: AdminRental['status'] }) {
  const map: Record<AdminRental['status'], { variant: 'warning' | 'primary' | 'success' | 'secondary' | 'danger'; label: string }> = {
    PENDING: { variant: 'warning', label: 'Pending' },
    APPROVED: { variant: 'primary', label: 'Approved' },
    ACTIVE: { variant: 'success', label: 'Active' },
    COMPLETED: { variant: 'secondary', label: 'Completed' },
    CANCELLED: { variant: 'danger', label: 'Cancelled' },
  };
  const { variant, label } = map[status];
  return <Badge variant={variant} size="sm">{label}</Badge>;
}

export default function AdminRentalsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [confirmAction, setConfirmAction] = useState<{
    rentalId: string;
    newStatus: string;
    rentalLabel: string;
  } | null>(null);

  const { addToast } = useToast();
  const { data, isLoading, error } = useAdminRentals({ page, search, status: statusFilter });
  const changeStatus = useChangeRentalStatus();

  const rentals: AdminRental[] = data?.data ?? [];
  const pagination = data?.pagination;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleStatusChange = async () => {
    if (!confirmAction) return;
    try {
      await changeStatus.mutateAsync({ id: confirmAction.rentalId, status: confirmAction.newStatus });
      addToast('success', `Rental status changed to ${confirmAction.newStatus}`);
      setConfirmAction(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update status';
      addToast('error', 'Status update failed', message);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Rental Oversight</h1>
        <p className="text-gray-600 mt-1">Monitor and manage all platform rentals</p>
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
              placeholder="Search by listing or renter..."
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

        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {pagination && (
        <p className="text-sm text-gray-500 mb-4">{pagination.total} rental{pagination.total !== 1 ? 's' : ''} found</p>
      )}

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Failed to load rentals. Please try again.</p>
        </div>
      )}

      {!isLoading && rentals.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No rentals found.</p>
        </Card>
      )}

      {!isLoading && rentals.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-700">Listing</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Renter</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Dates</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Total</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rentals.map((rental) => (
                <tr key={rental.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 max-w-40 truncate">{rental.listing.name}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-gray-900">{rental.renter.fullName}</p>
                    <p className="text-gray-500 text-xs">{rental.renter.email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    <p>{new Date(rental.startDate).toLocaleDateString()}</p>
                    <p className="text-xs text-gray-400">to {new Date(rental.endDate).toLocaleDateString()}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-900 font-medium">
                    ${Number(rental.totalCost).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <RentalStatusBadge status={rental.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <select
                        value={rental.status}
                        onChange={(e) =>
                          setConfirmAction({
                            rentalId: rental.id,
                            newStatus: e.target.value,
                            rentalLabel: rental.listing.name,
                          })
                        }
                        className="text-xs px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                        title="Change status"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="APPROVED">Approved</option>
                        <option value="ACTIVE">Active</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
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

      {confirmAction && (
        <ConfirmModal
          title="Update Rental Status"
          message={`Change status of "${confirmAction.rentalLabel}" to ${confirmAction.newStatus}?`}
          confirmLabel="Update Status"
          onConfirm={handleStatusChange}
          onCancel={() => setConfirmAction(null)}
          isLoading={changeStatus.isPending}
        />
      )}
    </div>
  );
}
