import { create } from 'zustand';

// ==========================================
// 1. БАЗОВІ ТИПИ ТА ВІЗУАЛ
// ==========================================

export interface Color {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export type MinimapColor = 
  | 'Red' | 'Green' | 'Blue' | 'Brown' | 'White' 
  | 'Yellow' | 'Cyan' | 'Grey' | 'Orange' | 'Pink' | 'Purple';

export type MinimapShape = 
  | 'Circle' | 'Diamond' | 'Hexagon' | 'Square' | 'Star' 
  | 'Triangle' | 'Cross' | 'Moon' | 'Raindrop' | 'Kite' 
  | 'Pentagon' | 'UpsideDownHouse';

export type EffectColor = MinimapColor;

// ==========================================
// 2. СИСТЕМА ПРАВИЛ (AreaLevel, StackSize тощо)
// ==========================================

export type ConditionType = 'AreaLevel' | 'StackSize';
export type ComparisonOp = '<=' | '>=' | '==' | '<' | '>';

export interface FilterCondition {
  id: string;
  type: ConditionType;
  operator: ComparisonOp;
  value: number;
}

export interface RuleOverride {
  id: string;
  name?: string;
  conditions: FilterCondition[];
  style: Partial<ItemStyle>;
}

// ==========================================
// 3. СТИЛІ ПРЕДМЕТА
// ==========================================

export interface ItemStyle {
  hidden?: boolean;
  fontSize?: number;
  textColor?: Color;
  backgroundColor?: Color;
  borderColor?: Color;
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
  rules?: RuleOverride[];
}

// ==========================================
// 4. ГЛОБАЛЬНИЙ СТАН ZUSTAND
// ==========================================

interface AppState {
  selectedItem: string | null;
  setSelectedItem: (id: string | null) => void;
  styles: Record<string, ItemStyle>;
  updateItemStyle: (id: string, newStyle: Partial<ItemStyle>) => void;
  setAllStyles: (newStyles: Record<string, ItemStyle>) => void;
  
  // ДОДАНО: Керування панеллю розширених правил
  isAdvancedOpen: boolean;
  setIsAdvancedOpen: (val: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  selectedItem: 'Chaos Orb',
  setSelectedItem: (id) => set({ selectedItem: id }),

  styles: {},
  updateItemStyle: (id, newStyle) =>
    set((state) => ({
      styles: {
        ...state.styles,
        [id]: {
          ...(state.styles[id] || {}),
          ...newStyle
        }
      }
    })),
  setAllStyles: (newStyles) => set({ styles: newStyles }),

  // ДОДАНО: Стан для відображення панелі правил
  isAdvancedOpen: false,
  setIsAdvancedOpen: (val) => set({ isAdvancedOpen: val })
}));