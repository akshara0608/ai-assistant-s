
import React from 'react';
import { CartItem } from '../types';
import { TrashIcon } from './Icons';

interface CartSidebarProps {
  cart: CartItem[];
  onRemoveFromCart: (productId: string, size: string) => void;
  onUpdateQuantity: (productId: string, size: string, quantity: number) => void;
}

export const CartSidebar: React.FC<CartSidebarProps> = ({ cart, onRemoveFromCart, onUpdateQuantity }) => {
  const totalPrice = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  return (
    <aside className="bg-white p-6 rounded-lg shadow-md border sticky top-24">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Your Cart</h2>
      {cart.length === 0 ? (
        <p className="text-gray-500">Your cart is empty. Start shopping!</p>
      ) : (
        <>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {cart.map(item => (
              <div key={`${item.product.id}-${item.size}`} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <img src={item.product.imageUrl} alt={item.product.name} className="w-16 h-16 rounded-md object-cover" />
                  <div>
                    <p className="font-semibold text-gray-800">{item.product.name}</p>
                    <p className="text-sm text-gray-500">Size: {item.size}</p>
                    <p className="text-sm text-indigo-600 font-medium">₹{item.product.price.toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                    <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => onUpdateQuantity(item.product.id, item.size, parseInt(e.target.value, 10))}
                        className="w-12 text-center border rounded-md"
                    />
                    <button onClick={() => onRemoveFromCart(item.product.id, item.size)} className="text-gray-400 hover:text-red-500">
                        <TrashIcon className="w-5 h-5" />
                    </button>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t mt-6 pt-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600 font-medium">Subtotal</span>
              <span className="font-bold text-xl text-gray-900">₹{totalPrice.toLocaleString('en-IN')}</span>
            </div>
            <button className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition-colors duration-300">
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </aside>
  );
};
