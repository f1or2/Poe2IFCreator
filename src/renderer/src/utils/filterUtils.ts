import { 
  Color, ItemStyle, MinimapColor, MinimapShape, EffectColor, 
  RuleOverride, FilterCondition, ComparisonOp 
} from '../Store/useStore';

export const rgbToHex = (r: number, g: number, b: number) => {
  return '#' + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
};

export const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 255, g: 255, b: 255 };
};

export const toRgbaString = (color?: Color, defaultColor = { r: 255, g: 255, b: 255, a: 255 }) => {
  const c = color || defaultColor;
  const alpha = (c.a ?? 255) / 255;
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`;
};

// ХЕЛПЕР: генерує візуальні команди (кольори, іконки, звуки) для будь-якого стилю
const generateStyleCommands = (style: ItemStyle) => {
  let text = '';
  if (style.textColor) text += `    SetTextColor ${style.textColor.r} ${style.textColor.g} ${style.textColor.b} ${style.textColor.a ?? 255}\n`;
  if (style.backgroundColor) text += `    SetBackgroundColor ${style.backgroundColor.r} ${style.backgroundColor.g} ${style.backgroundColor.b} ${style.backgroundColor.a ?? 255}\n`;
  if (style.borderColor) text += `    SetBorderColor ${style.borderColor.r} ${style.borderColor.g} ${style.borderColor.b} ${style.borderColor.a ?? 255}\n`;
  const fontSize = style.fontSize ?? 32; text += `    SetFontSize ${fontSize}\n`;
  
  if (style.minimapIcon) {
    text += `    MinimapIcon ${style.minimapIcon.size} ${style.minimapIcon.color} ${style.minimapIcon.shape}\n`;
  }
  if (style.playEffect) {
    text += `    PlayEffect ${style.playEffect.color}${style.playEffect.temp ? ' Temp' : ''}\n`;
  }
  if (style.alertSound) {
    text += `    PlayAlertSound ${style.alertSound.id} ${style.alertSound.volume}\n`;
  }
  if (style.customSound) {
    const directive = style.customSound.optional ? 'CustomAlertSoundOptional' : 'CustomAlertSound';
    text += `    ${directive} "${style.customSound.soundFile}" ${style.customSound.volume}\n`;
  }
  if (style.enableDropSound === false) {
    text += `    DisableDropSound\n`;
  } else if (style.enableDropSound === true) {
    text += `    EnableDropSound\n`;
  }
  return text;
};

export const generateFilterText = (styles: Record<string, ItemStyle>) => {
  let text = '';
  
  Object.entries(styles).forEach(([itemName, baseStyle]) => {
    
    // 1. СПОЧАТКУ ДОДАТКОВІ ПРАВИЛА (пріоритет вище)
    if (baseStyle.rules && baseStyle.rules.length > 0) {
      baseStyle.rules.forEach((rule) => {
        const isHide = rule.style.hidden !== undefined ? rule.style.hidden : baseStyle.hidden;
        text += `${isHide ? 'Hide' : 'Show'}\n    BaseType == "${itemName}"\n`;
        
        // Друкуємо умови
        rule.conditions.forEach(cond => {
          text += `    ${cond.type} ${cond.operator} ${cond.value}\n`;
        });

        // Мерджимо базовий стиль і стиль правила
        const mergedStyle = { ...baseStyle, ...rule.style };
        text += generateStyleCommands(mergedStyle);
        text += '\n';
      });
    }

    // 2. ПОТІМ БАЗОВИЙ БЛОК ПРЕДМЕТА
    text += `${baseStyle.hidden ? 'Hide' : 'Show'}\n    BaseType == "${itemName}"\n`;
    text += generateStyleCommands(baseStyle);
    text += '\n';
  });
  
  return text;
};

export const parseFilterText = (text: string): Record<string, ItemStyle> => {
  const newStyles: Record<string, ItemStyle> = {};
  const blocks = text.split(/(?=Show|Hide)/);
  
  blocks.forEach(block => {
    const isHide = /^\s*Hide\b/i.test(block);
    const baseTypeMatch = block.match(/BaseType\s*(?:==\s*)?"([^"]+)"/);
    
    if (baseTypeMatch) {
      const itemName = baseTypeMatch[1];
      const parsedStyle: ItemStyle = { hidden: isHide };

      // Парсимо базові налаштування
      const tc = block.match(/SetTextColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/);
      if (tc) parsedStyle.textColor = { r: +tc[1], g: +tc[2], b: +tc[3], a: tc[4] ? +tc[4] : 255 };

      const bg = block.match(/SetBackgroundColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/);
      if (bg) parsedStyle.backgroundColor = { r: +bg[1], g: +bg[2], b: +bg[3], a: bg[4] ? +bg[4] : 255 };

      const bc = block.match(/SetBorderColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/);
      if (bc) parsedStyle.borderColor = { r: +bc[1], g: +bc[2], b: +bc[3], a: bc[4] ? +bc[4] : 255 };

      const fs = block.match(/SetFontSize\s+(\d+)/);
      if (fs) parsedStyle.fontSize = +fs[1];

      const mi = block.match(/MinimapIcon\s+(\d+)\s+([a-zA-Z]+)\s+([a-zA-Z]+)/);
      if (mi) parsedStyle.minimapIcon = { size: +mi[1] as 0 | 1 | 2, color: mi[2] as MinimapColor, shape: mi[3] as MinimapShape };

      const pe = block.match(/PlayEffect\s+([a-zA-Z]+)(?:\s+(Temp))?/i);
      if (pe) parsedStyle.playEffect = { color: pe[1] as EffectColor, temp: !!pe[2] };

      const pas = block.match(/PlayAlertSound\s+(\d+)(?:\s+(\d+))?/);
      if (pas) parsedStyle.alertSound = { id: +pas[1], volume: pas[2] ? +pas[2] : 300 };

      const cas = block.match(/(CustomAlertSoundOptional|CustomAlertSound)\s+"([^"]+)"(?:\s+(\d+))?/i);
      if (cas) {
        parsedStyle.customSound = {
          optional: cas[1].toLowerCase() === 'customalertsoundoptional',
          soundFile: cas[2],
          volume: cas[3] ? +cas[3] : 300
        };
      }

      if (/DisableDropSound/i.test(block)) {
        parsedStyle.enableDropSound = false;
      } else if (/EnableDropSound/i.test(block)) {
        parsedStyle.enableDropSound = true;
      }

      // Парсимо УМОВИ (AreaLevel, StackSize)
      const conditions: FilterCondition[] = [];
      
      const areaRegex = /AreaLevel\s*(<=|>=|==|<|>)\s*(\d+)/gi;
      let areaMatch;
      while ((areaMatch = areaRegex.exec(block)) !== null) {
        conditions.push({ id: `cond_area_${Date.now()}_${Math.random()}`, type: 'AreaLevel', operator: areaMatch[1] as ComparisonOp, value: +areaMatch[2] });
      }

      const stackRegex = /StackSize\s*(<=|>=|==|<|>)\s*(\d+)/gi;
      let stackMatch;
      while ((stackMatch = stackRegex.exec(block)) !== null) {
        conditions.push({ id: `cond_stack_${Date.now()}_${Math.random()}`, type: 'StackSize', operator: stackMatch[1] as ComparisonOp, value: +stackMatch[2] });
      }

      // Ініціалізуємо об'єкт предмета, якщо його ще немає
      if (!newStyles[itemName]) {
        newStyles[itemName] = { rules: [] };
      }

      // Якщо в блоці були знайдені умови — це ДОДАТКОВЕ ПРАВИЛО
      if (conditions.length > 0) {
        if (!newStyles[itemName].rules) newStyles[itemName].rules = [];
        
        newStyles[itemName].rules!.push({
          id: `rule_${Date.now()}_${Math.random()}`,
          name: `Зчитане правило`,
          conditions: conditions,
          style: parsedStyle
        });
      } else {
        // Якщо умов немає — це БАЗОВИЙ СТИЛЬ предмета
        newStyles[itemName] = { ...newStyles[itemName], ...parsedStyle };
      }
    }
  });
  
  return newStyles;
};