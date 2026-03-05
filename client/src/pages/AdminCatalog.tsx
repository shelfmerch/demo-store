import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import shelfmerchApi from '../services/api';
import { Loader2, ArrowRight } from 'lucide-react';

const AdminCatalog = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [blueprints, setBlueprints] = useState<any[]>([]);

    useEffect(() => {
        const fetchCatalog = async () => {
            try {
                const res = await shelfmerchApi.get('/catalog/blueprints');
                setBlueprints(res.data.data.slice(0, 50));
            } catch (err) {
                console.error("Failed to load blueprints", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCatalog();
    }, []);

    if (loading) return <div className="flex justify-center mt-20"><Loader2 className="w-8 h-8 animate-spin text-store-accent" /></div>;

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-2 text-gray-800">Printify Catalog</h1>
            <p className="text-gray-500 mb-8">Select a blueprint to open in the design editor.</p>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {blueprints.map(bp => (
                    <div
                        key={bp.id || bp.blueprintId}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group flex flex-col"
                        onClick={() => navigate(`/admin/builder/${bp.id || bp.blueprintId}`)}
                    >
                        <div className="aspect-square bg-gray-50 p-4 flex items-center justify-center">
                            {bp.images && bp.images.length > 0 ? (
                                <img src={bp.images[0].url} alt={bp.title} className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform" />
                            ) : (
                                <div className="text-gray-400">No Image</div>
                            )}
                        </div>
                        <div className="p-4 border-t border-gray-50 flex-1 flex flex-col">
                            <h3 className="font-semibold text-gray-800 line-clamp-2 mb-1">{bp.name}</h3>
                            {/* <p className="text-xs text-gray-500 mb-4">{bp.description}</p> */}

                            <div className="mt-auto flex items-center text-sm font-medium text-store-accent group-hover:text-blue-600">
                                Design <ArrowRight className="w-4 h-4 ml-1" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminCatalog;
