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
 * Listing status
 */
export enum ListingStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED',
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
  averageRating: number;
  reviewCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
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
