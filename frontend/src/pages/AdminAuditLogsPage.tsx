import React, { useState } from 'react';
import { Search, Loader, ChevronDown, ChevronRight } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { useAdminAuditLogs, AuditLog } from '../hooks/useAdmin';

function ActionTypeBadge({ actionType }: { actionType: string }) {
  const isAdmin = actionType.includes('ROLE') || actionType.includes('SUSPEND') || actionType.includes('DELETED');
  const isAuth = actionType.includes('LOGIN') || actionType.includes('LOGOUT') || actionType.includes('SIGNUP');
  const isListing = actionType.includes('LISTING');
  const isRental = actionType.includes('RENTAL');

  let variant: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary' = 'secondary';
  if (isAdmin) variant = 'danger';
  else if (isAuth) variant = 'info';
  else if (isListing) variant = 'primary';
  else if (isRental) variant = 'success';

  return (
    <Badge variant={variant} size="sm">
      {actionType.replace(/_/g, ' ')}
    </Badge>
  );
}

function ValuesDisplay({ values, label }: { values: Record<string, unknown> | null; label: string }) {
  const [expanded, setExpanded] = useState(false);
  if (!values || Object.keys(values).length === 0) return null;

  return (
    <div className="mt-1">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800"
      >
        {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        {label}
      </button>
      {expanded && (
        <pre className="mt-1 text-xs bg-gray-50 border border-gray-200 rounded p-2 overflow-x-auto max-w-xs">
          {JSON.stringify(values, null, 2)}
        </pre>
      )}
    </div>
  );
}

export default function AdminAuditLogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [actionTypeFilter, setActionTypeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { data, isLoading, error } = useAdminAuditLogs({
    page,
    search,
    actionType: actionTypeFilter,
    dateFrom,
    dateTo,
  });

  const logs: AuditLog[] = data?.data ?? [];
  const pagination = data?.pagination;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setSearchInput('');
    setActionTypeFilter('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const ACTION_TYPES = [
    'USER_LOGIN', 'USER_LOGOUT', 'USER_SIGNUP',
    'USER_ROLE_CHANGED', 'USER_SUSPENDED', 'USER_UNSUSPENDED', 'USER_DELETED',
    'LISTING_CREATED', 'LISTING_UPDATED', 'LISTING_DELETED', 'LISTING_STATUS_CHANGED',
    'RENTAL_CREATED', 'RENTAL_APPROVED', 'RENTAL_REJECTED', 'RENTAL_CANCELLED',
    'RENTAL_COMPLETED', 'RENTAL_STATUS_CHANGED', 'REVIEW_DELETED',
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
        <p className="text-gray-600 mt-1">Track all user and admin actions on the platform</p>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-6">
        <div className="flex flex-wrap gap-3">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-64">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by action, entity, or user..."
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <Button variant="primary" type="submit" size="sm">Search</Button>
          </form>

          <select
            value={actionTypeFilter}
            onChange={(e) => { setActionTypeFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Actions</option>
            {ACTION_TYPES.map((t) => (
              <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">From:</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">To:</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {(search || actionTypeFilter || dateFrom || dateTo) && (
            <Button variant="secondary" size="sm" onClick={clearFilters}>Clear All</Button>
          )}
        </div>
      </Card>

      {pagination && (
        <p className="text-sm text-gray-500 mb-4">{pagination.total} log{pagination.total !== 1 ? 's' : ''} found</p>
      )}

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Failed to load audit logs. Please try again.</p>
        </div>
      )}

      {!isLoading && logs.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No audit logs found.</p>
        </Card>
      )}

      {!isLoading && logs.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-700">Timestamp</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">User</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Action</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Entity</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Changes</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">IP</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    {log.user ? (
                      <div>
                        <p className="text-gray-900">{log.user.fullName}</p>
                        <p className="text-gray-500 text-xs">{log.user.email}</p>
                      </div>
                    ) : (
                      <span className="text-gray-400 text-xs">System</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <ActionTypeBadge actionType={log.actionType} />
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-gray-700">{log.entityType}</p>
                    {log.entityId && (
                      <p className="text-gray-400 text-xs font-mono truncate max-w-24" title={log.entityId}>
                        {log.entityId.slice(0, 8)}...
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <ValuesDisplay values={log.oldValues} label="Old values" />
                    <ValuesDisplay values={log.newValues} label="New values" />
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {log.ipAddress || '—'}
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
    </div>
  );
}
