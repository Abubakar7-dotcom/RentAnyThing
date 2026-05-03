import React from 'react';
import { Heart, MapPin, Star } from 'lucide-react';
import { Listing } from '../types/listing';
import { Badge } from './Badge';

/**
 * ListingCard component props
 */
interface ListingCardProps {
  listing: Listing;
  onWishlistToggle?: (listingId: string, isWishlisted: boolean) => void;
  isWishlisted?: boolean;
  onClick?: () => void;
}

/**
 * ListingCard component
 * Displays a listing in card format with image, price, rating, and wishlist button
 */
export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  onWishlistToggle,
  isWishlisted = false,
  onClick,
}) => {
  const mainImage = listing.images?.[0];

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onWishlistToggle?.(listing.id, !isWishlisted);
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200 cursor-pointer group"
    >
      {/* Image Container */}
      <div className="relative h-48 bg-gray-200 overflow-hidden">
        {mainImage ? (
          <img
            src={mainImage.url}
            alt={listing.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-300">
            <span className="text-gray-500">No image</span>
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistClick}
          className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors"
          aria-label="Add to wishlist"
        >
          <Heart
            size={20}
            className={isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}
          />
        </button>

        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <Badge variant="primary" size="sm">
            {listing.category}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600">
          {listing.name}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1 text-sm text-gray-600 mb-3">
          <MapPin size={16} />
          <span className="line-clamp-1">{listing.location}</span>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1">
            <Star size={16} className="fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium text-gray-900">
              {listing.averageRating.toFixed(1)}
            </span>
          </div>
          <span className="text-sm text-gray-500">({listing.reviewCount} reviews)</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-gray-900">
            ${listing.dailyPrice.toFixed(2)}
          </span>
          <span className="text-sm text-gray-600">/day</span>
        </div>

        {/* Deposit Info */}
        {listing.depositAmount > 0 && (
          <p className="text-xs text-gray-500 mt-2">
            Deposit: ${listing.depositAmount.toFixed(2)}
          </p>
        )}
      </div>
    </div>
  );
};
