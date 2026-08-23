import React, { useState } from 'react';
import { useStore } from '../../Store/useStore';
import { generateFilterText, parseFilterText } from '../../utils/filterUtils';
import { SettingsTab } from './SettingsTab';
import { CodeTab } from './CodeTab';
import './EditorPanel.css'; // Підключаємо стилі

type EditorTabId = 'settings' | 'code';

export const EditorPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<EditorTabId>('settings');
  const [filterText, setFilterText] = useState('');
  const [isManualEdit, setIsManualEdit] = useState(false);
  const { styles, setAllStyles } = useStore();

  const handleTabChange = (tab: EditorTabId) => {
    // Якщо ми вперше заходимо на вкладку коду, генеруємо його з налаштувань, щоб не було пусто.
    if (tab === 'code' && filterText === '') {
      setFilterText(generateFilterText(styles));
    }
    setActiveTab(tab);
  };

  const handleSave = () => {
    if (activeTab === 'code' && isManualEdit) {
      // Якщо збереження натиснуто на вкладці КОДУ (і включено ручне редагування):
      // парсимо написаний текст і оновлюємо візуальні налаштування
      setAllStyles(parseFilterText(filterText));
    } else {
      // Якщо збереження натиснуто у НАЛАШТУВАННЯХ:
      // генеруємо текст коду на основі візуальних змін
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
          onClick={() => handleTabChange('settings')} 
          className={getNavBtnClass('settings')}
        >
          ⚙️ Налаштування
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