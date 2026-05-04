import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  onChange: (rating: number) => void;
  readOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * StarRating - Interactive star rating component
 * Allows users to select a rating from 1-5 stars
 * Supports keyboard navigation for accessibility
 */
export default function StarRating({
  value,
  onChange,
  readOnly = false,
  size = 'md',
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  const handleClick = (rating: number) => {
    if (!readOnly) {
      onChange(rating);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, rating: number) => {
    if (readOnly) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChange(rating);
    } else if (e.key === 'ArrowRight' && rating < 5) {
      e.preventDefault();
      onChange(rating + 1);
    } else if (e.key === 'ArrowLeft' && rating > 1) {
      e.preventDefault();
      onChange(rating - 1);
    }
  };

  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => handleClick(star)}
          onMouseEnter={() => !readOnly && setHoverValue(star)}
          onMouseLeave={() => setHoverValue(null)}
          onKeyDown={(e) => handleKeyDown(e, star)}
          disabled={readOnly}
          className={`${sizeClasses[size]} transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 rounded-full ${
            readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'
          }`}
          aria-label={`Rate ${star} stars`}
          tabIndex={readOnly ? -1 : 0}
        >
          <Star
            className={`w-full h-full transition-all duration-200 ${
              (hoverValue !== null ? hoverValue : value) >= star
                ? 'fill-accent text-accent'
                : 'text-gray-300'
            }`}
          />
        </button>
      ))}
    </div>
  );
}
