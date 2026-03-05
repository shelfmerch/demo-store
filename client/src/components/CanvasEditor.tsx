import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { Stage, Layer, Image as KonvaImage, Rect, Transformer, Group, Line, Circle, Text as KonvaText } from 'react-konva';

/* ────────────────────────────────────────────────────────────────────
 *  CanvasEditor – with bounding box, resize handles, x/y label rulers
 *  Matches the ShelfMerch admin editor visual style:
 *    - Dashed pink placeholder boundary
 *    - Selected image: dashed pink border + green square handles
 *    - Draggable + resizable via Konva Transformer
 *    - Dimension label shown above selected image
 * ──────────────────────────────────────────────────────────────────── */

export interface UserImage {
    id: string;
    previewUrl: string;
    file: File;
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
}

interface PlaceholderData {
    id: string;
    x_in: number;
    y_in: number;
    width_in: number;
    height_in: number;
}

interface CanvasEditorProps {
    mockupImageUrl: string;
    placeholders: PlaceholderData[];
    physicalWidth: number;
    physicalHeight: number;
    userImages: UserImage[];
    onUpdateImage: (id: string, updates: Partial<UserImage>) => void;
    exportTrigger?: number;
    onExportReady?: (dataUrl: string) => void;
}

/* ── DraggableImage with Transformer ──────────────────────────────── */
const DraggableImage = ({
    image,
    isSelected,
    PX_PER_INCH,
    onSelect,
    onChange,
}: {
    image: UserImage;
    isSelected: boolean;
    PX_PER_INCH: number;
    onSelect: () => void;
    onChange: (updates: Partial<UserImage>) => void;
}) => {
    const shapeRef = useRef<any>(null);
    const trRef = useRef<any>(null);
    const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);

    useEffect(() => {
        const img = new window.Image();
        img.src = image.previewUrl;
        img.onload = () => setImgObj(img);
    }, [image.previewUrl]);

    useEffect(() => {
        if (isSelected && trRef.current && shapeRef.current) {
            trRef.current.nodes([shapeRef.current]);
            trRef.current.getLayer()?.batchDraw();
        }
    }, [isSelected, imgObj]);

    if (!imgObj) return null;

    const wIn = image.width / PX_PER_INCH;
    const hIn = image.height / PX_PER_INCH;
    const label = `${wIn.toFixed(2)} × ${hIn.toFixed(2)} in`;

    return (
        <React.Fragment>
            {/* Dimension label above the selected image */}
            {isSelected && (
                <KonvaText
                    x={image.x}
                    y={image.y - 22}
                    text={label}
                    fontSize={12}
                    fill="#ec4899"
                    fontStyle="bold"
                    listening={false}
                />
            )}

            <KonvaImage
                ref={shapeRef}
                image={imgObj}
                x={image.x} y={image.y}
                width={image.width} height={image.height}
                rotation={image.rotation}
                draggable
                onClick={onSelect}
                onTap={onSelect}
                onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
                onTransformEnd={() => {
                    const node = shapeRef.current;
                    const scaleX = node.scaleX();
                    const scaleY = node.scaleY();
                    node.scaleX(1);
                    node.scaleY(1);
                    onChange({
                        x: node.x(), y: node.y(),
                        width: Math.max(10, node.width() * scaleX),
                        height: Math.max(10, node.height() * scaleY),
                        rotation: node.rotation(),
                    });
                }}
            />

            {isSelected && (
                <Transformer
                    ref={trRef}
                    rotateEnabled
                    keepRatio={false}
                    enabledAnchors={[
                        'top-left', 'top-center', 'top-right',
                        'middle-left', 'middle-right',
                        'bottom-left', 'bottom-center', 'bottom-right'
                    ]}
                    anchorSize={10}
                    anchorCornerRadius={2}
                    anchorFill="#22c55e"          // green fill
                    anchorStroke="#15803d"        // darker green border
                    anchorStrokeWidth={1.5}
                    borderStroke="#ec4899"        // pink border
                    borderStrokeWidth={2}
                    borderDash={[6, 3]}
                    rotateAnchorOffset={24}
                    padding={2}
                    boundBoxFunc={(old, newBox) => {
                        if (newBox.width < 10 || newBox.height < 10) return old;
                        return newBox;
                    }}
                />
            )}
        </React.Fragment>
    );
};

