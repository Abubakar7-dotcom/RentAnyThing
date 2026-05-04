import React, { useState } from 'react';
import { X, Loader } from 'lucide-react';
import { Listing } from '../types/listing';
import { Button } from './Button';
import { Card } from './Card';
import StarRating from './StarRating';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing;
  onSuccess?: () => void;
  onSubmit: (rating: number, comment: string) => Promise<void>;
}

/**
 * ReviewModal - Modal for submitting reviews for completed rentals
 * Displays listing info, star rating input, and comment textarea
 */
export default function ReviewModal({
  isOpen,
  onClose,
  listing,
  onSuccess,
  onSubmit,
}: ReviewModalProps) {
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const maxCommentLength = 2000;
  const commentLength = comment.length;
  const isFormValid = rating > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit(rating, comment);
      setSuccess(true);

      // Auto-close after 2 seconds
      setTimeout(() => {
        resetForm();
        onClose();
        onSuccess?.();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit review');
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setRating(0);
    setComment('');
    setError(null);
    setSuccess(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 border-b border-gray-200 p-6 flex items-center justify-between bg-white">
          <h2 className="text-2xl font-bold text-gray-900">Write a Review</h2>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Listing Info */}
          <Card className="p-4 bg-gray-50">
            <div className="flex gap-4">
              {listing.images && listing.images.length > 0 && (
                <img
                  src={listing.images[0].url}
                  alt={listing.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
              )}
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 line-clamp-2">
                  {listing.name}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  ${listing.dailyPrice}/day
                </p>
              </div>
            </div>
          </Card>

          {/* Star Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Rating <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-4">
              <StarRating
                value={rating}
                onChange={setRating}
                size="lg"
              />
              {rating > 0 && (
                <span className="text-sm text-gray-600">
                  {rating} out of 5 stars
                </span>
              )}
            </div>
          </div>

          {/* Comment Textarea */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Comment <span className="text-gray-500 text-xs">(optional)</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, maxCommentLength))}
              placeholder="Share your experience with this item..."
              maxLength={maxCommentLength}
              disabled={isSubmitting}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent resize-none disabled:bg-gray-50 disabled:text-gray-500"
              rows={5}
            />
            <div className="mt-2 flex justify-between items-center">
              <p className="text-xs text-gray-500">
                {commentLength} / {maxCommentLength} characters
              </p>
              {commentLength > maxCommentLength * 0.9 && (
                <p className="text-xs text-orange-600">
                  Approaching character limit
                </p>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm text-green-800">
                ✓ Review submitted successfully!
              </p>
            </div>
          )}

          {/* Info Message */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              Your review helps other users make informed decisions. Please be honest and respectful.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={handleClose}
              disabled={isSubmitting}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={!isFormValid || isSubmitting}
              className="flex-1 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Review'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
