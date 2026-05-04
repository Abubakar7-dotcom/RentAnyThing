/**
 * Listing category enum
 */
export enum ListingCategory {
  ELECTRONICS = 'ELECTRONICS',
  FURNITURE = 'FURNITURE',
  SPORTS = 'SPORTS',
  TOOLS = 'TOOLS',
  VEHICLES = 'VEHICLES',
  CLOTHING = 'CLOTHING',
  BOOKS = 'BOOKS',
  TOYS = 'TOYS',
  KITCHEN = 'KITCHEN',
  GARDEN = 'GARDEN',
  OTHER = 'OTHER',
}

/**
 * Listing image structure
 */
export interface ListingImage {
  id: string;
  listingId: string;
  url: string;
  displayOrder: number;
  createdAt: Date;
}

/**
 * Listing structure
 */
export interface Listing {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  category: ListingCategory;
  dailyPrice: number;
  depositAmount: number;
  location: string;
  minRentalDays: number;
  maxRentalDays: number;
  images: ListingImage[];
  averageRating: number;
  reviewCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Review structure
 */
export interface Review {
  id: string;
  listingId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Owner information (for listing detail)
 */
export interface ListingOwner {
  id: string;
  fullName: string;
  profilePictureUrl?: string;
  averageRating: number;
  reviewCount: number;
}

/**
 * Listing detail with owner and reviews
 */
export interface ListingDetail extends Listing {
  owner: ListingOwner;
  reviews?: Review[];
}

/**
 * Create listing DTO
 */
export interface CreateListingDTO {
  name: string;
  description: string;
  category: ListingCategory;
  dailyPrice: number;
  depositAmount: number;
  location: string;
  minRentalDays?: number;
  maxRentalDays?: number;
  images?: File[];
}

/**
 * Update listing DTO
 */
export interface UpdateListingDTO {
  name?: string;
  description?: string;
  category?: ListingCategory;
  dailyPrice?: number;
  depositAmount?: number;
  location?: string;
  minRentalDays?: number;
  maxRentalDays?: number;
  imagesToRemove?: string[];
  imagesToAdd?: File[];
}

/**
 * Listing filters
 */
export interface ListingFilters {
  search?: string;
  category?: ListingCategory;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'newest' | 'price-low' | 'price-high' | 'popular' | 'rating';
  page?: number;
  limit?: number;
}

/**
 * Paginated listings response
 */
export interface PaginatedListings {
  items: Listing[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Listing card props (for UI)
 */
export interface ListingCardProps {
  listing: Listing;
  onWishlistToggle?: (listingId: string, isWishlisted: boolean) => void;
  isWishlisted?: boolean;
  onClick?: () => void;
}
