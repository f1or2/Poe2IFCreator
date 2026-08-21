import { create } from 'zustand';

// Описуємо тип для кольору (як у PoE: від 0 до 255)
export interface Color {
  r: number;
  g: number;
  b: number;
  a?: number; // Прозорість (опціонально, за замовчуванням 255)
}

// Описуємо всі можливі налаштування для одного предмета
export interface ItemStyle {
  textColor?: Color;
  backgroundColor?: Color;
  borderColor?: Color;
  fontSize?: number;
}

interface AppState {
  selectedItem: string | null;
  setSelectedItem: (id: string | null) => void;
  
  // Словник стилів: ключ — це назва предмета (наприклад, "Chaos Orb"), значення — його стиль
  styles: Record<string, ItemStyle>;
  
  // Функція для оновлення стилю конкретного предмета
  updateItemStyle: (id: string, newStyle: Partial<ItemStyle>) => void;
  
  // ДОДАНО: Функція для повного перезапису всіх стилів (потрібна для парсера з тексту)
  setAllStyles: (newStyles: Record<string, ItemStyle>) => void; 
}

export const useStore = create<AppState>((set) => ({
  selectedItem: 'Chaos Orb',
  setSelectedItem: (id) => set({ selectedItem: id }),
  
  styles: {}, // Спочатку словник порожній
  
  // Логіка оновлення: беремо старий стан предмета і накладаємо на нього нові налаштування
  updateItemStyle: (id, newStyle) => set((state) => ({
    styles: {
      ...state.styles,
      [id]: {
        ...(state.styles[id] || {}), // Якщо стиль вже був — залишаємо старе
        ...newStyle                  // Перезаписуємо новими налаштуваннями
      }
    }
  })),

  // ДОДАНО: Реалізація функції перезапису стилів
  setAllStyles: (newStyles) => set({ styles: newStyles })
}));