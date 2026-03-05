import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import shelfmerchApi from '../services/api';
import { Loader2, Upload, ShoppingCart, Image as ImageIcon } from 'lucide-react';
import { CanvasEditor, UserImage } from '../components/CanvasEditor';

/* ────────────────────────────────────────────────────────────────────
 *  Builder – with Sidebar for Upload & Order Creation
 * ──────────────────────────────────────────────────────────────────── */

interface PlaceholderData {
    id: string;
    x_in: number;
    y_in: number;
    width_in: number;
    height_in: number;
}
interface ViewData {
    key: string;
    mockup_image_url: string;
    placeholders: PlaceholderData[];
}
interface DesignData {
    dpi: number;
    views: ViewData[];
    physicalDimensions?: { width: number; height: number };
}

const Builder = () => {
    const navigate = useNavigate();
    const { blueprintId } = useParams();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [blueprintName, setBlueprintName] = useState('');
    const [design, setDesign] = useState<DesignData | null>(null);
    const [activeViewKey, setActiveViewKey] = useState('front');

    // ── Uploads & Canvas State ──────────────────────────────────────
    const [userImages, setUserImages] = useState<Record<string, UserImage[]>>({});
    const [exportTrigger, setExportTrigger] = useState(0);
    const [processingOrder, setProcessingOrder] = useState(false);

    useEffect(() => {
        if (!blueprintId) return;
        const fetchBlueprint = async () => {
            try {
                setLoading(true);
                const res = await shelfmerchApi.get(`/catalog/blueprints/${blueprintId}`);
                const bp = res.data?.data ?? res.data;
                setBlueprintName(bp.name || 'Untitled');
                setDesign(bp.design || null);
                const firstKey = bp.design?.views?.[0]?.key || 'front';
                setActiveViewKey(firstKey);
            } catch (err: any) {
                setError(err.message || 'Failed to load blueprint');
            } finally {
                setLoading(false);
            }
        };
        fetchBlueprint();
    }, [blueprintId]);

    // ── Handlers ────────────────────────────────────────────────────
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const previewUrl = URL.createObjectURL(file);

        // Add to active view's center
        const newImage: UserImage = {
            id: Date.now().toString(),
            previewUrl,
            file,
            x: 200,
            y: 200,
            width: 250,
            height: 250,
            rotation: 0
        };

        setUserImages(prev => ({
            ...prev,
            [activeViewKey]: [...(prev[activeViewKey] || []), newImage]
        }));
    };

    const handleUpdateImage = (id: string, updates: Partial<UserImage>) => {
        setUserImages(prev => ({
            ...prev,
            [activeViewKey]: (prev[activeViewKey] || []).map(img =>
                img.id === id ? { ...img, ...updates } : img
            )
        }));
    };

    // ── Order Creation ──────────────────────────────────────────────
    const handleCreateOrder = () => {
        const currentImages = userImages[activeViewKey] || [];
        if (currentImages.length === 0) {
            alert('Please upload an image first');
            return;
        }
        setProcessingOrder(true);
        setExportTrigger(Date.now()); // Trigger CanvasEditor to export base64
    };

    const handleExportReady = async (dataUrl: string) => {
        try {
            console.log('[Builder] Exported canvas data URL length:', dataUrl.length);

            // 1. Convert base64 to Blob
            const res = await fetch(dataUrl);
            const blob = await res.blob();

            // 2. Upload to backend (which uploads to printify `/uploads/local`)
            const formData = new FormData();
            formData.append('file', blob, `design_${activeViewKey}.png`);

            console.log('[Builder] Uploading artwork...');
            const uploadRes = await shelfmerchApi.post('/uploads/local', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const printifyUploadId = uploadRes.data.printifyUpload.id;

            // 3. Create dummy product & order (Using the product creation logic)
            // Note: Since this is a demo, we assume variant ID 1 exists or dynamically fetch. 
            // We just use a hardcoded list of variants from the typical Printify response if none are available.
            const payload = {
                title: `${blueprintName} - Custom Order`,
                description: 'Custom print-on-demand order',
                blueprint_id: parseInt(blueprintId || '0'),
                print_provider_id: 1, // Fallback dummy provider
                variants: [{ id: 1, price: 2500, is_enabled: true }], // Dummy variant
                print_areas: [{
                    variant_ids: [1],
                    placeholders: [{
                        position: activeViewKey,
                        images: [{ id: printifyUploadId, x: 0.5, y: 0.5, scale: 1, angle: 0 }]
                    }]
                }]
            };

            await shelfmerchApi.post('/products', payload);
            alert('Product/Order created successfully! Check your backend products.');
            navigate('/admin/catalog');

        } catch (err: any) {
            console.error('[Builder] Failed to process order:', err);
            alert('Error creating order: ' + (err.response?.data?.error || err.message));
        } finally {
            setProcessingOrder(false);
        }
    };

    // ── UI Layers ───────────────────────────────────────────────────
    if (loading) return <div className="flex justify-center mt-20"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    if (error || !design) return <div className="flex justify-center mt-20 text-red-500">{error}</div>;

    const views = design.views || [];
    const activeView = views.find(v => v.key === activeViewKey) || views[0];
    const activeUserImages = userImages[activeViewKey] || [];

    return (
        <div className="h-[calc(100vh-80px)] flex flex-col bg-gray-50 overflow-hidden">
            {/* ── Header ─────────────────────────────────────────── */}
            <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center shadow-sm z-10 shrink-0">
                <h1 className="font-bold text-gray-800 text-lg truncate flex-1">{blueprintName}</h1>
                <div className="flex gap-2">
                    {views.map(v => (
                        <button
                            key={v.key}
                            onClick={() => setActiveViewKey(v.key)}
                            className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${activeViewKey === v.key ? 'bg-blue-500 text-white shadow-sm' : 'bg-gray-100 text-gray-600'
                                }`}
                        >
                            {v.key}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Main Layout ────────────────────────────────────── */}
            <div className="flex flex-1 overflow-hidden">
                {/* Canvas Area */}
                <div className="flex-1 p-6 flex items-center justify-center bg-gray-100">
                    {activeView && (
                        <CanvasEditor
                            mockupImageUrl={activeView.mockup_image_url}
                            placeholders={activeView.placeholders}
                            physicalWidth={design.physicalDimensions?.width || 20}
                            physicalHeight={design.physicalDimensions?.height || 24}
                            userImages={activeUserImages}
                            onUpdateImage={handleUpdateImage}
                            exportTrigger={exportTrigger}
                            onExportReady={handleExportReady}
                        />
                    )}
                </div>

                {/* Sidebar */}
                <div className="w-80 bg-white border-l border-gray-200 p-6 flex flex-col shrink-0 overflow-y-auto">
                    <h2 className="font-semibold text-lg text-gray-800 mb-6 flex items-center gap-2">
                        <ImageIcon className="w-5 h-5" /> Design Tools
                    </h2>

                    {/* Image Upload */}
                    <div className="mb-6">
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload</span></p>
                                <p className="text-xs text-gray-500">PNG or JPG</p>
                            </div>
                            <input type="file" className="hidden" accept="image/png, image/jpeg" onChange={handleFileUpload} />
                        </label>
                    </div>

                    {/* Added Images List */}
                    <div className="flex-1 mt-4">
                        <h3 className="font-medium text-sm text-gray-600 mb-3 uppercase tracking-wider">Added Assets</h3>
                        {activeUserImages.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4 bg-gray-50 rounded border border-gray-100">No images added</p>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {activeUserImages.map((img) => (
                                    <div key={img.id} className="flex items-center gap-3 p-2 border border-gray-200 rounded bg-white shadow-sm">
                                        <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden shrink-0 border border-gray-200">
                                            <img src={img.previewUrl} className="w-full h-full object-contain" alt="Upload" />
                                        </div>
                                        <div className="text-sm font-medium text-gray-700 truncate">{img.file.name}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Order Action */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <button
                            onClick={handleCreateOrder}
                            disabled={processingOrder}
                            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg shadow-sm transition-colors"
                        >
                            {processingOrder ? (
                                <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                            ) : (
                                <><ShoppingCart className="w-5 h-5" /> Create Order</>
                            )}
                        </button>
                        <p className="text-xs text-center text-gray-500 mt-3">This will export the final design to Printify.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Builder;
