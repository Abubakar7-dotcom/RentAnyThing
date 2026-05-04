import React, { useState } from 'react';
import { useDepositHistory, formatDepositStatus, getDepositStatusColor } from '@/hooks/useDeposits';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from './Button';
import { Card } from './Card';

/**
 * Display user's deposit transaction history
 */
export function DepositHistoryTable() {
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, error } = useDepositHistory(page, limit);

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex justify-center items-center h-32">
          <div className="text-gray-500">Loading deposit history...</div>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6 border-red-200 bg-red-50">
        <div className="text-red-700">Failed to load deposit history</div>
      </Card>
    );
  }

  const { deposits = [], pagination = {} } = data?.data || {};

  if (deposits.length === 0) {
    return (
      <Card className="p-6">
        <div className="text-center text-gray-500">
          <p>No deposit transactions yet</p>
        </div>
      </Card>
    );
  }

  const totalPages = pagination.pages || 1;

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Listing
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Held Date
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                  Released Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {deposits.map((deposit: any) => (
                <tr key={deposit.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="font-medium">{deposit.rental?.listing?.name || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {formatCurrency(Number(deposit.depositAmount))}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDepositStatusColor(deposit.status)}`}>
                      {formatDepositStatus(deposit.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {formatDate(new Date(deposit.heldAt))}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {deposit.releasedAt ? formatDate(new Date(deposit.releasedAt)) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>

          <div className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
