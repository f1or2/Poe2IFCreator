// ==========================================
// НАБІР ІНСТРУМЕНТІВ ДЛЯ ОЧИЩЕННЯ ТЕКСТУ
// ==========================================

export function removeClassPrefixes(text, prefixes = []) {
  if (!prefixes || prefixes.length === 0) return text;
  // Додаємо 's?' (можлива множина) до кожного слова, якщо там ще немає спецсимволів
  const processedPrefixes = prefixes.map(p => /[?|()\]\\]/.test(p) ? p : `${p}s?`);
  const prefixRegex = new RegExp(`^(?:${processedPrefixes.join('|')})\\s*`, 'gi');
  return text.replace(prefixRegex, '').replace(prefixRegex, '');
}

export function removeHiddenSockets(text) {
  return text.replace(/\s*Has \d+ Augment Sockets? \(Hidden\)/gi, '');
}

export function removeStackSize(text) {
  return text.replace(/(?:Stack\s+Size:?\s*)?\b\d+\s*\/\s*\d+\b/gi, '');
}

export function removeSystemInstructions(text) {
  return text
    .replace(/Right click this item[^.]*\.(?:\s*This item is consumed[^.]*\.)?/gi, '')
    .replace(/Place into an allocated[^.]*\.(?:\s*Right click to remove[^.]*\.)?/gi, '')
    .replace(/Place this item on the Relic Altar[^.]*\.?/gi, '')
    .replace(/Shift click to unstack\.?/gi, '')
    .replace(/^(?:\s*---\s*)+/g, '').replace(/(?:\s*---\s*)+$/g, '');
}

export function normalizeWhitespace(text) {
  return text.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export function removeLeadingNumbers(text) {
  return text.replace(/^(?:\d+\s+)+(?=[A-Z])/g, '');
}

export function removeDuplicateStats(text) {
  let res = text.replace(/(?<!\b(?:Adds|to|by|of|Gain|Deals|with|from|between|per|Prefix:|Suffix:)\s)\s+[+-]?\(\d+[—–-]\d+\)(?!\s*(?:%|to\b))(?:\s+[+-]?\(\d+[—–-]\d+\)(?!\s*(?:%|to\b)))*/gi, '');
  res = res.replace(/(\+\d+)%\s+([^+]+?)\s+\1\b/g, '$1% $2');
  res = res.replace(/(?<=\b(?:modifiers|resistances|damage|life|mana|speed|armour|evasion|shield|attacks|spells|skills|socket|sockets|allies|enemies|presence))\s+[+-]?\d+$/i, '');
  return res;
}

export function cleanEngineStats(text) {
  let res = text.replace(/\s*(?:ignore actor scale|stance movement speed)\s*/gi, ' ');
  // Жорсткий список класів, щоб не з'їдало статі!
  res = res.replace(/Item Class:\s*(?:Helmets|Body Armours|Boots|Gloves|Amulets|Rings|Belts|Weapons|Shields|Quivers|Focuses|Maces|Swords|Axes|Bows|Crossbows|Staves|Wands|Sceptres|Daggers|Claws|Flasks|Jewels|Relics)\b/gi, ' ');
  return res.replace(/\s+,\s+/g, ', ');
}

export function formatEquipBreaks(text) {
  let res = text.replace(/\s+(Armour:|Evasion Rating:|Energy Shield:|Block Chance:|Spirit:|Requires:|Physical Damage:|Fire Damage:|Cold Damage:|Lightning Damage:|Chaos Damage:|Critical Hit Chance:|Attacks per Second:|Reload Time:)/gi, '\n$1');
  res = res.replace(/(Requires:\s*[A-Za-z0-9,\s]+?)\s+(?=[A-Z\+\-])/gi, '$1\n');
  return res;
}

export function mergeVariations(existingText, newText) {
  if (!existingText) return newText;
  if (existingText === newText || existingText.includes(newText)) return existingText;

  const separator = '\n 🔹 ';
  let allStrings = [];
  if (existingText.includes(separator)) {
    const parts = existingText.split(separator);
    const prefix = parts[0].trim();
    for (let i = 1; i < parts.length; i++) allStrings.push((prefix + ' ' + parts[i]).replace(/\s+/g, ' '));
  } else {
    allStrings.push(existingText);
  }
  
  allStrings.push(newText);
  allStrings = [...new Set(allStrings)];

  let commonPrefix = allStrings[0];
  for (let i = 1; i < allStrings.length; i++) {
    let j = 0;
    while (j < Math.min(commonPrefix.length, allStrings[i].length) && commonPrefix[j] === allStrings[i][j]) j++;
    commonPrefix = commonPrefix.substring(0, j);
  }

  let isWordBroken = false;
  for (const str of allStrings) {
    if (str.length > commonPrefix.length) {
      const lastChar = commonPrefix[commonPrefix.length - 1] || '';
      const nextChar = str[commonPrefix.length];
      if (/[a-zA-Z0-9]/.test(lastChar) && /[a-zA-Z0-9]/.test(nextChar)) { isWordBroken = true; break; }
    }
  }

  if (isWordBroken) {
    const lastSpace = commonPrefix.lastIndexOf(' ');
    if (lastSpace !== -1) commonPrefix = commonPrefix.substring(0, lastSpace + 1);
  }

  const bracketMatch = commonPrefix.match(/^(.*?)(\s*[\[\(][^\]\)]*)$/);
  if (bracketMatch) commonPrefix = bracketMatch[1];

  const uniqueEnds = allStrings
    .map(str => str.substring(commonPrefix.length).trim())
    .filter(str => str.length > 0 && str !== 'a' && str !== 'an'); 

  if (uniqueEnds.length === 0) return commonPrefix.trim();
  return `${commonPrefix.trim()}\n 🔹 ${uniqueEnds.join('\n 🔹 ')}`;
}