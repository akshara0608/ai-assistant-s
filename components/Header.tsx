
import React from 'react';
import { ShoppingCartIcon } from './Icons';

interface HeaderProps {
    cartItemCount: number;
}

export const Header: React.FC<HeaderProps> = ({ cartItemCount }) => {
    return (
        <header className="bg-white shadow-md sticky top-0 z-20">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                    <span className="text-indigo-600">AI</span> Shop
                </h1>
                <div className="relative">
                    <ShoppingCartIcon className="w-8 h-8 text-gray-600" />
                    {cartItemCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {cartItemCount}
                        </span>
                    )}
                </div>
            </div>
        </header>
    );
};
