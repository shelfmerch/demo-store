import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { Loader2 } from 'lucide-react';
import Toast from '../components/Toast';

const Checkout = () => {
    const { cart, total, clearCart } = useCart();
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const [form, setForm] = useState({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phone: '1234567890',
        address1: '123 Printify St',
        address2: '',
        city: 'New York',
        region: 'NY',
        zip: '10001',
        country: 'US'
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3000);
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (cart.length === 0) return showToast('Cart is empty');

        setSubmitting(true);

        // Simulate successful Stripe payment
        await new Promise(resolve => setTimeout(resolve, 800));

        try {
            const payload = {
                external_id: `DEMO-ORDER-${Date.now()}`,
                line_items: cart.map(item => ({
                    product_id: item.product.printifyProductId,
                    variant_id: item.variant.id,
                    quantity: item.quantity
                })),
                shipping_method: 1, // Standard
                send_shipping_notification: false,
                address_to: {
                    first_name: form.firstName,
                    last_name: form.lastName,
                    email: form.email,
                    phone: form.phone,
                    country: form.country,
                    region: form.region,
                    address1: form.address1,
                    address2: form.address2,
                    city: form.city,
                    zip: form.zip
                }
            };

            await api.post('/orders', payload);

            clearCart();
            setSubmitting(false);
            navigate('/orders', { state: { success: true } });

        } catch (err) {
            console.error(err);
            setSubmitting(false);
            showToast('Failed to place order. Check console.');
        }
    };

    if (!cart.length) {
        navigate('/cart');
        return null;
    }

    return (
        <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold mb-8 text-store-primary">Checkout</h1>

            <div className="bg-store-card p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="mb-8 border-b pb-6">
                    <h2 className="text-xl font-semibold mb-4 text-store-secondary">1. Order Preview</h2>
                    <p className="text-store-primary mb-2">You are purchasing {cart.length} item(s) for a total of ${(total / 100).toFixed(2)}</p>
                    <p className="text-sm text-yellow-600 bg-yellow-50 p-2 rounded">Note: This is a simulated checkout. Your order will be pushed to Printify's API immediately.</p>
                </div>

                <h2 className="text-xl font-semibold mb-4 text-store-secondary">2. Shipping Details</h2>
                <form onSubmit={handleCheckout} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="block text-sm mb-1 text-store-secondary">First Name</label><input required name="firstName" value={form.firstName} onChange={handleChange} className="w-full p-2 border rounded" /></div>
                        <div><label className="block text-sm mb-1 text-store-secondary">Last Name</label><input required name="lastName" value={form.lastName} onChange={handleChange} className="w-full p-2 border rounded" /></div>
                        <div><label className="block text-sm mb-1 text-store-secondary">Email</label><input required type="email" name="email" value={form.email} onChange={handleChange} className="w-full p-2 border rounded" /></div>
                        <div><label className="block text-sm mb-1 text-store-secondary">Phone</label><input required name="phone" value={form.phone} onChange={handleChange} className="w-full p-2 border rounded" /></div>
                        <div className="md:col-span-2"><label className="block text-sm mb-1 text-store-secondary">Address 1</label><input required name="address1" value={form.address1} onChange={handleChange} className="w-full p-2 border rounded" /></div>
                        <div className="md:col-span-2"><label className="block text-sm mb-1 text-store-secondary">Address 2 (Optional)</label><input name="address2" value={form.address2} onChange={handleChange} className="w-full p-2 border rounded" /></div>
                        <div><label className="block text-sm mb-1 text-store-secondary">City</label><input required name="city" value={form.city} onChange={handleChange} className="w-full p-2 border rounded" /></div>
                        <div><label className="block text-sm mb-1 text-store-secondary">State/Region</label><input required name="region" value={form.region} onChange={handleChange} className="w-full p-2 border rounded" /></div>
                        <div><label className="block text-sm mb-1 text-store-secondary">Zip / Postal</label><input required name="zip" value={form.zip} onChange={handleChange} className="w-full p-2 border rounded" /></div>
                        <div><label className="block text-sm mb-1 text-store-secondary">Country Code (e.g. US, UK)</label><input required name="country" value={form.country} onChange={handleChange} className="w-full p-2 border rounded" /></div>
                    </div>

                    <div className="flex justify-end pt-6 mt-6 border-t">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-8 py-3 bg-store-accent text-white font-bold rounded-lg hover:bg-blue-600 disabled:bg-blue-300 flex items-center transition"
                        >
                            {submitting ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : null}
                            {submitting ? 'Processing Payment & Order...' : `Pay $${(total / 100).toFixed(2)}`}
                        </button>
                    </div>
                </form>
            </div>

            <Toast message={toastMessage} type="error" onClose={() => setToastMessage('')} />
        </div>
    );
};

export default Checkout;
