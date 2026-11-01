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

export function mergeVariations(desc1, desc2) {
  if (!desc1) return desc2 || '';
  if (!desc2) return desc1 || '';
  if (desc1 === desc2) return desc1;

  // Розриваємо склеєні речення
  const prep = (text) => text.replace(/(Body Armour|Helmet|Gloves|Boots|Shield)\s+(Has\b)/gi, '$1\n$2');

  // Маркер для розділення базових статів та варіацій
  const VAR_MARKER = '🔹Variations:';

  const lines1 = prep(desc1).split('\n').map(l => l.trim()).filter(Boolean);
  const lines2 = prep(desc2).split('\n').map(l => l.trim()).filter(Boolean);

  // Функція для очищення маркерів і булітів при порівнянні
  const cleanLine = (l) => l.replace(/^•\s*/, '').trim();

  const raw1 = lines1.filter(l => !l.includes('🔹'));
  const raw2 = lines2.filter(l => !l.includes('🔹'));

  const common = [];
  const unique1 = [];
  
  // 1. Визначаємо гарантовані базові статі (є в обох версіях)
  for (const l1 of raw1) {
      const c1 = cleanLine(l1);
      if (raw2.some(l2 => cleanLine(l2) === c1)) {
          if (!common.includes(c1)) common.push(c1);
      } else {
          unique1.push(c1);
      }
  }

  const unique2 = [];
  // 2. Визначаємо нові варіації (є лише в другій версії)
  for (const l2 of raw2) {
      const c2 = cleanLine(l2);
      if (!raw1.some(l1 => cleanLine(l1) === c2)) {
          unique2.push(c2);
      }
  }

  const mergedUnique = [...unique1];

  // 3. Злиття слотів (для "as though it was...")
  for (const line of unique2) {
    const match = line.match(/^(.*as though it was (?:a )?)([\w\s]+)$/i);
    let merged = false;

    if (match) {
       const prefixToSearch = match[1].replace(/a\s*$/i, '').trim();
       const newSlot = match[2].trim();

       const existingIndex = mergedUnique.findIndex(l => l.toLowerCase().includes(prefixToSearch.toLowerCase()));
       if (existingIndex !== -1) {
           const existingLine = mergedUnique[existingIndex];
           const wasIndex = existingLine.toLowerCase().lastIndexOf("was");
           let currentSlotsStr = existingLine.substring(wasIndex + 3).trim();
           currentSlotsStr = currentSlotsStr.replace(/^a\s+/i, '').replace(/^\(|\)$/g, '');
           const existingSlots = currentSlotsStr.split('/').map(s => s.trim());
           if (!existingSlots.includes(newSlot)) {
               existingSlots.push(newSlot);
               mergedUnique[existingIndex] = `${prefixToSearch} (${existingSlots.join(' / ')})`;
           }
           merged = true;
       }
    }
    if (!merged) {
      mergedUnique.push(line);
    }
  }

  // 4. Формуємо фінальний результат із заголовком та булітами
  let resultLines = [...common];
  if (mergedUnique.length > 0) {
      resultLines.push(VAR_MARKER);
      mergedUnique.forEach(l => {
          resultLines.push(`• ${l}`);
      });
  }

  return resultLines.join('\n');
}