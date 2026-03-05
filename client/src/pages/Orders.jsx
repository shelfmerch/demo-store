import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import { Loader2, Package } from 'lucide-react';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const location = useLocation();

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await api.get('/orders');
                setOrders(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();

        // Auto-poll every 10s to see webhook updates
        const interval = setInterval(fetchOrders, 10000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return <div className="flex justify-center mt-20"><Loader2 className="w-8 h-8 animate-spin text-store-accent" /></div>;

    return (
        <div className="max-w-4xl mx-auto">
            {location.state?.success && (
                <div className="bg-green-100 text-green-800 p-4 rounded mb-6 font-medium border border-green-200">
                    Success! Your order has been created and sent to Printify.
                </div>
            )}

            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-store-primary">Order History</h1>
                <button onClick={() => window.location.reload()} className="text-sm px-3 py-1 bg-gray-100 rounded hover:bg-gray-200 transition text-store-secondary">Refresh</button>
            </div>

            {orders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
                    <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-store-secondary">No orders yet.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map(order => (
                        <div key={order._id} className="bg-store-card p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between break-words gap-4">
                            <div>
                                <h3 className="font-semibold mb-1">Order #{order.printifyOrderId || order._id}</h3>
                                <p className="text-sm text-store-secondary mb-2 whitespace-pre-wrap">
                                    Ship To: {order.customerInfo?.firstName} {order.customerInfo?.lastName}{'\n'}
                                    {order.customerInfo?.address1}, {order.customerInfo?.city}, {order.customerInfo?.region} {order.customerInfo?.zip}
                                </p>
                                <div className="text-sm text-store-secondary">
                                    <strong>Items: </strong> {order.items.reduce((acc, item) => acc + item.quantity, 0)}
                                </div>
                            </div>
                            <div className="flex flex-col items-end justify-start min-w-[150px]">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${order.status === 'created' ? 'bg-blue-100 text-blue-800' :
                                    order.status === 'canceled' ? 'bg-red-100 text-red-800' :
                                        order.status === 'sent-to-production' ? 'bg-yellow-100 text-yellow-800' :
                                            order.status === 'fulfilled' ? 'bg-green-100 text-green-800' :
                                                'bg-gray-100 text-gray-800'
                                    }`}>
                                    {order.status || 'unknown'}
                                </span>
                                <span className="text-xs text-gray-400 mt-2">
                                    {new Date(order.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Orders;
