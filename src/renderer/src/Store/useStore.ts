import { create } from 'zustand';

export interface Color {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export type MinimapColor = 'Red' | 'Green' | 'Blue' | 'Brown' | 'White' | 'Yellow' | 'Cyan' | 'Grey' | 'Orange' | 'Pink' | 'Purple';
export type MinimapShape = 'Circle' | 'Diamond' | 'Hexagon' | 'Square' | 'Star' | 'Triangle' | 'Cross' | 'Moon' | 'Raindrop' | 'Kite' | 'Pentagon' | 'UpsideDownHouse';
export type EffectColor = 'Red' | 'Green' | 'Blue' | 'Brown' | 'White' | 'Yellow' | 'Cyan' | 'Grey' | 'Orange' | 'Pink' | 'Purple';

export interface ItemStyle {
  hidden?: boolean; // false або undefined -> Show, true -> Hide
  textColor?: Color;
  backgroundColor?: Color;
  borderColor?: Color;
  fontSize?: number;
  minimapIcon?: {
    size: 0 | 1 | 2;
    color: MinimapColor;
    shape: MinimapShape;
  };
  playEffect?: {
    color: EffectColor;
    temp?: boolean;
  };
  alertSound?: {
    id: number;
    volume: number;
  };
  customSound?: {
    soundFile: string;    
    soundDataUrl?: string; 
    volume: number;        
    optional?: boolean;  
  };
  enableDropSound?: boolean;
}

interface AppState {
  selectedItem: string | null;
  setSelectedItem: (id: string | null) => void;
  styles: Record<string, ItemStyle>;
  updateItemStyle: (id: string, newStyle: Partial<ItemStyle>) => void;
  setAllStyles: (newStyles: Record<string, ItemStyle>) => void;
}

export const useStore = create<AppState>((set) => ({
  selectedItem: 'Chaos Orb',
  setSelectedItem: (id) => set({ selectedItem: id }),
  styles: {},
  updateItemStyle: (id, newStyle) => set((state) => ({
    styles: {
      ...state.styles,
      [id]: {
        ...(state.styles[id] || {}),
        ...newStyle
      }
    }
  })),
  setAllStyles: (newStyles) => set({ styles: newStyles })
}));