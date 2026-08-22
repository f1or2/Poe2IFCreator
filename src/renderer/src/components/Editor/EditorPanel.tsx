import React, { useState, useEffect } from 'react';
import { useStore, Color, ItemStyle, MinimapColor, MinimapShape, EffectColor } from '../../Store/useStore';
import { PoeMinimapIcon } from './PoeMinimapIcon';

type EditorTabId = 'settings' | 'simulation' | 'code';

// Кольори для іконок
const ICON_COLOR_TRANSLATIONS: Record<MinimapColor, string> = {
  Red: 'Червона',
  Green: 'Зелена',
  Blue: 'Синя',
  Brown: 'Коричнева',
  White: 'Біла',
  Yellow: 'Жовта',
  Cyan: 'Блакитна',
  Grey: 'Сіра',
  Orange: 'Помаранчева',
  Pink: 'Рожева',
  Purple: 'Фіолетова'
};

// Кольори для променя
const EFFECT_COLOR_TRANSLATIONS: Record<EffectColor, string> = {
  Red: 'Червоний',
  Green: 'Зелений',
  Blue: 'Синій',
  Brown: 'Коричневий',
  White: 'Білий',
  Yellow: 'Жовтий',
  Cyan: 'Блакитний',
  Grey: 'Сірий',
  Orange: 'Помаранчевий',
  Pink: 'Рожевий',
  Purple: 'Фіолетовий'
};

const SHAPE_TRANSLATIONS: Record<MinimapShape, string> = {
  Circle: 'Коло',
  Diamond: 'Ромб',
  Hexagon: 'Шестикутник',
  Square: 'Квадрат',
  Star: 'Зірка',
  Triangle: 'Трикутник',
  Cross: 'Хрест',
  Moon: 'Місяць',
  Raindrop: 'Крапля',
  Kite: 'Повітряний змій',
  Pentagon: 'П’ятикутник',
  UpsideDownDrop: 'Перевернута крапля'
};

const MINIMAP_COLORS: MinimapColor[] = ['Red', 'Green', 'Blue', 'Brown', 'White', 'Yellow', 'Cyan', 'Grey', 'Orange', 'Pink', 'Purple'];
const MINIMAP_SHAPES: MinimapShape[] = ['Circle', 'Diamond', 'Hexagon', 'Square', 'Star', 'Triangle', 'Cross', 'Moon', 'Raindrop', 'Kite', 'Pentagon', 'UpsideDownDrop'];
const EFFECT_COLORS: EffectColor[] = ['Red', 'Green', 'Blue', 'Brown', 'White', 'Yellow', 'Cyan', 'Grey', 'Orange', 'Pink', 'Purple'];

const rgbToHex = (r: number, g: number, b: number) => {
  return '#' + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
};

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 255, g: 255, b: 255 };
};

