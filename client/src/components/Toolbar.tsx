import React, { useRef, useState } from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { Image as ImageIcon, Type, Trash2, Layers, Download } from 'lucide-react';

export const Toolbar = ({ onExportClick }: { onExportClick: () => void }) => {
    const { addElement, deleteElement, updateElement, selectedElementId, placements, activePlacement, setActivePlacement } = useEditorStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const url = URL.createObjectURL(file);

        // Default size based on printArea
        const activeData = placements[activePlacement];
        const pw = activeData?.printAreaWidth || 4500;
        const ph = activeData?.printAreaHeight || 5400;

        const size = Math.min(pw, ph) * 0.4; // 40% of canvas roughly

        addElement({
            type: 'image',
            src: url,
            x: (pw - size) / 2,
            y: (ph - size) / 2,
            width: size,
            height: size,
            scaleX: 1,
            scaleY: 1,
            rotation: 0
        });

        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleAddText = () => {
        const activeData = placements[activePlacement];
        const pw = activeData?.printAreaWidth || 4500;
        const ph = activeData?.printAreaHeight || 5400;

        addElement({
            type: 'text',
            text: 'Double click to edit',
            fill: '#000000',
            fontFamily: 'Arial',
            fontSize: pw * 0.05,
            x: pw * 0.2,
            y: ph * 0.2,
            width: pw * 0.6,
            height: pw * 0.1,
            scaleX: 1,
            scaleY: 1,
            rotation: 0
        });
    };

    return (
        <div className="bg-white border-l border-gray-100 p-6 flex flex-col h-full overflow-y-auto w-80 shrink-0 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-6 flex items-center">
                <Layers className="w-5 h-5 mr-2 text-store-accent" />
                Design Tools
            </h3>

            {/* Placements Toggle (Front / Back) */}
            <div className="mb-8">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Placement</label>
                <div className="flex bg-gray-100 p-1 rounded-lg">
                    {Object.keys(placements).map((pos) => (
                        <button
                            key={pos}
                            onClick={() => setActivePlacement(pos as any)}
                            className={`flex-1 capitalize py-1.5 text-sm font-medium rounded-md transition-colors ${activePlacement === pos ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            {pos}
                        </button>
                    ))}
                    {Object.keys(placements).length === 0 && <span className="text-xs text-gray-400 p-2">Wait for blueprint...</span>}
                </div>
            </div>

            {/* Add Elements */}
            <div className="space-y-3 mb-8">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Add Items</label>

                <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/png, image/jpeg" className="hidden" />
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center space-x-2 py-3 bg-gray-50 border border-gray-200 rounded-lg hover:border-store-accent hover:bg-blue-50 transition-colors group"
                >
                    <ImageIcon className="w-4 h-4 text-gray-400 group-hover:text-store-accent" />
                    <span className="text-sm font-medium text-gray-700 group-hover:text-store-accent">Upload Image</span>
                </button>

                <button
                    onClick={handleAddText}
                    className="w-full flex items-center justify-center space-x-2 py-3 bg-gray-50 border border-gray-200 rounded-lg hover:border-store-accent hover:bg-blue-50 transition-colors group"
                >
                    <Type className="w-4 h-4 text-gray-400 group-hover:text-store-accent" />
                    <span className="text-sm font-medium text-gray-700 group-hover:text-store-accent">Add Text</span>
                </button>
            </div>

            {/* Selected Element Actions */}
            {selectedElementId && (() => {
                const activeData = placements[activePlacement];
                const pw = activeData?.printAreaWidth || 4500;
                const selectedEl = activeData?.elements?.find((el: any) => el.id === selectedElementId);
                const currentSizePct = selectedEl ? Math.round((selectedEl.width / pw) * 100) : 40;

                const handleSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                    if (!selectedEl) return;
                    const pct = Number(e.target.value);
                    const newWidth = pw * (pct / 100);
                    const aspectRatio = selectedEl.height / selectedEl.width;
                    const newHeight = newWidth * aspectRatio;
                    // Center the element after resize
                    const ph = activeData?.printAreaHeight || 5400;
                    updateElement(selectedElementId, {
                        width: newWidth,
                        height: newHeight,
                        x: Math.max(0, Math.min((pw - newWidth) / 2, pw - newWidth)),
                        y: Math.max(0, Math.min((ph - newHeight) / 2, ph - newHeight)),
                    });
                };

                return (
                    <div className="mb-8 p-4 bg-pink-50 rounded-lg border border-pink-200 space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-semibold text-gray-800">Element Selected</span>
                            <button
                                onClick={() => deleteElement(selectedElementId)}
                                className="p-1.5 text-red-500 hover:bg-red-100 rounded transition-colors"
                                title="Delete element"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Size Slider */}
                        {selectedEl?.type === 'image' && (
                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                                    Size — {currentSizePct}%
                                </label>
                                <input
                                    type="range"
                                    min={5}
                                    max={100}
                                    value={currentSizePct}
                                    onChange={handleSizeChange}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-pink-500"
                                />
                                <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                                    <span>Small</span>
                                    <span>Large</span>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })()}

            <div className="mt-auto pt-6 border-t border-gray-100">
                <button
                    onClick={onExportClick}
                    disabled={Object.keys(placements).length === 0}
                    className="w-full py-4 bg-store-accent text-white font-semibold rounded-lg shadow-store hover:bg-blue-600 disabled:bg-gray-300 transition-all flex justify-center items-center"
                >
                    <Download className="w-4 h-4 mr-2" />
                    Export & View Final
                </button>
            </div>
        </div>
    );
};
