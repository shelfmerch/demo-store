import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2 } from 'lucide-react';

const Cart = () => {
    const { cart, removeFromCart, total, totalItems } = useCart();
    const navigate = useNavigate();

    if (cart.length === 0) {
        return (
            <div className="max-w-2xl mx-auto text-center py-16">
                <h2 className="text-2xl font-bold mb-4">Your Cart is Empty</h2>
                <p className="text-store-secondary mb-8">Looks like you haven't added anything to your cart yet.</p>
                <Link to="/" className="px-6 py-3 bg-store-primary text-white font-medium rounded-lg hover:bg-store-secondary transition">
                    Continue Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold mb-8 text-store-primary">Shopping Cart ({totalItems} items)</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                    {cart.map((item, index) => {
                        const product = item.product;
                        const variant = item.variant;
                        return (
                            <div key={`${product._id}-${variant.id}-${index}`} className="flex items-center bg-store-card p-4 rounded-xl shadow-sm border border-gray-100 gap-4">
                                <img src={product.images[0]} alt={product.title} className="w-24 h-24 object-contain bg-gray-50 rounded" />
                                <div className="flex-grow">
                                    <h3 className="font-semibold text-lg">{product.title}</h3>
                                    <p className="text-sm text-store-secondary">Variant ID: {variant.id}</p>
                                    <p className="text-store-accent font-medium mt-1">${(variant.price / 100).toFixed(2)}</p>
                                </div>
                                <div className="flex items-center justify-between min-w-[100px]">
                                    <span className="bg-gray-100 px-3 py-1 rounded text-sm">Qty: {item.quantity}</span>
                                    <button
                                        onClick={() => removeFromCart(product._id, variant.id)}
                                        className="text-red-400 hover:text-red-600 ml-4 p-2 transition"
                                        title="Remove item"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="bg-store-card p-6 rounded-xl shadow-sm border border-gray-100 h-fit sticky top-24">
                    <h2 className="text-xl font-bold mb-4 border-b pb-4">Order Summary</h2>
                    <div className="flex justify-between mb-2">
                        <span className="text-store-secondary">Subtotal</span>
                        <span>${(total / 100).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between mb-4 border-b pb-4">
                        <span className="text-store-secondary">Shipping</span>
                        <span>Calculated next</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg mb-6">
                        <span>Total</span>
                        <span>${(total / 100).toFixed(2)}</span>
                    </div>
                    <button
                        onClick={() => navigate('/checkout')}
                        className="w-full py-3 bg-store-accent text-white font-bold rounded hover:bg-blue-600 transition"
                    >
                        Proceed to Checkout
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Cart;
