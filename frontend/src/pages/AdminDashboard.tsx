import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Star,
  FileText,
  Activity,
  Loader,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { useAdminOverview } from '../hooks/useAdmin';
import AdminUsersPage from './AdminUsersPage';
import AdminListingsPage from './AdminListingsPage';
import AdminRentalsPage from './AdminRentalsPage';
import AdminReviewsPage from './AdminReviewsPage';
import AdminAuditLogsPage from './AdminAuditLogsPage';
import AdminSystemHealthPage from './AdminSystemHealthPage';

// ============================================================================
// Tab definitions
// ============================================================================

type TabId = 'overview' | 'users' | 'listings' | 'rentals' | 'reviews' | 'audit-logs' | 'system-health';

const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
  { id: 'listings', label: 'Listings', icon: <Package className="w-4 h-4" /> },
  { id: 'rentals', label: 'Rentals', icon: <ShoppingCart className="w-4 h-4" /> },
  { id: 'reviews', label: 'Reviews', icon: <Star className="w-4 h-4" /> },
  { id: 'audit-logs', label: 'Audit Logs', icon: <FileText className="w-4 h-4" /> },
  { id: 'system-health', label: 'System Health', icon: <Activity className="w-4 h-4" /> },
];

// ============================================================================
// Overview Section
// ============================================================================

function StatCard({ label, value, sub, color }: { label: string; value: number; sub?: string; color: string }) {
  return (
    <Card className="p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${color}`}>{value.toLocaleString()}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </Card>
  );
}

function AdminOverviewSection() {
  const { data: overview, isLoading, error } = useAdminOverview();

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Failed to load overview data.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Platform overview and key metrics</p>
      </div>

      {/* Total Counts */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Platform Totals</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={overview.counts.users} color="text-blue-600" />
          <StatCard label="Total Listings" value={overview.counts.listings} color="text-green-600" />
          <StatCard label="Total Rentals" value={overview.counts.rentals} color="text-purple-600" />
          <StatCard label="Total Reviews" value={overview.counts.reviews} color="text-yellow-600" />
        </div>
      </div>

      {/* Key Metrics */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Key Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-5 border-l-4 border-l-green-500">
            <p className="text-sm text-gray-500">Active Rentals</p>
            <p className="text-3xl font-bold text-green-600 mt-1">
              {overview.metrics.activeRentals}
            </p>
            <p className="text-xs text-gray-400 mt-1">Currently in progress</p>
          </Card>
          <Card className="p-5 border-l-4 border-l-yellow-500">
            <p className="text-sm text-gray-500">Pending Requests</p>
            <p className="text-3xl font-bold text-yellow-600 mt-1">
              {overview.metrics.pendingRentals}
            </p>
            <p className="text-xs text-gray-400 mt-1">Awaiting owner approval</p>
          </Card>
          <Card className="p-5 border-l-4 border-l-blue-500">
            <p className="text-sm text-gray-500">New Users (7 days)</p>
            <p className="text-3xl font-bold text-blue-600 mt-1">
              {overview.metrics.newUsersThisWeek}
            </p>
            <p className="text-xs text-gray-400 mt-1">Registered this week</p>
          </Card>
        </div>
      </div>

      {/* Quick Links */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {TABS.filter((t) => t.id !== 'overview').map((tab) => (
            <Card key={tab.id} className="p-4 hover:bg-gray-50 cursor-pointer" hoverable>
              <div className="flex items-center gap-2 text-gray-700">
                {tab.icon}
                <span className="font-medium">{tab.label}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Main AdminDashboard Component
// ============================================================================

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const sidebarItems = TABS.map((tab) => ({
    id: tab.id,
    label: tab.label,
    icon: tab.icon,
    href: `/admin#${tab.id}`,
  }));

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverviewSection />;
      case 'users':
        return <AdminUsersPage />;
      case 'listings':
        return <AdminListingsPage />;
      case 'rentals':
        return <AdminRentalsPage />;
      case 'reviews':
        return <AdminReviewsPageWrapper />;
      case 'audit-logs':
        return <AdminAuditLogsPage />;
      case 'system-health':
        return <AdminSystemHealthPage />;
      default:
        return <AdminOverviewSection />;
    }
  };

  return (
    <DashboardLayout
      sidebarItems={sidebarItems}
      activeItemId={activeTab}
      onSidebarItemClick={(id) => setActiveTab(id as TabId)}
    >
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-0 -mx-4 md:-mx-8 px-4 md:px-8 bg-white sticky top-0 z-10">
        <nav className="flex gap-1 overflow-x-auto" aria-label="Admin sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="-mx-4 md:-mx-8">{renderContent()}</div>
    </DashboardLayout>
  );
}

/**
 * Wrapper for AdminReviewsPage to strip the DashboardLayout wrapper
 * since AdminDashboard already provides the layout.
 */
function AdminReviewsPageWrapper() {
  // AdminReviewsPage wraps itself in DashboardLayout, so we render it
  // in a portal-like way by just rendering the inner content.
  // Since we can't easily strip the layout, we render it in a nested div
  // and use CSS to hide the outer layout shell.
  return (
    <div className="admin-reviews-wrapper">
      <AdminReviewsPage />
    </div>
  );
}
