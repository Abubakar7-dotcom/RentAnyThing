import React from 'react';
import { X, Check } from 'lucide-react';
import {
  getNotificationIcon,
  getNotificationColor,
  formatRelativeTime,
} from '@/hooks/useNotifications';

interface NotificationItemProps {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string | Date;
  onMarkAsRead?: (id: string) => void;
  onDelete?: (id: string) => void;
  onClick?: () => void;
}

/**
 * Individual notification item component
 */
export function NotificationItem({
  id,
  type,
  title,
  message,
  isRead,
  createdAt,
  onMarkAsRead,
  onDelete,
  onClick,
}: NotificationItemProps) {
  const handleMarkAsRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    onMarkAsRead?.(id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(id);
  };

  return (
    <div
      onClick={onClick}
      className={`p-4 border-l-4 cursor-pointer transition-all hover:shadow-md ${
        getNotificationColor(type)
      } ${!isRead ? 'border-l-blue-500 bg-blue-50' : 'border-l-gray-300'}`}
    >
      <div className="flex gap-3">
        {/* Icon */}
        <div className="text-2xl flex-shrink-0 mt-1">
          {getNotificationIcon(type)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-gray-900 text-sm">
                {title}
              </p>
              <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                {message}
              </p>
              <p className="text-gray-400 text-xs mt-1">
                {formatRelativeTime(createdAt)}
              </p>
            </div>

            {/* Unread Indicator */}
            {!isRead && (
              <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1" />
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-3">
            {!isRead && onMarkAsRead && (
              <button
                onClick={handleMarkAsRead}
                className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 px-2 py-1 rounded hover:bg-blue-100 transition-colors"
              >
                <Check size={14} />
                Mark as read
              </button>
            )}
            {onDelete && (
              <button
                onClick={handleDelete}
                className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-200 transition-colors"
              >
                <X size={14} />
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
