import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(() => {
        const saved = localStorage.getItem('printify_demo_cart');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('printify_demo_cart', JSON.stringify(cart));
    }, [cart]);

    const addToCart = (product, variant) => {
        setCart(prev => {
            const existing = prev.find(item => item.product._id === product._id && item.variant.id === variant.id);
            if (existing) {
                return prev.map(item =>
                    item.product._id === product._id && item.variant.id === variant.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { product, variant, quantity: 1 }];
        });
    };

    const removeFromCart = (productId, variantId) => {
        setCart(prev => prev.filter(item => !(item.product._id === productId && item.variant.id === variantId)));
    };

    const clearCart = () => setCart([]);

    const total = cart.reduce((sum, item) => sum + (item.variant.price * item.quantity), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, total, totalItems }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
