import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type PlacementPosition = 'front' | 'back' | 'sleeve' | 'left-sleeve' | 'right-sleeve';
export type ElementType = 'image' | 'text';

export interface BaseElement {
    id: string;
    type: ElementType;
    x: number;
    y: number;
    width: number;
    height: number;
    scaleX: number;
    scaleY: number;
    rotation: number;
}

export interface ImageElement extends BaseElement {
    type: 'image';
    src: string;
    printifyUploadId?: string; // set later after uploading to printify
}

export interface TextElement extends BaseElement {
    type: 'text';
    text: string;
    fill: string;
    fontFamily: string;
    fontSize: number;
}

export type CanvasElement = ImageElement | TextElement;

export interface PlacementData {
    position: PlacementPosition;
    elements: CanvasElement[];
    printAreaWidth: number;
    printAreaHeight: number;
}

interface EditorState {
    blueprintId: string | null;
    placements: Record<PlacementPosition, PlacementData>;
    activePlacement: PlacementPosition;
    selectedElementId: string | null;
    activeVariantId: number | null; // Track selected color/size variant for proper mocked base image
    blueprintDetails: any | null; // Detailed response from printify including variants and print areas

    // Actions
    setBlueprint: (blueprintId: string, blueprintDetails: any) => void;
    setActivePlacement: (position: PlacementPosition) => void;
    setActiveVariantId: (variantId: number) => void;
    addElement: (element: Omit<CanvasElement, 'id'>) => void;
    updateElement: (id: string, updates: Partial<CanvasElement>) => void;
    deleteElement: (id: string) => void;
    setSelectedElementId: (id: string | null) => void;
    clearStore: () => void;
}



export const useEditorStore = create<EditorState>((set, get) => ({
    blueprintId: null,
    placements: {} as Record<PlacementPosition, PlacementData>,
    activePlacement: 'front',
    selectedElementId: null,
    activeVariantId: null,
    blueprintDetails: null,

    setBlueprint: (blueprintId, blueprintDetails) => {
        // New ShelfMerch API structure: design.views[] with key + placeholders
        const views: any[] = blueprintDetails?.design?.views || [];
        const dpi: number = blueprintDetails?.design?.dpi || 300;
        const placeholder: any[] = blueprintDetails?.design?.views?.placeholders || [];

        let placementsInit: Record<string, PlacementData> = {};

        views.forEach((view: any) => {
            const key = view.key; // e.g. 'front', 'back', 'left', 'right'
            const ph = view.placeholders?.[0]; // use first placeholder for print area sizing

            // Convert inches to pixels at the blueprint's DPI
            const printAreaWidth = ph ? Math.round(ph.width_in * dpi) : 4500;
            const printAreaHeight = ph ? Math.round(ph.height_in * dpi) : 5400;

            placementsInit[key] = {
                position: key as PlacementPosition,
                elements: [],
                printAreaWidth,
                printAreaHeight,
            };
        });

        // Fallback: if no views found, provide a single 'front' placement
        if (Object.keys(placementsInit).length === 0) {
            placementsInit['front'] = { position: 'front', elements: [], printAreaWidth: 4500, printAreaHeight: 5400 };
        }

        set({
            blueprintId,
            blueprintDetails,
            placements: placementsInit as any,
            activePlacement: Object.keys(placementsInit)[0] as PlacementPosition,
            activeVariantId: blueprintDetails?.variants?.[0]?.id || null,
            selectedElementId: null
        });
    },

    setActivePlacement: (position) => set({ activePlacement: position, selectedElementId: null }),
    setActiveVariantId: (variantId) => set({ activeVariantId: variantId }),

    addElement: (elementProps) => {
        const id = uuidv4();
        const newElement = { ...elementProps, id } as CanvasElement;
        set((state) => {
            const pos = state.activePlacement;
            const placement = state.placements[pos];
            if (!placement) return state;

            return {
                selectedElementId: id,
                placements: {
                    ...state.placements,
                    [pos]: {
                        ...placement,
                        elements: [...placement.elements, newElement]
                    }
                }
            };
        });
    },

    updateElement: (id, updates) => {
        set((state) => {
            const pos = state.activePlacement;
            const placement = state.placements[pos];
            if (!placement) return state;

            return {
                placements: {
                    ...state.placements,
                    [pos]: {
                        ...placement,
                        elements: placement.elements.map(el => el.id === id ? { ...el, ...updates } : el)
                    }
                }
            };
        });
    },

    deleteElement: (id) => {
        set((state) => {
            const pos = state.activePlacement;
            const placement = state.placements[pos];
            if (!placement) return state;

            return {
                selectedElementId: state.selectedElementId === id ? null : state.selectedElementId,
                placements: {
                    ...state.placements,
                    [pos]: {
                        ...placement,
                        elements: placement.elements.filter(el => el.id !== id)
                    }
                }
            };
        });
    },

    setSelectedElementId: (id) => set({ selectedElementId: id }),

    clearStore: () => set({
        blueprintId: null,
        placements: {} as Record<PlacementPosition, PlacementData>,
        activePlacement: 'front',
        selectedElementId: null,
        activeVariantId: null,
        blueprintDetails: null
    })
}));
