import React, { useState } from 'react';
import { ChevronRight, Home, Package, ShoppingCart, Settings, LogOut, Menu, X } from 'lucide-react';

/**
 * Sidebar navigation item
 */
interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
  badge?: number;
}

/**
 * Sidebar component props
 */
interface SidebarProps {
  items: NavItem[];
  activeItemId?: string;
  onItemClick?: (itemId: string) => void;
  onLogout?: () => void;
  userName?: string;
}

/**
 * Sidebar component
 * Collapsible sidebar (72px → 240px) with hover-to-expand behavior
 */
export const Sidebar: React.FC<SidebarProps> = ({
  items,
  activeItemId,
  onItemClick,
  onLogout,
  userName = 'User',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const defaultItems: NavItem[] = [
    {
      id: 'home',
      label: 'Dashboard',
      icon: <Home size={20} />,
      href: '/dashboard',
    },
    {
      id: 'listings',
      label: 'My Listings',
      icon: <Package size={20} />,
      href: '/listings',
    },
    {
      id: 'rentals',
      label: 'My Rentals',
      icon: <ShoppingCart size={20} />,
      href: '/rentals',
      badge: 2,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings size={20} />,
      href: '/settings',
    },
  ];

  const navItems = items.length > 0 ? items : defaultItems;

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        className="fixed bottom-6 right-6 z-40 md:hidden p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label="Toggle sidebar"
      >
        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen bg-gray-900 text-white transition-all duration-300 z-40 md:z-0 ${
          isExpanded || isMobileOpen ? 'w-60' : 'w-20'
        } md:w-20 md:hover:w-60 group`}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
      >
        {/* Header */}
        <div className="h-20 flex items-center justify-center border-b border-gray-800">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-lg">R</span>
          </div>
          <span className={`ml-3 font-bold text-lg transition-opacity ${isExpanded || isMobileOpen ? 'opacity-100' : 'opacity-0'}`}>
            RentAnything
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onItemClick?.(item.id);
                setIsMobileOpen(false);
              }}
              className={`w-full flex items-center gap-4 px-4 py-3 transition-colors relative group/item ${
                activeItemId === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              <span className={`flex-1 text-left transition-opacity ${isExpanded || isMobileOpen ? 'opacity-100' : 'opacity-0'}`}>
                {item.label}
              </span>

              {/* Badge */}
              {item.badge && (
                <span className={`bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 transition-opacity ${
                  isExpanded || isMobileOpen ? 'opacity-100' : 'opacity-0'
                }`}>
                  {item.badge}
                </span>
              )}

              {/* Hover indicator */}
              <ChevronRight
                size={16}
                className={`absolute right-4 transition-opacity ${
                  isExpanded || isMobileOpen ? 'opacity-0' : 'opacity-0 group-hover/item:opacity-100'
                }`}
              />
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-800 p-4 space-y-2">
          <div className={`px-2 py-2 text-sm text-gray-400 transition-opacity ${isExpanded || isMobileOpen ? 'opacity-100' : 'opacity-0'}`}>
            {userName}
          </div>
          <button
            onClick={() => {
              onLogout?.();
              setIsMobileOpen(false);
            }}
            className="w-full flex items-center gap-4 px-4 py-3 text-gray-400 hover:text-white hover:bg-gray-800 transition-colors rounded-lg"
          >
            <LogOut size={20} />
            <span className={`transition-opacity ${isExpanded || isMobileOpen ? 'opacity-100' : 'opacity-0'}`}>
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Content Spacer */}
      <div className="hidden md:block w-20 group-hover:w-60 transition-all duration-300" />
    </>
  );
};
