import React, { useState } from 'react';
import { useMyRentals, useCancelRental, useRentalDetail } from '../hooks/useRentals';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { RentalStatus } from '../types/rental';
import { useToast } from '../hooks/useToast';
import { formatDate, formatCurrency } from '../lib/utils';
import RentalDetailModal from '../components/RentalDetailModal';
import ReviewModal from '../components/ReviewModal';
import { useSubmitReview } from '../hooks/useReviews';
import { Star } from 'lucide-react';

/**
 * MyRentalsPage - Display rentals where user is the renter
 */
export default function MyRentalsPage() {
  const [page, setPage] = useState(1);
  const [selectedRentalId, setSelectedRentalId] = useState<string | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedListingForReview, setSelectedListingForReview] = useState<any>(null);
  const { data: rentals, isLoading, error } = useMyRentals(page);
  const { mutate: cancelRental, isPending: isCancelling } = useCancelRental();
  const { data: selectedRental } = useRentalDetail(selectedRentalId || '');
  const { mutateAsync: submitReview } = useSubmitReview();
  const { addToast } = useToast();

  const handleCancelRental = (rentalId: string) => {
    if (window.confirm('Are you sure you want to cancel this rental request?')) {
      cancelRental(rentalId, {
        onSuccess: () => {
          addToast('success', 'Rental cancelled successfully');
          setSelectedRentalId(null);
        },
        onError: (error) => {
          addToast('error', 'Error', error.message);
        },
      });
    }
  };

  const handleOpenReviewModal = (listing: any) => {
    setSelectedListingForReview(listing);
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (rating: number, comment: string) => {
    if (!selectedListingForReview) return;

    await submitReview({
      listingId: selectedListingForReview.id,
      rating,
      comment,
    });

    addToast('success', 'Review submitted successfully');
  };

  const getStatusColor = (status: RentalStatus) => {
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

  if (error) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">Failed to load rentals. Please try again.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Rentals</h1>
          <p className="text-gray-600 mt-2">View and manage your rental requests</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : !rentals || rentals.items.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-gray-600 text-lg">No rentals yet</p>
            <p className="text-gray-500 mt-2">Start by browsing listings and making a rental request</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {rentals.items.map((rental) => (
              <Card key={rental.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      {rental.listing.images[0] && (
                        <img
                          src={rental.listing.images[0].url}
                          alt={rental.listing.name}
                          className="w-24 h-24 object-cover rounded-lg"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {rental.listing.name}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1">
                          Owner: {rental.listing.owner?.fullName || 'Unknown'}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className={getStatusColor(rental.status)}>
                            {rental.status}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                      <div>
                        <p className="text-gray-600 text-sm">Check-in</p>
                        <p className="font-semibold text-gray-900">
                          {formatDate(new Date(rental.startDate))}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Check-out</p>
                        <p className="font-semibold text-gray-900">
                          {formatDate(new Date(rental.endDate))}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Total Cost</p>
                        <p className="font-semibold text-gray-900">
                          {formatCurrency(rental.totalCost)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Deposit</p>
                        <p className="font-semibold text-gray-900">
                          {formatCurrency(rental.depositAmount)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedRentalId(rental.id)}
                    >
                      View Details
                    </Button>
                    {rental.status === RentalStatus.PENDING && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleCancelRental(rental.id)}
                        disabled={isCancelling}
                      >
                        {isCancelling ? 'Cancelling...' : 'Cancel'}
                      </Button>
                    )}
                    {rental.status === RentalStatus.COMPLETED && !rental.hasReview && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleOpenReviewModal(rental.listing)}
                        className="flex items-center gap-2"
                      >
                        <Star className="w-4 h-4" />
                        Write Review
                      </Button>
                    )}
                    {rental.status === RentalStatus.COMPLETED && rental.hasReview && (
                      <Badge className="bg-green-100 text-green-800 text-center">
                        ✓ Reviewed
                      </Badge>
                    )}
                  </div>
                </div>
              </Card>
            ))}

            {/* Pagination */}
            {rentals.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button
                  variant="secondary"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <span className="flex items-center px-4 text-gray-600">
                  Page {page} of {rentals.totalPages}
                </span>
                <Button
                  variant="secondary"
                  disabled={page === rentals.totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Rental Detail Modal */}
        {selectedRentalId && selectedRental && (
          <RentalDetailModal
            rental={selectedRental}
            onClose={() => setSelectedRentalId(null)}
            userRole="renter"
          />
        )}

        {/* Review Modal */}
        {reviewModalOpen && selectedListingForReview && (
          <ReviewModal
            isOpen={reviewModalOpen}
            onClose={() => {
              setReviewModalOpen(false);
              setSelectedListingForReview(null);
            }}
            listing={selectedListingForReview}
            onSubmit={handleSubmitReview}
            onSuccess={() => {
              // Refresh rentals to update review status
              setPage(page);
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
