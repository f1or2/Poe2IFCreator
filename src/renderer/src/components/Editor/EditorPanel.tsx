import React, { useState, useEffect } from 'react';
import { useStore, Color, ItemStyle } from '../../Store/useStore';

type EditorTabId = 'settings' | 'simulation' | 'code';

const rgbToHex = (r: number, g: number, b: number) => {
  return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
};

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 255, g: 255, b: 255 };
};

const ColorPickerBlock = ({ label, color, onChange }: { label: string, color?: Color, onChange: (newColor: Color) => void }) => {
  const safeColor = color || { r: 255, g: 255, b: 255, a: 255 };
  const hexColor = rgbToHex(safeColor.r, safeColor.g, safeColor.b);

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { r, g, b } = hexToRgb(e.target.value);
    onChange({ r, g, b, a: safeColor.a });
  };

  const handleAlphaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...safeColor, a: Number(e.target.value) });
  };

  return (
    <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#1a1a1d', borderRadius: '6px' }}>
      <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#ccc' }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <input type="color" value={hexColor} onChange={handleHexChange} style={{ width: '40px', height: '40px', padding: '0', border: '1px solid #3d3329', borderRadius: '4px', cursor: 'pointer', backgroundColor: 'transparent' }} />
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#888', fontSize: '12px', textTransform: 'uppercase' }}>Прозорість</span>
          <input type="range" min="0" max="255" value={safeColor.a ?? 255} onChange={handleAlphaChange} style={{ flex: 1, accentColor: '#e5a93c' }} />
          <span style={{ width: '30px', color: '#e5a93c', textAlign: 'right' }}>{safeColor.a ?? 255}</span>
        </div>
      </div>
    </div>
  );
};

