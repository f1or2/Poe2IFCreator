import React, { useState } from 'react';
import { useStore } from '../../Store/useStore';
import { generateFilterText, parseFilterText } from '../../utils/filterUtils';
import { SettingsTab } from './SettingsTab';
import { CodeTab } from './CodeTab';
import './EditorPanel.css';

type EditorTabId = 'settings' | 'code';

export const EditorPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<EditorTabId>('settings');
  const [filterText, setFilterText] = useState('');
  const [isManualEdit, setIsManualEdit] = useState(false);
  const { styles, setAllStyles } = useStore();

  const handleTabChange = (tab: EditorTabId) => {
    if (tab === 'code' && filterText === '') {
      setFilterText(generateFilterText(styles));
    }
    setActiveTab(tab);
  };

  const handleSave = () => {
    if (activeTab === 'code' && isManualEdit) {
      setAllStyles(parseFilterText(filterText));
    } else {
      const generatedText = generateFilterText(styles);
      setFilterText(generatedText);
      console.log("=== ФІЛЬТР ЗБЕРЕЖЕНО (НАЛАШТУВАННЯ -> КОД) ===\n", generatedText);
    }
  };

  const getNavBtnClass = (tab: EditorTabId) => {
    return `editor-panel-nav-btn ${activeTab === tab ? 'editor-panel-nav-btn-active' : 'editor-panel-nav-btn-inactive'}`;
  };

  return (
    <div className="editor-panel-container">
      <div className="editor-panel-nav">
        <button 
          type="button"
          onClick={() => handleTabChange('settings')} 
          className={getNavBtnClass('settings')}
        >
          ⚙️ Налаштування
        </button>
        <button 
          type="button"
          onClick={() => handleTabChange('code')} 
          className={getNavBtnClass('code')}
        >
          📝 Код
        </button>
        
        {/* КНОПКА ЗАСТОСУВАННЯ З ГАЛОЧКОЮ ТА ДЕТАЛЬНИМ TITLE */}
        <button 
          type="button"
          onClick={handleSave} 
          className="editor-panel-nav-btn editor-panel-nav-btn-inactive editor-panel-nav-btn-save"
          title="Застосувати налаштування з візуального редактора до коду фільтра"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            width="15" 
            height="15" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            className="editor-panel-save-icon"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg> Зберегти стиль
        </button>
      </div>

      <div className="editor-panel-content">
        {activeTab === 'settings' && <SettingsTab />}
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