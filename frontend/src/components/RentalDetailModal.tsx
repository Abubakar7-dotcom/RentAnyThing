import React from 'react';
import { RentalDetail, RentalStatus, PaymentStatus, DepositStatus } from '../types/rental';
import { formatDate, formatCurrency } from '../lib/utils';
import { Button } from './Button';
import { Badge } from './Badge';

interface RentalDetailModalProps {
  rental: RentalDetail;
  onClose: () => void;
  userRole: 'renter' | 'owner';
}

/**
 * RentalDetailModal - Display complete rental information
 */
export default function RentalDetailModal({
  rental,
  onClose,
  userRole,
}: RentalDetailModalProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case RentalStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case RentalStatus.APPROVED:
      case RentalStatus.ACTIVE:
        return 'bg-green-100 text-green-800';
      case RentalStatus.COMPLETED:
        return 'bg-blue-100 text-blue-800';
      case RentalStatus.CANCELLED:
      case RentalStatus.REJECTED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case PaymentStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case PaymentStatus.COMPLETED:
        return 'bg-green-100 text-green-800';
      case PaymentStatus.FAILED:
        return 'bg-red-100 text-red-800';
      case PaymentStatus.REFUNDED:
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDepositStatusColor = (status: string) => {
    switch (status) {
      case DepositStatus.HELD:
        return 'bg-yellow-100 text-yellow-800';
      case DepositStatus.RELEASED:
        return 'bg-green-100 text-green-800';
      case DepositStatus.FORFEITED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Rental Details</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Listing Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Listing Information</h3>
            <div className="flex gap-4">
              {rental.listing.images[0] && (
                <img
                  src={rental.listing.images[0].url}
                  alt={rental.listing.name}
                  className="w-32 h-32 object-cover rounded-lg"
                />
              )}
              <div className="flex-1">
                <h4 className="text-lg font-semibold text-gray-900">
                  {rental.listing.name}
                </h4>
                <p className="text-gray-600 mt-2">
                  Daily Price: {formatCurrency(rental.listing.dailyPrice)}
                </p>
                <p className="text-gray-600">
                  Owner: {rental.listing.owner?.fullName || 'Unknown'}
                </p>
              </div>
            </div>
          </div>

          {/* Rental Dates */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Rental Dates</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Check-in</p>
                <p className="font-semibold text-gray-900 mt-1">
                  {formatDate(new Date(rental.startDate))}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Check-out</p>
                <p className="font-semibold text-gray-900 mt-1">
                  {formatDate(new Date(rental.endDate))}
                </p>
              </div>
            </div>
          </div>

          {/* Cost Breakdown */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost Breakdown</h3>
            <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between">
                <span className="text-gray-600">Rental Cost:</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(rental.totalCost - rental.depositAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Deposit:</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(rental.depositAmount)}
                </span>
              </div>
              <div className="border-t border-gray-200 pt-2 flex justify-between">
                <span className="font-semibold text-gray-900">Total:</span>
                <span className="font-bold text-lg text-gray-900">
                  {formatCurrency(rental.totalCost)}
                </span>
              </div>
            </div>
          </div>

          {/* Rental Status */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Rental Status</h3>
            <Badge className={getStatusColor(rental.status)}>
              {rental.status}
            </Badge>
          </div>

          {/* Payment Information */}
          {rental.payment && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Information</h3>
              <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(rental.payment.amount)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Status:</span>
                  <Badge className={getPaymentStatusColor(rental.payment.status)}>
                    {rental.payment.status}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date:</span>
                  <span className="text-gray-900">
                    {formatDate(new Date(rental.payment.createdAt))}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Deposit Information */}
          {rental.depositTransaction && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Deposit Information</h3>
              <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(rental.depositTransaction.amount)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Status:</span>
                  <Badge className={getDepositStatusColor(rental.depositTransaction.status)}>
                    {rental.depositTransaction.status}
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {/* User Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {userRole === 'renter' ? 'Owner Information' : 'Renter Information'}
            </h3>
            <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-lg">
              {userRole === 'renter' && rental.listing.owner?.profilePictureUrl && (
                <img
                  src={rental.listing.owner.profilePictureUrl}
                  alt={rental.listing.owner.fullName}
                  className="w-12 h-12 rounded-full object-cover"
                />
              )}
              {userRole === 'owner' && rental.renter.profilePictureUrl && (
                <img
                  src={rental.renter.profilePictureUrl}
                  alt={rental.renter.fullName}
                  className="w-12 h-12 rounded-full object-cover"
                />
              )}
              <div>
                <p className="font-semibold text-gray-900">
                  {userRole === 'renter'
                    ? rental.listing.owner?.fullName
                    : rental.renter.fullName}
                </p>
              </div>
            </div>
          </div>

          {/* Timestamps */}
          <div className="text-sm text-gray-500 border-t border-gray-200 pt-4">
            <p>Created: {formatDate(new Date(rental.createdAt))}</p>
            <p>Last Updated: {formatDate(new Date(rental.updatedAt))}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-6 flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
