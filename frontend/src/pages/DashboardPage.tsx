import React, { useState } from 'react';
import { Search, Filter, ChevronDown } from 'lucide-react';
import { Button, Input, ListingCard } from '../components';
import { useListings } from '../hooks/useListings';
import { ListingFilters, ListingCategory } from '../types/listing';
import { useToast } from '../hooks/useToast';

/**
 * DashboardPage component
 * Browse and search listings with filters
 */
export const DashboardPage: React.FC = () => {
  const { addToast } = useToast();

  // Filter state
  const [filters, setFilters] = useState<ListingFilters>({
    search: '',
    sortBy: 'newest',
    page: 1,
    limit: 20,
  });

  const [showFilters, setShowFilters] = useState(false);

  // Fetch listings
  const { data, isLoading, error } = useListings(filters);

  const handleSearch = (value: string) => {
    setFilters({ ...filters, search: value, page: 1 });
  };

  const handleCategoryChange = (category: ListingCategory | undefined) => {
    setFilters({ ...filters, category, page: 1 });
  };

  const handleSortChange = (sortBy: string) => {
    setFilters({ ...filters, sortBy: sortBy as any, page: 1 });
  };

  const handlePriceChange = (minPrice?: number, maxPrice?: number) => {
    setFilters({ ...filters, minPrice, maxPrice, page: 1 });
  };

  const handlePageChange = (page: number) => {
    setFilters({ ...filters, page });
  };

  const handleWishlistToggle = (listingId: string, isWishlisted: boolean) => {
    addToast(
      isWishlisted ? 'success' : 'info',
      isWishlisted ? 'Added to wishlist' : 'Removed from wishlist'
    );
  };

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">Failed to load listings. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Browse Listings</h1>

          {/* Search Bar */}
          <div className="flex gap-3 mb-4">
            <Input
              type="search"
              placeholder="Search listings..."
              value={filters.search || ''}
              onChange={(e) => handleSearch(e.target.value)}
              icon={<Search size={18} />}
              className="flex-1"
            />
            <Button
              variant="secondary"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter size={18} />
              Filters
            </Button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={filters.category || ''}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as ListingCategory | undefined)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Categories</option>
                  {Object.values(ListingCategory).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Min Price Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Min Price
                </label>
                <Input
                  type="number"
                  placeholder="$0"
                  value={filters.minPrice || ''}
                  onChange={(e) =>
                    handlePriceChange(
                      e.target.value ? parseFloat(e.target.value) : undefined,
                      filters.maxPrice
                    )
                  }
                />
              </div>

              {/* Max Price Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Price
                </label>
                <Input
                  type="number"
                  placeholder="$1000"
                  value={filters.maxPrice || ''}
                  onChange={(e) =>
                    handlePriceChange(
                      filters.minPrice,
                      e.target.value ? parseFloat(e.target.value) : undefined
                    )
                  }
                />
              </div>

              {/* Sort Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sort By
                </label>
                <select
                  value={filters.sortBy || 'newest'}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="inline-block w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
              <p className="text-gray-600">Loading listings...</p>
            </div>
          </div>
        ) : data && data.items.length > 0 ? (
          <>
            {/* Results Info */}
            <div className="mb-6">
              <p className="text-gray-600">
                Showing {(filters.page! - 1) * (filters.limit || 20) + 1} to{' '}
                {Math.min(filters.page! * (filters.limit || 20), data.total)} of {data.total}{' '}
                listings
              </p>
            </div>

            {/* Listings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {data.items.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  onWishlistToggle={handleWishlistToggle}
                  onClick={() => {
                    // Navigate to listing detail
                    window.location.href = `/listings/${listing.id}`;
                  }}
                />
              ))}
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="flex justify-center gap-2">
                <Button
                  variant="secondary"
                  disabled={filters.page === 1}
                  onClick={() => handlePageChange(filters.page! - 1)}
                >
                  Previous
                </Button>

                {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={filters.page === page ? 'primary' : 'secondary'}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </Button>
                ))}

                <Button
                  variant="secondary"
                  disabled={filters.page === data.totalPages}
                  onClick={() => handlePageChange(filters.page! + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No listings found</p>
            <p className="text-gray-500">Try adjusting your filters or search terms</p>
          </div>
        )}
      </div>
    </div>
  );
};
