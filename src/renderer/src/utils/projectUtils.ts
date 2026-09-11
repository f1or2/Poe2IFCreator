import { ItemStyle } from '../Store/useStore';
import { generateFilterText } from './filterGenerator';

export interface FilterProjectData {
  version: string;
  updatedAt: string;
  styles: Record<string, ItemStyle>;
}

// 1. Збереження проекту в файл .poe2proj (JSON)
export const saveProjectFile = (styles: Record<string, ItemStyle>, projectName = 'my_filter_project') => {
  const data: FilterProjectData = {
    version: '1.0.0',
    updatedAt: new Date().toISOString(),
    styles,
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectName}.poe2proj`;
  a.click();
  URL.revokeObjectURL(url);
};

// 2. Завантаження проекту з файлу
export const loadProjectFile = (
  file: File, 
  onSuccess: (styles: Record<string, ItemStyle>) => void,
  onError?: (err: string) => void
) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed: FilterProjectData = JSON.parse(e.target?.result as string);
      if (parsed && typeof parsed.styles === 'object') {
        onSuccess(parsed.styles);
      } else {
        throw new Error('Неправильна структура файлу');
      }
    } catch (err) {
      if (onError) onError('Не вдалося зчитати файл проєкту. Переконайтеся, що це коректний .poe2proj');
      else alert('Не вдалося зчитати файл проєкту!');
    }
  };
  reader.readAsText(file);
};

// 3. Експорт скомпільованого .filter файлу для самої гри
export const exportGameFilter = (styles: Record<string, ItemStyle>, filterName = 'CustomFilter') => {
  const content = generateFilterText(styles);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filterName}.filter`;
  a.click();
  URL.revokeObjectURL(url);
};