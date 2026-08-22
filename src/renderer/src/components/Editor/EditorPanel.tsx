import React, { useState } from 'react';
import { useStore } from '../../Store/useStore';
import { generateFilterText, parseFilterText } from '../../utils/filterUtils';
import { SettingsTab } from './SettingsTab';
import { CodeTab } from './CodeTab';
import './EditorPanel.css'; // Підключаємо стилі

type EditorTabId = 'settings' | 'simulation' | 'code';

export const EditorPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<EditorTabId>('settings');
  const [filterText, setFilterText] = useState('');
  const [isManualEdit, setIsManualEdit] = useState(false);
  const { styles, setAllStyles } = useStore();

  const handleTabChange = (tab: EditorTabId) => {
    if (activeTab === 'code' && tab !== 'code' && isManualEdit) {
      // Зберігаємо ручні зміни при виході з вкладки коду
      setAllStyles(parseFilterText(filterText));
    } else if (tab === 'code') {
      // Генеруємо текст лише при вході на вкладку коду
      setFilterText(generateFilterText(styles));
    }
    setActiveTab(tab);
  };

  const handleSave = () => {
    const textToSave = (activeTab === 'code' && isManualEdit) 
      ? filterText 
      : generateFilterText(styles);
    
    if (activeTab === 'code' && isManualEdit) {
      setAllStyles(parseFilterText(filterText));
    } else {
      setFilterText(textToSave);
    }
    console.log("=== ФІЛЬТР ЗБЕРЕЖЕНО ===\n", textToSave);
  };

  const getNavBtnClass = (tab: EditorTabId) => {
    return `editor-panel-nav-btn ${activeTab === tab ? 'editor-panel-nav-btn-active' : 'editor-panel-nav-btn-inactive'}`;
  };

  return (
    <div className="editor-panel-container">
      <div className="editor-panel-nav">
        <button 
          onClick={() => handleTabChange('settings')} 
          className={getNavBtnClass('settings')}
        >
          ⚙️ Налаштування
        </button>
        <button 
          onClick={() => handleTabChange('simulation')} 
          className={getNavBtnClass('simulation')}
        >
          👁️ Симуляція дропу
        </button>
        <button 
          onClick={() => handleTabChange('code')} 
          className={getNavBtnClass('code')}
        >
          📝 Код
        </button>
        <button 
          onClick={handleSave} 
          className="editor-panel-nav-btn editor-panel-nav-btn-inactive editor-panel-nav-btn-save"
          title="Зберегти фільтр"
        >
          💾
        </button>
      </div>

      <div className="editor-panel-content">
        {activeTab === 'settings' && <SettingsTab />}
        {activeTab === 'simulation' && <h3 className="editor-panel-placeholder">Візуал (в розробці)</h3>}
        {activeTab === 'code' && (
          <CodeTab 
            filterText={filterText} 
            setFilterText={setFilterText} 
            isManualEdit={isManualEdit} 
            setIsManualEdit={setIsManualEdit} 
          />
        )}
      </div>
    </div>
  );
};