const toRgbaString = (color?: Color, defaultColor = { r: 255, g: 255, b: 255, a: 255 }) => {
  const c = color || defaultColor;
  const alpha = (c.a ?? 255) / 255;
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`;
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
    <div style={{ marginBottom: '16px', padding: '10px', backgroundColor: '#1a1a1d', borderRadius: '6px' }}>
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

  useEffect(() => {
    setFilterText(generateFilterFromStore());
  }, []);

  const handleColorUpdate = (type: 'textColor' | 'backgroundColor' | 'borderColor', newColor: Color) => {
    if (!selectedItem) return;
    updateItemStyle(selectedItem, { [type]: newColor });
  };

  const generateFilterFromStore = () => {
    let text = '';
    Object.entries(styles).forEach(([itemName, style]) => {
      text += `${style.hidden ? 'Hide' : 'Show'}\n    BaseType == "${itemName}"\n`;
      if (style.textColor) text += `    SetTextColor ${style.textColor.r} ${style.textColor.g} ${style.textColor.b} ${style.textColor.a ?? 255}\n`;
      if (style.backgroundColor) text += `    SetBackgroundColor ${style.backgroundColor.r} ${style.backgroundColor.g} ${style.backgroundColor.b} ${style.backgroundColor.a ?? 255}\n`;
      if (style.borderColor) text += `    SetBorderColor ${style.borderColor.r} ${style.borderColor.g} ${style.borderColor.b} ${style.borderColor.a ?? 255}\n`;
      if (style.fontSize) text += `    SetFontSize ${style.fontSize}\n`;
      
      if (style.minimapIcon) {
        text += `    MinimapIcon ${style.minimapIcon.size} ${style.minimapIcon.color} ${style.minimapIcon.shape}\n`;
      }
      if (style.playEffect) {
        text += `    PlayEffect ${style.playEffect.color}${style.playEffect.temp ? ' Temp' : ''}\n`;
      }
      if (style.alertSound) {
        text += `    PlayAlertSound ${style.alertSound.id} ${style.alertSound.volume}\n`;
      }
      text += `\n`;
    });
    return text;
  };

  const parseFilterText = (text: string) => {
    const newStyles: Record<string, ItemStyle> = {};
    const blocks = text.split(/(?=Show|Hide)/);
    
    blocks.forEach(block => {
      const isHide = /^\s*Hide\b/i.test(block);
      const baseTypeMatch = block.match(/BaseType\s*(?:==\s*)?"([^"]+)"/);
      if (baseTypeMatch) {
        const itemName = baseTypeMatch[1];
        const style: ItemStyle = { hidden: isHide };

        const tc = block.match(/SetTextColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/);
        if (tc) style.textColor = { r: +tc[1], g: +tc[2], b: +tc[3], a: tc[4] ? +tc[4] : 255 };

        const bg = block.match(/SetBackgroundColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/);
        if (bg) style.backgroundColor = { r: +bg[1], g: +bg[2], b: +bg[3], a: bg[4] ? +bg[4] : 255 };

        const bc = block.match(/SetBorderColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/);
        if (bc) style.borderColor = { r: +bc[1], g: +bc[2], b: +bc[3], a: bc[4] ? +bc[4] : 255 };

        const fs = block.match(/SetFontSize\s+(\d+)/);
        if (fs) style.fontSize = +fs[1];

        const mi = block.match(/MinimapIcon\s+(\d+)\s+([a-zA-Z]+)\s+([a-zA-Z]+)/);
        if (mi) style.minimapIcon = { size: +mi[1] as 0 | 1 | 2, color: mi[2] as MinimapColor, shape: mi[3] as MinimapShape };

        const pe = block.match(/PlayEffect\s+([a-zA-Z]+)(?:\s+(Temp))?/i);
        if (pe) style.playEffect = { color: pe[1] as EffectColor, temp: !!pe[2] };

        const pas = block.match(/PlayAlertSound\s+(\d+)(?:\s+(\d+))?/);
        if (pas) style.alertSound = { id: +pas[1], volume: pas[2] ? +pas[2] : 300 };

        newStyles[itemName] = style;
      }
    });
    return newStyles;
  };

  const applyManualChanges = (currentText: string) => {
    setAllStyles(parseFilterText(currentText));
  };

  const handleTabChange = (tab: EditorTabId) => {
    if (activeTab === 'code' && tab !== 'code' && isManualEdit) {
      applyManualChanges(filterText);
    }
    setActiveTab(tab);
  };

  const handleSave = () => {
    let textToSave = filterText;
    if (activeTab === 'code' && isManualEdit) {
      applyManualChanges(filterText);
      textToSave = filterText;
    } else {
      textToSave = generateFilterFromStore();
      setFilterText(textToSave);
    }
    console.log("=== ФІЛЬТР ЗБЕРЕЖЕНО ===");
    console.log(textToSave);
  };

  const selectStyle: React.CSSProperties = {
    backgroundColor: '#0a0a0c',
    color: '#e5a93c',
    border: '1px solid #3d3329',
    borderRadius: '4px',
    padding: '6px 8px',
    flex: 1,
    minWidth: 0,
    outline: 'none',
    cursor: 'pointer',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    whiteSpace: 'nowrap'
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Шапка */}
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

      {/* Робоча область */}
      <div style={{ 
        flex: 1, 
        backgroundColor: '#121215', 
        borderRadius: '8px', 
        padding: '16px', 
        border: '1px solid #362d24', 
        overflowY: 'auto', 
        overflowX: 'hidden',
        display: 'flex', 
        flexDirection: 'column' 
      }}>
        
        {activeTab === 'settings' && (
          <div>
            <h3 style={{ margin: '0 0 16px 0', color: '#ccc' }}>Редагування: <span style={{ color: '#e5a93c' }}>{selectedItem || 'Нічого не вибрано'}</span></h3>
            {selectedItem ? (
              <>
                {/* Відображення предмета */}
                <div style={{ marginBottom: '16px', padding: '10px', backgroundColor: '#1a1a1d', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontWeight: 'bold', color: currentStyle.hidden ? '#ff5555' : '#44bb44' }}>
                      {currentStyle.hidden ? '🙈 Сховано' : '👁️ Показувати'}
                    </span>
                    <div style={{ fontSize: '12px', color: '#888', marginTop: '2px' }}>
                      {currentStyle.hidden ? 'Предмет буде невидимим на землі' : 'Предмет відображатиметься при випадінні'}
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#ccc', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={!currentStyle.hidden} 
                      onChange={(e) => updateItemStyle(selectedItem, { hidden: !e.target.checked })} 
                      style={{ accentColor: '#44bb44', width: '18px', height: '18px' }}
                    />
                    Показувати
                  </label>
                </div>

                {/* ВІКОНЦЕ ПОПЕРЕДНЬОГО ПЕРЕГЛЯДУ ПІД ЧЕКБОКСОМ */}
                <div style={{ 
                  marginBottom: '16px', 
                  padding: '24px 16px', 
                  backgroundColor: '#0a0a0c', 
                  borderRadius: '6px', 
                  border: '1px solid #262626',
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  minHeight: '70px',
                  boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.6)'
                }}>
                  <div style={{
                    color: toRgbaString(currentStyle.textColor, { r: 255, g: 255, b: 255, a: 255 }),
                    backgroundColor: toRgbaString(currentStyle.backgroundColor, { r: 0, g: 0, b: 0, a: 200 }),
                    border: `1.5px solid ${toRgbaString(currentStyle.borderColor, { r: 120, g: 120, b: 120, a: 255 })}`,
                    fontSize: `${(currentStyle.fontSize ?? 32) * 0.65}px`,
                    padding: '4px 12px',
                    fontFamily: 'serif',
                    letterSpacing: '0.5px',
                    textAlign: 'center',
                    userSelect: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                    transition: 'all 0.1s ease'
                  }}>
                    {selectedItem}
                  </div>
                </div>

                {/* Розмір шрифту */}
                <div style={{ marginBottom: '16px', padding: '10px', backgroundColor: '#1a1a1d', borderRadius: '6px' }}>
                  <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#ccc' }}>Розмір шрифту: {currentStyle.fontSize ?? 32}</div>
                  <input type="range" min="18" max="45" value={currentStyle.fontSize ?? 32} onChange={(e) => updateItemStyle(selectedItem, { fontSize: Number(e.target.value) })} style={{ width: '100%', accentColor: '#e5a93c' }} />
                </div>
                
                {/* Кольори */}
                <ColorPickerBlock label="Колір тексту" color={currentStyle.textColor} onChange={(c) => handleColorUpdate('textColor', c)} />
                <ColorPickerBlock label="Колір фону" color={currentStyle.backgroundColor} onChange={(c) => handleColorUpdate('backgroundColor', c)} />
                <ColorPickerBlock label="Колір рамки" color={currentStyle.borderColor} onChange={(c) => handleColorUpdate('borderColor', c)} />

                {/* Іконка на міні-карті */}
                <div style={{ marginBottom: '16px', padding: '10px', backgroundColor: '#1a1a1d', borderRadius: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 'bold', color: '#ccc' }}>Іконка на міні-карті</span>
                    <input 
                      type="checkbox" 
                      checked={!!currentStyle.minimapIcon} 
                      onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: e.target.checked ? { size: 0, color: 'Red', shape: 'Star' } : undefined })}
                      style={{ accentColor: '#e5a93c' }}
                    />
                  </div>
                  {currentStyle.minimapIcon && (
                    <>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '8px', marginBottom: '12px' }}>
                        <select 
                          value={currentStyle.minimapIcon.size} 
                          onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: { ...currentStyle.minimapIcon!, size: Number(e.target.value) as 0 | 1 | 2 } })}
                          style={selectStyle}
                        >
                          <option value={0}>Велика</option>
                          <option value={1}>Середня</option>
                          <option value={2}>Мала</option>
                        </select>
                        <select 
                          value={currentStyle.minimapIcon.color} 
                          onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: { ...currentStyle.minimapIcon!, color: e.target.value as MinimapColor } })}
                          style={selectStyle}
                        >
                          {MINIMAP_COLORS.map(c => <option key={c} value={c}>{ICON_COLOR_TRANSLATIONS[c]}</option>)}
                        </select>
                        <select 
                          value={currentStyle.minimapIcon.shape} 
                          onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: { ...currentStyle.minimapIcon!, shape: e.target.value as MinimapShape } })}
                          style={selectStyle}
                        >
                          {MINIMAP_SHAPES.map(s => <option key={s} value={s}>{SHAPE_TRANSLATIONS[s]}</option>)}
                        </select>
                      </div>

                      {/* Візуальне відображення обраної іконки */}
                      <div style={{ 
                        padding: '16px', 
                        backgroundColor: '#161619', // Більш спокійний фон, як у сусідніх блоків
                        borderRadius: '6px', 
                        border: '1px solid #262626', // М'якша рамка
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', // Чітке центрування
                        minHeight: '75px',
                        boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.3)' // Неагресивна внутрішня тінь
                      }}>
                        <PoeMinimapIcon 
                          shape={currentStyle.minimapIcon.shape} 
                          color={currentStyle.minimapIcon.color} 
                          size={currentStyle.minimapIcon.size} 
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Промінь світла */}
                <div style={{ marginBottom: '16px', padding: '10px', backgroundColor: '#1a1a1d', borderRadius: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 'bold', color: '#ccc' }}>Промінь світла</span>
                    <input 
                      type="checkbox" 
                      checked={!!currentStyle.playEffect} 
                      onChange={(e) => updateItemStyle(selectedItem, { playEffect: e.target.checked ? { color: 'Red', temp: false } : undefined })}
                      style={{ accentColor: '#e5a93c' }}
                    />
                  </div>
                  {currentStyle.playEffect && (
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '8px' }}>
                      <select 
                        value={currentStyle.playEffect.color} 
                        onChange={(e) => updateItemStyle(selectedItem, { playEffect: { ...currentStyle.playEffect!, color: e.target.value as EffectColor } })}
                        style={selectStyle}
                      >
                        {EFFECT_COLORS.map(c => <option key={c} value={c}>{EFFECT_COLOR_TRANSLATIONS[c]}</option>)}
                      </select>
                      <label style={{ color: '#888', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', flexShrink: 0 }}>
                        <input 
                          type="checkbox" 
                          checked={currentStyle.playEffect.temp ?? false} 
                          onChange={(e) => updateItemStyle(selectedItem, { playEffect: { ...currentStyle.playEffect!, temp: e.target.checked } })}
                          style={{ accentColor: '#e5a93c' }}
                        />
                        Зникаючий
                      </label>
                    </div>
                  )}
                </div>

                {/* Звукове сповіщення */}
                <div style={{ marginBottom: '16px', padding: '10px', backgroundColor: '#1a1a1d', borderRadius: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 'bold', color: '#ccc' }}>Звук гри</span>
                    <input 
                      type="checkbox" 
                      checked={!!currentStyle.alertSound} 
                      onChange={(e) => updateItemStyle(selectedItem, { alertSound: e.target.checked ? { id: 1, volume: 300 } : undefined })}
                      style={{ accentColor: '#e5a93c' }}
                    />
                  </div>
                  {currentStyle.alertSound && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ color: '#888', fontSize: '13px' }}>Звук №:</span>
                        <input 
                          type="number" min="1" max="16" 
                          value={currentStyle.alertSound.id} 
                          onChange={(e) => updateItemStyle(selectedItem, { alertSound: { ...currentStyle.alertSound!, id: Math.max(1, Math.min(16, Number(e.target.value))) } })}
                          style={{ ...selectStyle, maxWidth: '60px', flex: 'none' }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ color: '#888', fontSize: '13px' }}>Гучність:</span>
                        <input 
                          type="range" min="0" max="300" 
                          value={currentStyle.alertSound.volume} 
                          onChange={(e) => updateItemStyle(selectedItem, { alertSound: { ...currentStyle.alertSound!, volume: Number(e.target.value) } })}
                          style={{ flex: 1, accentColor: '#e5a93c' }}
                        />
                        <span style={{ width: '35px', color: '#e5a93c', textAlign: 'right' }}>{currentStyle.alertSound.volume}</span>
                      </div>
                    </div>
                  )}
                </div>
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
              placeholder="Фільтр ще не створено..."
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