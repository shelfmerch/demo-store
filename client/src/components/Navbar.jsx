import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Package } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Navbar = () => {
    const { totalItems } = useCart();

    return (
        <nav className="bg-store-card shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center space-x-2">
                            <Package className="h-8 w-8 text-store-accent" />
                            <span className="font-bold text-xl text-store-primary tracking-tight">MerchDemo</span>
                        </Link>
                        <div className="hidden md:ml-10 md:flex md:space-x-8">
                            <Link to="/" className="text-store-secondary hover:text-store-accent px-3 py-2 rounded-md text-sm font-medium transition-colors">Shop</Link>
                            <Link to="/admin/catalog" className="text-store-secondary hover:text-store-accent px-3 py-2 rounded-md text-sm font-medium transition-colors">Admin Catalog</Link>
                            {/* <Link to="/builder" className="text-store-secondary hover:text-store-accent px-3 py-2 rounded-md text-sm font-medium transition-colors">Builder</Link> */}
                            {/* <Link to="/orders" className="text-store-secondary hover:text-store-accent px-3 py-2 rounded-md text-sm font-medium transition-colors">Orders</Link> */}
                        </div>
                    </div>
                    <div className="flex items-center">
                        <Link to="/cart" className="relative p-2 text-store-secondary hover:text-store-accent transition-colors">
                            <ShoppingCart className="h-6 w-6" />
                            {totalItems > 0 && (
                                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-store-accent rounded-full">
                                    {totalItems}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
