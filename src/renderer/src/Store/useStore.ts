import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import i18n from '../i18n';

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

export interface FilterTier {
  id: string;
  name: string;
  category?: string;
  items: string[];
  style: ItemStyle;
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
  tiers: Record<string, FilterTier>;

  updateItemStyle: (id: string, newStyle: Partial<ItemStyle>) => void;
  updateTierStyle: (tierId: string, newStyle: Partial<ItemStyle>) => void;
  resetItemStyle: (id: string) => void;
  setAllStylesAndTiers: (newStyles: Record<string, ItemStyle>, newTiers: Record<string, FilterTier>) => void;

  createTierWithItem: (tierName: string, initialItem: string, category?: string) => void;
  addItemToTier: (tierId: string, item: string) => void;
  removeItemFromTier: (tierId: string, item: string) => void;
  renameTier: (tierId: string, newName: string) => void;
  deleteTier: (tierId: string) => void;

  isAdvancedOpen: boolean;
  setIsAdvancedOpen: (val: boolean) => void;

  isDirty: boolean;
  markAsSaved: () => void;

  createNewProject: (name: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      projectName: i18n.t('store.defaultProjectName'),
      setProjectName: (name) => set({ projectName: name, isDirty: true }),
      
      currentFilePath: null,
      setCurrentFilePath: (path) => set({ currentFilePath: path }),

      isProjectOpen: false,
      setIsProjectOpen: (open) => set({ isProjectOpen: open }),

      selectedItem: 'Chaos Orb',
      setSelectedItem: (id) => set({ selectedItem: id }),

      styles: {},
      tiers: {},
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

      updateTierStyle: (tierId, newStyle) =>
        set((state) => ({
          isDirty: true,
          tiers: {
            ...state.tiers,
            [tierId]: {
              ...state.tiers[tierId],
              style: {
                ...(state.tiers[tierId]?.style || {}),
                ...newStyle
              }
            }
          }
        })),

      resetItemStyle: (id) =>
        set((state) => {
          const updatedStyles = { ...state.styles };
          delete updatedStyles[id];

          const updatedTiers = { ...state.tiers };
          Object.keys(updatedTiers).forEach((tierId) => {
            const tier = updatedTiers[tierId];
            if (tier.items.includes(id)) {
              updatedTiers[tierId] = {
                ...tier,
                items: tier.items.filter((item) => item !== id)
              };
            }
          });

          return {
            isDirty: true,
            styles: updatedStyles,
            tiers: updatedTiers
          };
        }),

      createTierWithItem: (tierName, initialItem, category = 'Custom') =>
        set((state) => {
          const tierId = `tier_${Date.now()}`;
          const baseStyle = state.styles[initialItem] || { hidden: false };

          const updatedStyles = { ...state.styles };
          delete updatedStyles[initialItem];

          const updatedTiers = { ...state.tiers };
          Object.keys(updatedTiers).forEach((tId) => {
            updatedTiers[tId] = {
              ...updatedTiers[tId],
              items: updatedTiers[tId].items.filter((i) => i !== initialItem)
            };
          });

          return {
            isDirty: true,
            styles: updatedStyles,
            tiers: {
              ...updatedTiers,
              [tierId]: {
                id: tierId,
                name: tierName.trim() || i18n.t('store.defaultTierName'),
                category,
                items: [initialItem],
                style: baseStyle
              }
            }
          };
        }),

      addItemToTier: (tierId, item) =>
        set((state) => {
          const tier = state.tiers[tierId];
          if (!tier || tier.items.includes(item)) return state;

          const updatedTiers = { ...state.tiers };
          Object.keys(updatedTiers).forEach((tId) => {
            updatedTiers[tId] = {
              ...updatedTiers[tId],
              items: updatedTiers[tId].items.filter((i) => i !== item)
            };
          });

          updatedTiers[tierId] = {
            ...tier,
            items: [...tier.items, item]
          };

          const updatedStyles = { ...state.styles };
          delete updatedStyles[item];

          return {
            isDirty: true,
            styles: updatedStyles,
            tiers: updatedTiers
          };
        }),

      removeItemFromTier: (tierId, item) =>
        set((state) => {
          const tier = state.tiers[tierId];
          if (!tier) return state;

          const newItems = tier.items.filter((i) => i !== item);
          const updatedTiers = { ...state.tiers };

          if (newItems.length === 0) {
            delete updatedTiers[tierId];
          } else {
            updatedTiers[tierId] = { ...tier, items: newItems };
          }

          return {
            isDirty: true,
            tiers: updatedTiers,
            styles: {
              ...state.styles,
              [item]: { ...tier.style }
            }
          };
        }),

      renameTier: (tierId, newName) =>
        set((state) => {
          const tier = state.tiers[tierId];
          if (!tier) return state;

          return {
            isDirty: true,
            tiers: {
              ...state.tiers,
              [tierId]: { ...tier, name: newName.trim() || tier.name }
            }
          };
        }),

      deleteTier: (tierId) =>
        set((state) => {
          const updatedTiers = { ...state.tiers };
          delete updatedTiers[tierId];
          return { isDirty: true, tiers: updatedTiers };
        }),

      setAllStylesAndTiers: (newStyles, newTiers) =>
        set({ styles: newStyles, tiers: newTiers, isDirty: false }),

      isAdvancedOpen: false,
      setIsAdvancedOpen: (val) => set({ isAdvancedOpen: val }),

      markAsSaved: () => set({ isDirty: false }),

      createNewProject: (name) => {
        useStore.persist.clearStorage();
        set({
          projectName: name.trim() || i18n.t('store.defaultProjectName'),
          currentFilePath: null,
          styles: {},
          tiers: {},
          selectedItem: 'Chaos Orb',
          isAdvancedOpen: false,
          isDirty: false,
          isProjectOpen: true
        });
      }
    }),
    {
      name: 'poe2-filter-project-autosave',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        projectName: state.projectName, 
        currentFilePath: state.currentFilePath,
        styles: state.styles,
        tiers: state.tiers,
        isAdvancedOpen: state.isAdvancedOpen,
        isProjectOpen: state.isProjectOpen 
      })
    }
  )
);