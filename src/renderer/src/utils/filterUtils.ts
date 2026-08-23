import { Color, ItemStyle, MinimapColor, MinimapShape, EffectColor } from '../Store/useStore';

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

export const generateFilterText = (styles: Record<string, ItemStyle>) => {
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
    if (style.customSound) {
      const directive = style.customSound.optional ? 'CustomAlertSoundOptional' : 'CustomAlertSound';
      text += `    ${directive} "${style.customSound.soundFile}" ${style.customSound.volume}\n`;
    }
    if (style.enableDropSound === false) {
      text += `    DisableDropSound\n`;
    }
    text += `\n`;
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

      const cas = block.match(/(CustomAlertSoundOptional|CustomAlertSound)\s+"([^"]+)"(?:\s+(\d+))?/i);
      if (cas) {
        style.customSound = {
          optional: cas[1].toLowerCase() === 'customalertsoundoptional',
          soundFile: cas[2],
          volume: cas[3] ? +cas[3] : 300
        };
      }

      if (/DisableDropSound/i.test(block)) {
        style.enableDropSound = false;
      }

      newStyles[itemName] = style;
    }
  });
  return newStyles;
};