import React, { useState } from 'react';
import { useForfeitDeposit } from '@/hooks/useDeposits';
import { formatCurrency } from '@/lib/utils';
import { Button } from './Button';
import { Input } from './Input';
import { useToast } from '@/hooks/useToast';

interface ForfeitDepositModalProps {
  rentalId: string;
  listingName: string;
  depositAmount: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

/**
 * Modal for forfeiting a deposit due to damage or policy violation
 */
export function ForfeitDepositModal({
  rentalId,
  listingName,
  depositAmount,
  isOpen,
  onClose,
  onSuccess,
}: ForfeitDepositModalProps) {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();
  const forfeitMutation = useForfeitDeposit();

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reason.trim()) {
      addToast('error', 'Validation Error', 'Please provide a reason for forfeiture');
      return;
    }

    if (reason.length > 500) {
      addToast('error', 'Validation Error', 'Reason must be 500 characters or less');
      return;
    }

    setIsSubmitting(true);

    try {
      await forfeitMutation.mutateAsync({
        rentalId,
        reason,
      });

      addToast('success', 'Deposit Forfeited', 'The deposit has been forfeited successfully');

      setReason('');
      onClose();
      onSuccess?.();
    } catch (error: any) {
      addToast(
        'error',
        'Error',
        error?.message || 'Failed to forfeit deposit'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full mx-4">
        {/* Header */}
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Forfeit Deposit</h2>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Warning */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">
              <strong>Warning:</strong> This action will forfeit the deposit of{' '}
              <strong>{formatCurrency(depositAmount)}</strong> for <strong>{listingName}</strong>.
              This cannot be undone.
            </p>
          </div>

          {/* Reason Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason for Forfeiture <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe the reason for forfeiture (e.g., damage to item, policy violation)"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={4}
              maxLength={500}
              disabled={isSubmitting}
            />
            <p className="text-xs text-gray-500 mt-1">
              {reason.length}/500 characters
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="accent"
              disabled={isSubmitting || !reason.trim()}
              className="flex-1"
            >
              {isSubmitting ? 'Forfeiting...' : 'Forfeit Deposit'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