/* ── Main CanvasEditor ─────────────────────────────────────────────── */
export const CanvasEditor: React.FC<CanvasEditorProps> = ({
    mockupImageUrl,
    placeholders: rawPlaceholders,
    physicalWidth,
    physicalHeight,
    userImages,
    onUpdateImage,
    exportTrigger,
    onExportReady,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<any>(null);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // Fixed canvas with 40px padding (DesignEditor pattern)
    const CANVAS_W = 800;
    const CANVAS_H = 600;
    const PAD = 40;
    const EFF_W = CANVAS_W - PAD * 2; // 720
    const EFF_H = CANVAS_H - PAD * 2; // 520

    const PX_PER_INCH = useMemo(
        () => Math.min(EFF_W / physicalWidth, EFF_H / physicalHeight),
        [EFF_W, EFF_H, physicalWidth, physicalHeight]
    );
    const toPx = useCallback((inch: number) => inch * PX_PER_INCH, [PX_PER_INCH]);

    // Placeholder pixel coords
    const placeholders = useMemo(() =>
        rawPlaceholders.map((ph, i) => ({
            id: ph.id || `ph-${i}`,
            x: PAD + toPx(ph.x_in),
            y: PAD + toPx(ph.y_in),
            width: toPx(ph.width_in),
            height: toPx(ph.height_in),
        })), [rawPlaceholders, toPx]);

    // Mockup image
    const [mockupImg, setMockupImg] = useState<HTMLImageElement | null>(null);
    const [imgRect, setImgRect] = useState({ x: 0, y: 0, w: 0, h: 0 });

    useEffect(() => {
        setMockupImg(null);
        if (!mockupImageUrl) return;
        const img = new window.Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            const ar = img.width / img.height;
            let w = EFF_W, h = w / ar;
            if (h > EFF_H) { h = EFF_H; w = h * ar; }
            setImgRect({ x: PAD + (EFF_W - w) / 2, y: PAD + (EFF_H - h) / 2, w, h });
            setMockupImg(img);
        };
        img.src = `${mockupImageUrl}${mockupImageUrl.includes('?') ? '&' : '?'}_cb=${Date.now()}`;
    }, [mockupImageUrl, EFF_W, EFF_H]);

    // CSS scale
    const [cssScale, setCssScale] = useState(1);
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const ro = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setCssScale(Math.min(width / CANVAS_W, height / CANVAS_H, 1));
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    // Export
    useEffect(() => {
        if (exportTrigger && exportTrigger > 0 && onExportReady) {
            setSelectedId(null);
            setTimeout(() => {
                if (stageRef.current) {
                    onExportReady(stageRef.current.toDataURL({ pixelRatio: 2 }));
                }
            }, 100);
        }
    }, [exportTrigger, onExportReady]);

    const checkDeselect = (e: any) => {
        const clickedEmpty = e.target === e.target.getStage() || e.target.hasName('bg');
        if (clickedEmpty) setSelectedId(null);
    };

    const primaryPh = placeholders[0];

    return (
        <div ref={containerRef} className="w-full h-full flex items-center justify-center">
            <div
                style={{ width: CANVAS_W, height: CANVAS_H, transform: `scale(${cssScale})`, transformOrigin: 'center', flexShrink: 0 }}
                className="bg-white shadow-xl rounded-xl overflow-hidden"
            >
                <Stage width={CANVAS_W} height={CANVAS_H} ref={stageRef} onMouseDown={checkDeselect} onTouchStart={checkDeselect}>
                    {/* Background + Mockup */}
                    <Layer listening={false}>
                        <Rect name="bg" x={0} y={0} width={CANVAS_W} height={CANVAS_H} fill="#f3f4f6" />
                        {mockupImg && (
                            <KonvaImage image={mockupImg} x={imgRect.x} y={imgRect.y} width={imgRect.w} height={imgRect.h} />
                        )}
                    </Layer>

                    {/* Placeholder outlines + ruler ticks */}
                    <Layer listening={false}>
                        {placeholders.map(ph => (
                            <React.Fragment key={ph.id}>
                                {/* Dashed placeholder boundary */}
                                <Rect
                                    x={ph.x} y={ph.y}
                                    width={ph.width} height={ph.height}
                                    stroke="#ec4899" strokeWidth={2} dash={[8, 4]}
                                    fill={userImages.length === 0 ? 'rgba(236,72,153,0.04)' : 'transparent'}
                                />
                                {/* X-axis ruler ticks at top */}
                                {Array.from({ length: Math.floor(ph.width / PX_PER_INCH) + 1 }).map((_, i) => {
                                    const tx = ph.x + i * PX_PER_INCH;
                                    if (tx > ph.x + ph.width) return null;
                                    return (
                                        <React.Fragment key={`x-${i}`}>
                                            <Line points={[tx, ph.y - 6, tx, ph.y]} stroke="#ec4899" strokeWidth={1} opacity={0.5} />
                                            <KonvaText x={tx + 2} y={ph.y - 16} text={`${i}in`} fontSize={8} fill="#ec4899" opacity={0.7} />
                                        </React.Fragment>
                                    );
                                })}
                                {/* Y-axis ruler ticks at left */}
                                {Array.from({ length: Math.floor(ph.height / PX_PER_INCH) + 1 }).map((_, i) => {
                                    const ty = ph.y + i * PX_PER_INCH;
                                    if (ty > ph.y + ph.height) return null;
                                    return (
                                        <React.Fragment key={`y-${i}`}>
                                            <Line points={[ph.x - 6, ty, ph.x, ty]} stroke="#ec4899" strokeWidth={1} opacity={0.5} />
                                            <KonvaText x={ph.x - 24} y={ty + 2} text={`${i}in`} fontSize={8} fill="#ec4899" opacity={0.7} />
                                        </React.Fragment>
                                    );
                                })}
                            </React.Fragment>
                        ))}
                    </Layer>

                    {/* User images clipped to primary placeholder */}
                    <Layer>
                        {primaryPh && (
                            <Group
                                clipX={primaryPh.x} clipY={primaryPh.y}
                                clipWidth={primaryPh.width} clipHeight={primaryPh.height}
                            >
                                {userImages.map(img => (
                                    <DraggableImage
                                        key={img.id}
                                        image={img}
                                        isSelected={img.id === selectedId}
                                        PX_PER_INCH={PX_PER_INCH}
                                        onSelect={() => setSelectedId(img.id)}
                                        onChange={(updates) => onUpdateImage(img.id, updates)}
                                    />
                                ))}
                            </Group>
                        )}
                    </Layer>
                </Stage>
            </div>
        </div>
    );
};
