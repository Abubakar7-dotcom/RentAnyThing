import React, { useState } from 'react';
import { Search, Loader, UserX, UserCheck, Trash2, Shield } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { useToast } from '../hooks/useToast';
import {
  useAdminUsers,
  useChangeUserRole,
  useToggleUserSuspension,
  useDeleteUser,
  AdminUser,
} from '../hooks/useAdmin';

// ============================================================================
// Confirmation Modal
// ============================================================================

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel: string;
  confirmVariant?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

function ConfirmModal({
  title,
  message,
  confirmLabel,
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
  isLoading,
}: ConfirmModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="p-6 max-w-sm w-full">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant={confirmVariant}
            className="flex-1"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
}

// ============================================================================
// Role Badge
// ============================================================================

function RoleBadge({ role }: { role: AdminUser['role'] }) {
  const map: Record<AdminUser['role'], { variant: 'primary' | 'warning' | 'danger'; label: string }> = {
    ADMIN: { variant: 'danger', label: 'Admin' },
    USER: { variant: 'primary', label: 'User' },
    GUEST: { variant: 'warning', label: 'Guest' },
  };
  const { variant, label } = map[role];
  return <Badge variant={variant} size="sm">{label}</Badge>;
}

// ============================================================================
// Main Component
// ============================================================================

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [confirmAction, setConfirmAction] = useState<{
    type: 'role' | 'suspend' | 'delete';
    user: AdminUser;
    newRole?: string;
  } | null>(null);

  const { addToast } = useToast();

  const { data, isLoading, error } = useAdminUsers({ page, search, role: roleFilter });
  const changeRole = useChangeUserRole();
  const toggleSuspend = useToggleUserSuspension();
  const deleteUser = useDeleteUser();

  const users: AdminUser[] = data?.data ?? [];
  const pagination = data?.pagination;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    const { type, user, newRole } = confirmAction;

    try {
      if (type === 'role' && newRole) {
        await changeRole.mutateAsync({ id: user.id, role: newRole });
        addToast('success', `Role changed to ${newRole} for ${user.fullName}`);
      } else if (type === 'suspend') {
        await toggleSuspend.mutateAsync(user.id);
        addToast('success', user.isSuspended ? `${user.fullName} unsuspended` : `${user.fullName} suspended`);
      } else if (type === 'delete') {
        await deleteUser.mutateAsync(user.id);
        addToast('success', `${user.fullName} deleted`);
      }
      setConfirmAction(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Action failed';
      addToast('error', 'Action failed', message);
    }
  };

  const isActionLoading = changeRole.isPending || toggleSuspend.isPending || deleteUser.isPending;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
        <p className="text-gray-600 mt-1">Manage users, roles, and account status</p>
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
              placeholder="Search by email or name..."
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
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">User</option>
          <option value="GUEST">Guest</option>
        </select>
      </div>

      {pagination && (
        <p className="text-sm text-gray-500 mb-4">{pagination.total} user{pagination.total !== 1 ? 's' : ''} found</p>
      )}

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Failed to load users. Please try again.</p>
        </div>
      )}

      {!isLoading && users.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No users found.</p>
        </Card>
      )}

      {!isLoading && users.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-700">User</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Role</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Joined</th>
                <th className="text-right px-4 py-3 font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-900">{user.fullName}</p>
                      <p className="text-gray-500 text-xs">{user.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="px-4 py-3">
                    {user.isDeleted ? (
                      <Badge variant="danger" size="sm">Deleted</Badge>
                    ) : user.isSuspended ? (
                      <Badge variant="warning" size="sm">Suspended</Badge>
                    ) : (
                      <Badge variant="success" size="sm">Active</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {/* Role change */}
                      <select
                        value={user.role}
                        onChange={(e) =>
                          setConfirmAction({ type: 'role', user, newRole: e.target.value })
                        }
                        disabled={user.isDeleted}
                        className="text-xs px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                        title="Change role"
                      >
                        <option value="GUEST">Guest</option>
                        <option value="USER">User</option>
                        <option value="ADMIN">Admin</option>
                      </select>

                      {/* Suspend/Unsuspend */}
                      <button
                        onClick={() => setConfirmAction({ type: 'suspend', user })}
                        disabled={user.isDeleted}
                        title={user.isSuspended ? 'Unsuspend' : 'Suspend'}
                        className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-50 text-yellow-600"
                      >
                        {user.isSuspended ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => setConfirmAction({ type: 'delete', user })}
                        disabled={user.isDeleted}
                        title="Delete user"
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

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-gray-600">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="secondary"
            disabled={page === pagination.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <ConfirmModal
          title={
            confirmAction.type === 'role'
              ? 'Change User Role'
              : confirmAction.type === 'suspend'
              ? confirmAction.user.isSuspended
                ? 'Unsuspend User'
                : 'Suspend User'
              : 'Delete User'
          }
          message={
            confirmAction.type === 'role'
              ? `Change ${confirmAction.user.fullName}'s role to ${confirmAction.newRole}?`
              : confirmAction.type === 'suspend'
              ? confirmAction.user.isSuspended
                ? `Unsuspend ${confirmAction.user.fullName}? They will regain access.`
                : `Suspend ${confirmAction.user.fullName}? They will lose access.`
              : `Permanently delete ${confirmAction.user.fullName}? This cannot be undone. The user must have no active rentals.`
          }
          confirmLabel={
            confirmAction.type === 'role'
              ? 'Change Role'
              : confirmAction.type === 'suspend'
              ? confirmAction.user.isSuspended
                ? 'Unsuspend'
                : 'Suspend'
              : 'Delete'
          }
          confirmVariant={confirmAction.type === 'delete' ? 'danger' : 'primary'}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmAction(null)}
          isLoading={isActionLoading}
        />
      )}
    </div>
  );
}
