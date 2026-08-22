import React from 'react';
import './CodeTab.css'; // Підключаємо стилі

interface CodeTabProps {
  filterText: string;
  setFilterText: (text: string) => void;
  isManualEdit: boolean;
  setIsManualEdit: (isEdit: boolean) => void;
}

export const CodeTab: React.FC<CodeTabProps> = ({
  filterText,
  setFilterText,
  isManualEdit,
  setIsManualEdit
}) => {
  return (
    <div className="code-tab-container">
      <div className="code-tab-header">
        <h3 className="code-tab-title">Текстовий редактор</h3>
        <label 
          className={`code-tab-label ${isManualEdit ? 'code-tab-label-active' : 'code-tab-label-inactive'}`}
        >
          <input 
            type="checkbox" 
            checked={isManualEdit} 
            onChange={(e) => setIsManualEdit(e.target.checked)} 
            className="code-tab-checkbox"
          />
          Дозволити ручне редагування
        </label>
      </div>

      <textarea
        value={filterText}
        onChange={(e) => setFilterText(e.target.value)}
        readOnly={!isManualEdit} 
        spellCheck={false}
        placeholder="Фільтр ще не створено..."
        className={`code-tab-textarea ${isManualEdit ? 'code-tab-textarea-active' : 'code-tab-textarea-inactive'}`}
      />
    </div>
  );
};