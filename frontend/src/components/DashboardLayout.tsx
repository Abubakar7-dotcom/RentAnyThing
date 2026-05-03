import React, { useState } from 'react';
import { ShoppingCart, X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Button } from './Button';

/**
 * Cart item structure
 */
interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

/**
 * DashboardLayout component props
 */
interface DashboardLayoutProps {
  children: React.ReactNode;
  sidebarItems?: Array<{
    id: string;
    label: string;
    icon: React.ReactNode;
    href: string;
    badge?: number;
  }>;
  activeItemId?: string;
  onSidebarItemClick?: (itemId: string) => void;
  onLogout?: () => void;
  userName?: string;
}

/**
 * DashboardLayout component
 * Combines Sidebar with page content area
 * Includes floating action button (cart) and cart drawer
 */
export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  sidebarItems,
  activeItemId,
  onSidebarItemClick,
  onLogout,
  userName,
}) => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const removeFromCart = (itemId: string) => {
    setCartItems(cartItems.filter((item) => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCartItems(
        cartItems.map((item) => (item.id === itemId ? { ...item, quantity } : item))
      );
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        items={sidebarItems || []}
        activeItemId={activeItemId}
        onItemClick={onSidebarItemClick}
        onLogout={onLogout}
        userName={userName}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-auto md:ml-20">
        <div className="p-4 md:p-8">{children}</div>
      </main>

      {/* Floating Cart Button */}
      <button
        onClick={() => setIsCartOpen(!isCartOpen)}
        className="fixed bottom-6 right-6 z-30 md:z-20 p-4 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all duration-200 hover:scale-110"
        aria-label="Open cart"
      >
        <div className="relative">
          <ShoppingCart size={24} />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </div>
      </button>

      {/* Cart Drawer */}
      {isCartOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsCartOpen(false)}
          />

          {/* Drawer */}
          <div className="fixed right-0 top-0 h-screen w-full md:w-96 bg-white shadow-lg z-50 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Shopping Cart</h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Close cart"
              >
                <X size={24} />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <ShoppingCart size={48} className="mb-4 opacity-50" />
                  <p>Your cart is empty</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-600">${item.price.toFixed(2)}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-2 py-1 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                        >
                          −
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-1 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                        aria-label="Remove from cart"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="border-t border-gray-200 p-6 space-y-4">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total:</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
                <Button variant="primary" className="w-full">
                  Proceed to Checkout
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
