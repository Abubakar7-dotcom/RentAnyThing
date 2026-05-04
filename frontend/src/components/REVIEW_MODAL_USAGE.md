# ReviewModal Component Usage Guide

## Overview

The `ReviewModal` component allows users to submit reviews for listings they have completed renting. It includes star rating selection, optional comments, and form validation.

## Components

### 1. StarRating Component

A reusable star rating input component with keyboard accessibility.

**Props:**
- `value: number` - Current rating (0-5)
- `onChange: (rating: number) => void` - Callback when rating changes
- `readOnly?: boolean` - Whether the rating is read-only (default: false)
- `size?: 'sm' | 'md' | 'lg'` - Star size (default: 'md')

**Example:**
```tsx
import { StarRating } from '../components';

function MyComponent() {
  const [rating, setRating] = useState(0);

  return (
    <StarRating
      value={rating}
      onChange={setRating}
      size="lg"
    />
  );
}
```

**Features:**
- Click to select rating
- Hover preview
- Keyboard navigation (Arrow keys, Enter, Space)
- Accessible with ARIA labels
- Smooth animations

### 2. ReviewModal Component

Modal for submitting reviews for completed rentals.

**Props:**
- `isOpen: boolean` - Whether modal is visible
- `onClose: () => void` - Callback to close modal
- `listing: Listing` - The listing being reviewed
- `onSuccess?: () => void` - Callback after successful submission
- `onSubmit: (rating: number, comment: string) => Promise<void>` - Submission handler

**Example:**
```tsx
import { ReviewModal } from '../components';
import { useSubmitReview } from '../hooks';

function MyRentalsPage() {
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const { mutateAsync: submitReview } = useSubmitReview();

  const handleOpenReview = (listing) => {
    setSelectedListing(listing);
    setIsReviewOpen(true);
  };

  const handleSubmitReview = async (rating, comment) => {
    await submitReview({
      listingId: selectedListing.id,
      rating,
      comment,
    });
  };

  return (
    <>
      <button onClick={() => handleOpenReview(listing)}>
        Write Review
      </button>

      <ReviewModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        listing={selectedListing}
        onSubmit={handleSubmitReview}
        onSuccess={() => {
          // Refresh rentals or show success message
        }}
      />
    </>
  );
}
```

**Features:**
- Displays listing image and name
- Star rating selector (1-5 stars)
- Comment textarea with character counter (max 2000 chars)
- Form validation (rating required)
- Loading state during submission
- Success/error messages
- Auto-closes after successful submission
- Keyboard accessible (Escape to close)

## useReviews Hook

Custom React Query hooks for review operations.

### useSubmitReview

Submit a review for a completed rental.

```tsx
const { mutateAsync: submitReview, isPending } = useSubmitReview();

await submitReview({
  listingId: 'listing-id',
  rating: 5,
  comment: 'Great item!',
});
```

### useListingReviews

Fetch reviews for a specific listing.

```tsx
const { data: reviews, isLoading } = useListingReviews(
  listingId,
  page,
  limit,
  sortBy // 'recent' | 'rating-high' | 'rating-low' | 'helpful'
);
```

### useMarkHelpful

Mark a review as helpful.

```tsx
const { mutate: markHelpful } = useMarkHelpful();

markHelpful(reviewId);
```

### useDeleteReview

Delete a review (admin only).

```tsx
const { mutate: deleteReview } = useDeleteReview();

deleteReview(reviewId);
```

## Integration Example

Here's how to integrate ReviewModal into the MyRentalsPage:

```tsx
import { useState } from 'react';
import { ReviewModal } from '../components';
import { useSubmitReview } from '../hooks';
import { RentalStatus } from '../types/rental';

export default function MyRentalsPage() {
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const { mutateAsync: submitReview } = useSubmitReview();

  const handleWriteReview = (rental) => {
    setSelectedListing(rental.listing);
    setIsReviewOpen(true);
  };

  const handleSubmitReview = async (rating, comment) => {
    await submitReview({
      listingId: selectedListing.id,
      rating,
      comment,
    });
  };

  return (
    <>
      {/* Rental cards */}
      {rentals.items.map((rental) => (
        <div key={rental.id}>
          {/* ... rental info ... */}
          
          {rental.status === RentalStatus.COMPLETED && (
            <button onClick={() => handleWriteReview(rental)}>
              Write Review
            </button>
          )}
        </div>
      ))}

      {/* Review Modal */}
      {selectedListing && (
        <ReviewModal
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          listing={selectedListing}
          onSubmit={handleSubmitReview}
          onSuccess={() => {
            // Refresh rentals
            setIsReviewOpen(false);
          }}
        />
      )}
    </>
  );
}
```

## Styling

The components use Tailwind CSS and follow the design tokens from `ui-reference.md`:

- Primary color: `#2563EB` (blue)
- Accent color: `#F97316` (orange)
- Border radius: `0.75rem` (12px)
- Transitions: `duration-200` or `duration-300`

## Accessibility

Both components are fully accessible:

- **StarRating:**
  - Keyboard navigation with arrow keys
  - Enter/Space to select
  - ARIA labels for each star
  - Focus indicators

- **ReviewModal:**
  - Close button with aria-label
  - Form labels with required indicators
  - Error messages
  - Loading state feedback
  - Character counter for textarea

## API Integration

The components expect the following API endpoints:

- `POST /api/reviews` - Submit a review
- `GET /api/reviews/listing/:listingId` - Get reviews for a listing
- `POST /api/reviews/:id/helpful` - Mark review as helpful
- `DELETE /api/reviews/:id` - Delete a review (admin only)

See the backend API documentation for more details.
