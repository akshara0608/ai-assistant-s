import React from 'react';
import { useShoppingAssistant } from './hooks/useShoppingAssistant';
import { CartSidebar } from './components/CartSidebar';
import { ChatWidget } from './components/ChatWidget';
import { Header } from './components/Header';
import { ProductGrid } from './components/ProductGrid';
import { products } from './data/products';

export default function App(): React.ReactElement {
  const {
    cart,
    messages,
    isLoading,
    handleSendMessage,
    handleAddToCart,
    handleRemoveFromCart,
    handleUpdateQuantity,
    handleFeedback,
  } = useShoppingAssistant();

  return (
    <div className="min-h-screen font-sans text-gray-800">
      <Header cartItemCount={cart.reduce((sum, item) => sum + item.quantity, 0)} />
      
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-6 xl:col-span-7">
            <h1 className="text-3xl font-bold mb-2 text-gray-900">Our Products</h1>
            <p className="text-gray-600 mb-6">Explore our curated selection of high-quality apparel.</p>
            <ProductGrid products={products} onAddToCart={handleAddToCart} />
          </div>

          <div className="lg:col-span-6 xl:col-span-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-8">
            <div className="md:col-span-2 lg:col-span-1">
               <ChatWidget
                messages={messages}
                isLoading={isLoading}
                onSendMessage={handleSendMessage}
                onAddToCart={handleAddToCart}
                onFeedback={handleFeedback}
              />
            </div>
            <div className="md:col-span-2 lg:col-span-1">
              <CartSidebar
                cart={cart}
                onRemoveFromCart={handleRemoveFromCart}
                onUpdateQuantity={handleUpdateQuantity}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}