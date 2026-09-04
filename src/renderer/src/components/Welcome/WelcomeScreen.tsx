import React, { useState } from 'react';
import { useStore, ItemStyle, FilterTier } from '../../Store/useStore';
import './WelcomeScreen.css';

export interface FilterProjectData {
  version: string;
  projectName?: string;
  updatedAt: string;
  styles: Record<string, ItemStyle>;
  tiers?: Record<string, FilterTier>; // Додали tiers сюди
}

declare global {
  interface Window {
    api: any;
  }
}

export const WelcomeScreen: React.FC = () => {
  // ЗАМІНЕНО: setAllStyles на setAllStylesAndTiers
  const { createNewProject, setAllStylesAndTiers, setProjectName, setCurrentFilePath, setIsProjectOpen } = useStore();
  const [newProjectNameInput, setNewProjectNameInput] = useState('');
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const handleStartNew = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newProjectNameInput.trim() || 'Мій фільтр PoE2';
    createNewProject(name);
  };

  const handleOpenNative = async () => {
    try {
      if (window.api?.openProjectFile) {
        const result = await window.api.openProjectFile();
        if (!result) return; 

        // ЗАХИСТ: Видаляємо невидимий символ BOM, який іноді ламає JSON на Windows
        const cleanContent = typeof result.content === 'string' 
          ? result.content.replace(/^\uFEFF/, '') 
          : result.content;
          
        const parsed: FilterProjectData = typeof cleanContent === 'string' 
          ? JSON.parse(cleanContent) 
          : cleanContent;

        if (parsed && typeof parsed.styles === 'object') {
          // Очищаємо автозбереження перед відкриттям
          useStore.persist.clearStorage();

          const fileName = result.filePath.split(/[\\/]/).pop()?.replace(/\.(poe2proj|json)$/i, '') || 'Мій фільтр';
          
          // ЗАМІНЕНО: Тепер завантажуємо і стилі, і теги (tiers)
          setAllStylesAndTiers(parsed.styles || {}, parsed.tiers || {});
          
          setProjectName(parsed.projectName || fileName);
          setCurrentFilePath(result.filePath);
          setIsProjectOpen(true);
        } else {
          throw new Error('Неправильна структура файлу');
        }
      }
    } catch (error) {
      console.error("Помилка читання файлу:", error); // Виведемо реальну помилку в консоль
      alert('Помилка читання файлу проєкту! Переконайтеся, що файл має формат .poe2proj або .json');
    }
  };

  return (
    <div className="welcome-container">
      <div className="welcome-card">
        <div className="welcome-icon">⚔️</div>
        <h1 className="welcome-title">PoE2 Item Filter Creator</h1>
        <p className="welcome-subtitle">
          Створюйте та налаштовуйте фільтри луту для Path of Exile 2
        </p>

        {!isCreatingNew ? (
          <div className="welcome-actions">
            <button
              type="button"
              onClick={() => setIsCreatingNew(true)}
              className="welcome-action-btn"
            >
              <span className="welcome-btn-icon">✨</span>
              <div className="welcome-btn-text">
                <div className="welcome-btn-title">Створити новий проєкт</div>
                <div className="welcome-btn-desc">Почати з чистого шаблону фільтра</div>
              </div>
            </button>

            <button
              type="button"
              onClick={handleOpenNative}
              className="welcome-action-btn"
            >
              <span className="welcome-btn-icon">📂</span>
              <div className="welcome-btn-text">
                <div className="welcome-btn-title">Відкрити проєкт з файлу</div>
                <div className="welcome-btn-desc">Завантажити збережений .poe2proj</div>
              </div>
            </button>
          </div>
        ) : (
          <form onSubmit={handleStartNew} className="welcome-form">
            <div className="welcome-input-group">
              <label className="welcome-label">Введіть назву проєкту:</label>
              <input
                type="text"
                autoFocus
                value={newProjectNameInput}
                onChange={(e) => setNewProjectNameInput(e.target.value)}
                placeholder="Наприклад: Endgame League Filter"
                className="welcome-input"
              />
            </div>

            <div className="welcome-form-buttons">
              <button
                type="button"
                onClick={() => setIsCreatingNew(false)}
                className="welcome-cancel-btn"
              >
                Скасувати
              </button>
              <button type="submit" className="welcome-submit-btn">
                Почати 🚀
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};