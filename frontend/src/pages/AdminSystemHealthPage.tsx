import React from 'react';
import { Loader, RefreshCw, Database, Clock, Users, Package, ShoppingCart, Star, FileText } from 'lucide-react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { useSystemHealth } from '../hooks/useAdmin';

function MetricCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">{icon}</div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

function DbStatusBadge({ status }: { status: 'healthy' | 'degraded' | 'down' }) {
  const map = {
    healthy: { variant: 'success' as const, label: 'Healthy' },
    degraded: { variant: 'warning' as const, label: 'Degraded' },
    down: { variant: 'danger' as const, label: 'Down' },
  };
  const { variant, label } = map[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export default function AdminSystemHealthPage() {
  const { data: health, isLoading, error, dataUpdatedAt } = useSystemHealth(30000);

  const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : '—';

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Health</h1>
          <p className="text-gray-600 mt-1">Platform metrics and database status (auto-refreshes every 30s)</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RefreshCw className="w-4 h-4" />
          Last updated: {lastUpdated}
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Failed to load system health data. Please try again.</p>
        </div>
      )}

      {health && (
        <div className="space-y-6">
          {/* Overall Status */}
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Overall Status</h2>
                <p className="text-sm text-gray-500 mt-0.5">{health.timestamp}</p>
              </div>
              <Badge variant={health.status === 'healthy' ? 'success' : 'warning'} size="lg">
                {health.status === 'healthy' ? '✓ Healthy' : '⚠ Degraded'}
              </Badge>
            </div>
          </Card>

          {/* Database */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Database</h2>
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Database className="w-5 h-5 text-gray-600" />
                  <div>
                    <p className="font-medium text-gray-900">PostgreSQL</p>
                    <p className="text-sm text-gray-500">Response time: {health.database.responseMs}ms</p>
                  </div>
                </div>
                <DbStatusBadge status={health.database.status} />
              </div>
            </Card>
          </div>

          {/* Uptime */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Server Uptime</h2>
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="font-medium text-gray-900">{health.uptime.formatted}</p>
                  <p className="text-sm text-gray-500">{health.uptime.ms.toLocaleString()}ms</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Entity Counts */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Platform Counts</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <MetricCard icon={<Users className="w-5 h-5" />} label="Users" value={health.counts.users} />
              <MetricCard icon={<Package className="w-5 h-5" />} label="Listings" value={health.counts.listings} />
              <MetricCard icon={<ShoppingCart className="w-5 h-5" />} label="Rentals" value={health.counts.rentals} />
              <MetricCard icon={<Star className="w-5 h-5" />} label="Reviews" value={health.counts.reviews} />
              <MetricCard icon={<FileText className="w-5 h-5" />} label="Audit Logs" value={health.counts.auditLogs} />
            </div>
          </div>

          {/* Active Metrics */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Active Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <MetricCard
                icon={<ShoppingCart className="w-5 h-5" />}
                label="Active Rentals"
                value={health.activeMetrics.activeRentals}
                sub="Currently in progress"
              />
              <MetricCard
                icon={<Clock className="w-5 h-5" />}
                label="Pending Rentals"
                value={health.activeMetrics.pendingRentals}
                sub="Awaiting approval"
              />
              <MetricCard
                icon={<Users className="w-5 h-5" />}
                label="New Users (7d)"
                value={health.activeMetrics.newUsersThisWeek}
                sub="Registered this week"
              />
            </div>
          </div>

          {/* Response Time */}
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">API Response Time (this request)</p>
              <p className="font-medium text-gray-900">{health.responseTimeMs}ms</p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
