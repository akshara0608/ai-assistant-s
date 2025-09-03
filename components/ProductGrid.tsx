import React, { useState } from 'react';
import type { Product } from '../types';

interface ProductGridProps {
    products: Product[];
    onAddToCart: (product: Product, size: string) => void;
}

interface ProductCardProps {
    product: Product;
    onAddToCart: (product: Product, size: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
    const [selectedSize, setSelectedSize] = useState(product.sizes[0]);

    const handleAddToCartClick = () => {
        onAddToCart(product, selectedSize);
    };
    
    return (
        <div className="bg-white border rounded-lg shadow-sm overflow-hidden transition-shadow duration-300 hover:shadow-lg">
            <img src={product.imageUrl} alt={product.name} className="w-full h-48 object-cover" />
            <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-800 truncate">{product.name}</h3>
                <p className="text-gray-500 text-sm mb-2">{product.category}</p>
                <p className="text-indigo-600 font-bold text-xl mb-3">₹{product.price.toLocaleString('en-IN')}</p>
                 <div className="mb-3">
                    <label htmlFor={`size-${product.id}`} className="text-sm font-medium text-gray-700 mr-2">Size:</label>
                    <select
                        id={`size-${product.id}`}
                        value={selectedSize}
                        onChange={(e) => setSelectedSize(e.target.value)}
                        className="p-1 border-gray-300 rounded-md text-sm"
                    >
                        {product.sizes.map(size => (
                            <option key={size} value={size}>{size}</option>
                        ))}
                    </select>
                </div>
                <button
                    onClick={handleAddToCartClick}
                    className="w-full bg-indigo-600 text-white font-semibold py-2 rounded-md hover:bg-indigo-700 transition-colors duration-300"
                >
                    Add to Cart
                </button>
            </div>
        </div>
    );
};


export const ProductGrid: React.FC<ProductGridProps> = ({ products, onAddToCart }) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {products.map(product => (
                <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
            ))}
        </div>
    );
};