export const EditorPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<EditorTabId>('settings');
  const [filterText, setFilterText] = useState('');
  const [isManualEdit, setIsManualEdit] = useState(false); 
  
  const { selectedItem, styles, updateItemStyle, setAllStyles } = useStore();
  const currentStyle = selectedItem ? (styles[selectedItem] ?? {}) : {};

  // Генерація початкового тексту при першому завантаженні програми
  useEffect(() => {
    setFilterText(generateFilterFromStore());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleColorUpdate = (type: 'textColor' | 'backgroundColor' | 'borderColor', newColor: Color) => {
    if (!selectedItem) return;
    updateItemStyle(selectedItem, { [type]: newColor });
  };

  const generateFilterFromStore = () => {
    let text = '';
    Object.entries(styles).forEach(([itemName, style]) => {
      text += `Show\n    BaseType == "${itemName}"\n`;
      if (style.textColor) text += `    SetTextColor ${style.textColor.r} ${style.textColor.g} ${style.textColor.b} ${style.textColor.a ?? 255}\n`;
      if (style.backgroundColor) text += `    SetBackgroundColor ${style.backgroundColor.r} ${style.backgroundColor.g} ${style.backgroundColor.b} ${style.backgroundColor.a ?? 255}\n`;
      if (style.borderColor) text += `    SetBorderColor ${style.borderColor.r} ${style.borderColor.g} ${style.borderColor.b} ${style.borderColor.a ?? 255}\n`;
      if (style.fontSize) text += `    SetFontSize ${style.fontSize}\n`;
      text += `\n`;
    });
    return text;
  };

  const parseFilterText = (text: string) => {
    const newStyles: Record<string, ItemStyle> = {};
    const blocks = text.split(/(?=Show|Hide)/);
    blocks.forEach(block => {
      const baseTypeMatch = block.match(/BaseType\s*(?:==\s*)?"([^"]+)"/);
      if (baseTypeMatch) {
        const itemName = baseTypeMatch[1];
        const style: ItemStyle = {};
        
        const tc = block.match(/SetTextColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/);
        if (tc) style.textColor = { r: +tc[1], g: +tc[2], b: +tc[3], a: tc[4] ? +tc[4] : 255 };
        
        const bg = block.match(/SetBackgroundColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/);
        if (bg) style.backgroundColor = { r: +bg[1], g: +bg[2], b: +bg[3], a: bg[4] ? +bg[4] : 255 };
        
        const bc = block.match(/SetBorderColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/);
        if (bc) style.borderColor = { r: +bc[1], g: +bc[2], b: +bc[3], a: bc[4] ? +bc[4] : 255 };
        
        const fs = block.match(/SetFontSize\s+(\d+)/);
        if (fs) style.fontSize = +fs[1];
        
        newStyles[itemName] = style;
      }
    });
    return newStyles;
  };

  const applyManualChanges = (currentText: string) => {
    setAllStyles(parseFilterText(currentText));
  };

  // ЛОГІКА ПЕРЕМИКАННЯ ВКЛАДОК
  const handleTabChange = (tab: EditorTabId) => {
    // Застосовуємо зміни з коду ТІЛЬКИ якщо ми йдемо з вкладки "Код" І дозволено ручне редагування
    if (activeTab === 'code' && tab !== 'code' && isManualEdit) {
      applyManualChanges(filterText);
    }
    setActiveTab(tab);
  };

  // ЛОГІКА КНОПКИ ЗБЕРЕЖЕННЯ
  const handleSave = () => {
    let textToSave = filterText;
    
    // Якщо ми в редакторі коду І дозволено редагування — оновлюємо повзунки з тексту
    if (activeTab === 'code' && isManualEdit) {
      applyManualChanges(filterText);
      textToSave = filterText;
    } else {
      // В іншому випадку актуальними вважаються дані з повзунків (Store)
      textToSave = generateFilterFromStore();
      setFilterText(textToSave); // Синхронізуємо текст у полі
    }
    
    console.log("=== ФІЛЬТР ЗБЕРЕЖЕНО (Підготовлено до запису на диск) ===");
    console.log(textToSave);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', gap: '8px', width: '100%', marginBottom: '16px', borderBottom: '1px solid #262626', paddingBottom: '12px' }}>
        <button onClick={() => handleTabChange('settings')} style={{ padding: '8px 16px', background: activeTab === 'settings' ? '#2a2a2e' : 'transparent', color: activeTab === 'settings' ? '#e5a93c' : '#888', border: '1px solid #3d3329', borderRadius: '4px', cursor: 'pointer' }}>⚙️ Налаштування</button>
        <button onClick={() => handleTabChange('simulation')} style={{ padding: '8px 16px', background: activeTab === 'simulation' ? '#2a2a2e' : 'transparent', color: activeTab === 'simulation' ? '#e5a93c' : '#888', border: '1px solid #3d3329', borderRadius: '4px', cursor: 'pointer' }}>👁️ Симуляція дропу</button>
        <button onClick={() => handleTabChange('code')} style={{ padding: '8px 16px', background: activeTab === 'code' ? '#2a2a2e' : 'transparent', color: activeTab === 'code' ? '#e5a93c' : '#888', border: '1px solid #3d3329', borderRadius: '4px', cursor: 'pointer' }}>📝 Код</button>
        
        <button 
          onClick={handleSave}
          title="Зберегти фільтр" 
          style={{ marginLeft: 'auto', padding: '8px 12px', background: 'transparent', color: '#888', border: '1px solid #3d3329', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          💾
        </button>
      </div>

      <div style={{ flex: 1, backgroundColor: '#121215', borderRadius: '8px', padding: '16px', border: '1px solid #362d24', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        
        {activeTab === 'settings' && (
          <div>
            <h3 style={{ margin: '0 0 16px 0', color: '#ccc' }}>Редагування: <span style={{ color: '#e5a93c' }}>{selectedItem || 'Нічого не вибрано'}</span></h3>
            {selectedItem ? (
              <>
                <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#1a1a1d', borderRadius: '6px' }}>
                  <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#ccc' }}>Розмір шрифту: {currentStyle.fontSize ?? 32}</div>
                  <input type="range" min="18" max="45" value={currentStyle.fontSize ?? 32} onChange={(e) => updateItemStyle(selectedItem, { fontSize: Number(e.target.value) })} style={{ width: '100%', accentColor: '#e5a93c' }} />
                </div>
                
                <ColorPickerBlock label="Колір тексту (SetTextColor)" color={currentStyle.textColor} onChange={(c) => handleColorUpdate('textColor', c)} />
                <ColorPickerBlock label="Колір фону (SetBackgroundColor)" color={currentStyle.backgroundColor} onChange={(c) => handleColorUpdate('backgroundColor', c)} />
                <ColorPickerBlock label="Колір рамки (SetBorderColor)" color={currentStyle.borderColor} onChange={(c) => handleColorUpdate('borderColor', c)} />
              </>
            ) : <p style={{ color: '#666' }}>Оберіть предмет у лівій панелі.</p>}
          </div>
        )}

        {activeTab === 'simulation' && <div><h3 style={{ margin: '0 0 16px 0', color: '#ccc' }}>Візуал (в розробці)</h3></div>}

        {activeTab === 'code' && (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
               <h3 style={{ margin: 0, color: '#ccc' }}>Текстовий редактор</h3>
               <label style={{ color: isManualEdit ? '#e5a93c' : '#888', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', userSelect: 'none' }}>
                 <input 
                   type="checkbox" 
                   checked={isManualEdit} 
                   onChange={(e) => setIsManualEdit(e.target.checked)} 
                   style={{ accentColor: '#e5a93c', width: '16px', height: '16px' }}
                 />
                 Дозволити ручне редагування
               </label>
            </div>

            <textarea
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              readOnly={!isManualEdit} 
              spellCheck={false}
              placeholder="Код фільтра..."
              style={{
                flex: 1, width: '100%', boxSizing: 'border-box',
                backgroundColor: isManualEdit ? '#050505' : '#1a1a1d', 
                color: isManualEdit ? '#e5a93c' : '#888', 
                fontFamily: 'Consolas, monospace', fontSize: '14px',
                padding: '12px', border: '1px solid #262626', borderRadius: '4px',
                resize: 'none', outline: 'none', lineHeight: '1.5',
                cursor: isManualEdit ? 'text' : 'not-allowed',
                transition: 'all 0.3s ease'
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};