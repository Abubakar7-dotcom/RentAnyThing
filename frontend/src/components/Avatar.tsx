import React from 'react';
import { User } from 'lucide-react';

/**
 * Avatar component sizes
 */
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Avatar component props
 */
interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  initials?: string;
  size?: AvatarSize;
  online?: boolean;
}

/**
 * Avatar component
 * Displays user avatar with image, initials, or default icon
 */
export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ src, alt = 'Avatar', initials, size = 'md', online = false, className = '', ...props }, ref) => {
    const sizeStyles: Record<AvatarSize, string> = {
      xs: 'w-6 h-6 text-xs',
      sm: 'w-8 h-8 text-sm',
      md: 'w-10 h-10 text-base',
      lg: 'w-12 h-12 text-lg',
      xl: 'w-16 h-16 text-2xl',
    };

    const onlineIndicatorSize: Record<AvatarSize, string> = {
      xs: 'w-1.5 h-1.5',
      sm: 'w-2 h-2',
      md: 'w-2.5 h-2.5',
      lg: 'w-3 h-3',
      xl: 'w-4 h-4',
    };

    const combinedClassName = `relative inline-flex items-center justify-center rounded-full bg-gray-200 font-semibold text-gray-700 overflow-hidden ${sizeStyles[size]} ${className}`;

    return (
      <div ref={ref} className={combinedClassName} {...props}>
        {src ? (
          <img src={src} alt={alt} className="w-full h-full object-cover" />
        ) : initials ? (
          <span>{initials}</span>
        ) : (
          <User className="w-1/2 h-1/2" />
        )}

        {online && (
          <div
            className={`absolute bottom-0 right-0 rounded-full bg-green-500 border-2 border-white ${onlineIndicatorSize[size]}`}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';
