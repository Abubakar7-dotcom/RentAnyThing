import React, { useState } from 'react';
import { ArrowLeft, Heart, Share2, MapPin, Star, Calendar, DollarSign } from 'lucide-react';
import { Button, Badge, Avatar, Card, CardBody } from '../components';
import { useListing } from '../hooks/useListings';
import { useToast } from '../hooks/useToast';

/**
 * ProductDetailPage component
 * Displays detailed information about a listing
 */
export const ProductDetailPage: React.FC<{ listingId: string }> = ({ listingId }) => {
  const { addToast } = useToast();
  const { data: listing, isLoading, error } = useListing(listingId);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Loading listing...</p>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">Failed to load listing. Please try again.</p>
        </div>
      </div>
    );
  }

  const mainImage = listing.images?.[selectedImageIndex];

  const handleWishlistToggle = () => {
    setIsWishlisted(!isWishlisted);
    addToast(
      'success',
      isWishlisted ? 'Removed from wishlist' : 'Added to wishlist'
    );
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: listing.name,
        text: listing.description,
        url: window.location.href,
      });
    } else {
      addToast('info', 'Share link copied to clipboard');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft size={20} />
            Back
          </button>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={handleWishlistToggle}>
              <Heart
                size={20}
                className={isWishlisted ? 'fill-red-500 text-red-500' : ''}
              />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleShare}>
              <Share2 size={20} />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Image Gallery */}
          <div className="lg:col-span-2">
            {/* Main Image */}
            <div className="mb-4 bg-gray-200 rounded-lg overflow-hidden h-96">
              {mainImage ? (
                <img
                  src={mainImage.url}
                  alt={listing.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-gray-500">No image available</span>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {listing.images && listing.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {listing.images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImageIndex === index
                        ? 'border-blue-600'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={`${listing.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            {/* Category Badge */}
            <Badge variant="primary" className="mb-4">
              {listing.category}
            </Badge>

            {/* Title */}
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{listing.name}</h1>

            {/* Location */}
            <div className="flex items-center gap-2 text-gray-600 mb-4">
              <MapPin size={18} />
              <span>{listing.location}</span>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex items-center gap-1">
                <Star size={18} className="fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{listing.averageRating.toFixed(1)}</span>
              </div>
              <span className="text-gray-600">({listing.reviewCount} reviews)</span>
            </div>

            {/* Price Card */}
            <Card className="mb-6">
              <CardBody>
                <div className="space-y-4">
                  <div>
                    <p className="text-gray-600 text-sm mb-1">Daily Price</p>
                    <p className="text-3xl font-bold text-gray-900">
                      ${listing.dailyPrice.toFixed(2)}
                      <span className="text-lg text-gray-600">/day</span>
                    </p>
                  </div>

                  {listing.depositAmount > 0 && (
                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-gray-600 text-sm mb-1">Security Deposit</p>
                      <p className="text-xl font-semibold text-gray-900">
                        ${listing.depositAmount.toFixed(2)}
                      </p>
                    </div>
                  )}

                  <div className="pt-4 border-t border-gray-200 space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>Min rental: {listing.minRentalDays} days</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>Max rental: {listing.maxRentalDays} days</span>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Owner Info */}
            {listing.owner && (
              <Card className="mb-6">
                <CardBody>
                  <div className="flex items-center gap-4">
                    <Avatar
                      src={listing.owner.profilePictureUrl}
                      initials={listing.owner.fullName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                      size="lg"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {listing.owner.fullName}
                      </h3>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Star size={14} className="fill-yellow-400 text-yellow-400" />
                        <span>{listing.owner.averageRating.toFixed(1)}</span>
                        <span>({listing.owner.reviewCount} reviews)</span>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button variant="primary" className="w-full">
                Rent Now
              </Button>
              <Button variant="secondary" className="w-full">
                Contact Owner
              </Button>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-12 max-w-3xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">About this item</h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {listing.description}
          </p>
        </div>

        {/* Reviews Section */}
        {listing.reviews && listing.reviews.length > 0 && (
          <div className="mt-12 max-w-3xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Reviews</h2>
            <div className="space-y-4">
              {listing.reviews.map((review: any) => (
                <Card key={review.id}>
                  <CardBody>
                    <div className="flex gap-4">
                      <Avatar
                        src={review.reviewer.profilePictureUrl}
                        initials={review.reviewer.fullName
                          .split(' ')
                          .map((n: string) => n[0])
                          .join('')}
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">
                            {review.reviewer.fullName}
                          </h4>
                          <div className="flex gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                size={16}
                                className={
                                  i < review.rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                        <p className="text-sm text-gray-500 mt-2">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
