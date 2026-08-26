import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface Color { r: number; g: number; b: number; a?: number; }
export type MinimapColor = 'Red' | 'Green' | 'Blue' | 'Brown' | 'White' | 'Yellow' | 'Cyan' | 'Grey' | 'Orange' | 'Pink' | 'Purple';
export type MinimapShape = 'Circle' | 'Diamond' | 'Hexagon' | 'Square' | 'Star' | 'Triangle' | 'Cross' | 'Moon' | 'Raindrop' | 'Kite' | 'Pentagon' | 'UpsideDownHouse';
export type EffectColor = MinimapColor;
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

export interface ItemStyle {
  hidden?: boolean;
  fontSize?: number;
  textColor?: Color;
  backgroundColor?: Color;
  borderColor?: Color;
  minimapIcon?: { size: 0 | 1 | 2; color: MinimapColor; shape: MinimapShape; };
  playEffect?: { color: EffectColor; temp?: boolean; };
  alertSound?: { id: number; volume: number; };
  customSound?: { soundFile: string; soundDataUrl?: string; volume: number; optional?: boolean; };
  enableDropSound?: boolean;
  rules?: RuleOverride[];
}

interface AppState {
  projectName: string;
  setProjectName: (name: string) => void;
  
  currentFilePath: string | null;
  setCurrentFilePath: (path: string | null) => void;

  isProjectOpen: boolean;
  setIsProjectOpen: (open: boolean) => void;

  selectedItem: string | null;
  setSelectedItem: (id: string | null) => void;
  styles: Record<string, ItemStyle>;
  updateItemStyle: (id: string, newStyle: Partial<ItemStyle>) => void;
  resetItemStyle: (id: string) => void; // ДОДАНО: Скидання налаштувань предмета
  setAllStyles: (newStyles: Record<string, ItemStyle>) => void;
  
  isAdvancedOpen: boolean;
  setIsAdvancedOpen: (val: boolean) => void;

  isDirty: boolean;
  markAsSaved: () => void;

  createNewProject: (name: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      projectName: 'Новий фільтр',
      setProjectName: (name) => set({ projectName: name, isDirty: true }),
      
      currentFilePath: null,
      setCurrentFilePath: (path) => set({ currentFilePath: path }),

      isProjectOpen: false,
      setIsProjectOpen: (open) => set({ isProjectOpen: open }),

      selectedItem: 'Chaos Orb',
      setSelectedItem: (id) => set({ selectedItem: id }),

      styles: {},
      isDirty: false,

      updateItemStyle: (id, newStyle) =>
        set((state) => ({
          isDirty: true,
          styles: {
            ...state.styles,
            [id]: {
              ...(state.styles[id] || {}),
              ...newStyle
            }
          }
        })),

      // ДОДАНО: видаляємо предмет із налаштувань (скидання до дефолту)
      resetItemStyle: (id) =>
        set((state) => {
          const updated = { ...state.styles };
          delete updated[id];
          return {
            isDirty: true,
            styles: updated
          };
        }),

      setAllStyles: (newStyles) => set({ styles: newStyles, isDirty: false }),

      isAdvancedOpen: false,
      setIsAdvancedOpen: (val) => set({ isAdvancedOpen: val }),

      markAsSaved: () => set({ isDirty: false }),

      createNewProject: (name) =>
        set({
          projectName: name.trim() || 'Мій фільтр PoE2',
          currentFilePath: null,
          styles: {},
          selectedItem: 'Chaos Orb',
          isAdvancedOpen: false,
          isDirty: false,
          isProjectOpen: true
        })
    }),
    {
      name: 'poe2-filter-project-autosave',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        projectName: state.projectName, 
        currentFilePath: state.currentFilePath,
        styles: state.styles, 
        isAdvancedOpen: state.isAdvancedOpen,
        isProjectOpen: state.isProjectOpen 
      })
    }
  )
);