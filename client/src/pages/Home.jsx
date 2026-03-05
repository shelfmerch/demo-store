import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Loader2 } from 'lucide-react';
import Toast from '../components/Toast';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { addToCart } = useCart();
    const [toastMessage, setToastMessage] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await api.get('/products');
                setProducts(res.data);
            } catch (err) {
                console.error(err);
                setError('Failed to load products');
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const handleAddToCart = (product) => {
        // Assuming first variant is selected for simple demo on Home page
        if (product.variants && product.variants.length > 0) {
            const defaultVariant = product.variants.find(v => v.is_enabled) || product.variants[0];
            addToCart(product, defaultVariant);
            setToastMessage('Added to cart!');
            setTimeout(() => setToastMessage(''), 3000);
        }
    };

    if (loading) return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-store-accent" /></div>;
    if (error) return <div className="text-center text-red-500 mt-10">{error}</div>;

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8 text-store-primary">Latest Products</h1>

            {products.length === 0 ? (
                <div className="text-center text-store-secondary mt-12 bg-white p-8 rounded-lg shadow-sm border border-gray-100">
                    <p className="mb-4">No products found. Be the first to create one!</p>
                    <a href="/builder" className="inline-flex items-center px-4 py-2 bg-store-primary text-white rounded hover:bg-store-secondary transition duration-200">
                        Go to Product Builder
                    </a>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.data.map(product => {
                        const defaultVariant = product.variants?.find(v => v.is_enabled) || product.variants?.[0];
                        const price = defaultVariant ? (defaultVariant.price / 100).toFixed(2) : 'N/A';
                        const imgUrl = product.images?.[0] || 'https://via.placeholder.com/300x350?text=No+Image';

                        return (
                            <div key={product._id} className="bg-store-card rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
                                <div className="relative h-64 overflow-hidden bg-gray-50 flex items-center justify-center">
                                    <img src={imgUrl} alt={product.title} className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300" />
                                </div>
                                <div className="p-5 flex flex-col justify-between">
                                    <div>
                                        <h2 className="text-lg font-semibold text-store-primary mb-1 line-clamp-1">{product.title}</h2>
                                        <p className="text-sm text-store-secondary mb-4 line-clamp-2">{product.description || 'Custom print-on-demand product.'}</p>
                                    </div>
                                    <div className="flex items-center justify-between mt-auto">
                                        <span className="font-bold text-lg">${product.selling_price}</span>
                                        <button
                                            onClick={() => handleAddToCart(product)}
                                            className="bg-store-primary text-white p-2 rounded-full hover:bg-store-accent transition-colors"
                                            title="Add to Cart"
                                        >
                                            <ShoppingCart className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            <Toast message={toastMessage} onClose={() => setToastMessage('')} />
        </div>
    );
};

export default Home;
