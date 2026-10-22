import { 
  removeClassPrefixes, 
  removeStackSize
} from '../textUtils.mjs';

// 1. Інкапсульовані селектори ТІЛЬКИ для базової валюти
const SELECTORS = [
'.explicitMod', '.property'
].join(', ');

// 2. Заборонені слова
const BAN_KEYWORDS = [
 "rogue's marker", 'petition splinter', 'exotic coinage', 'broken circle artifact', 'black scythe artifact', 'order artifact', 'sun artifact'
];

function formatDescription(text, targetConfig) {
  if (!text) return '';
  // 1. Автоматично витягуємо назву з URL ('/us/Stackable_Currency' -> 'Stackable Currency')
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  // 2. Якщо в конфігу є ручний список (classPrefixes) — беремо його, інакше авто-назву
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId];
  // Передаємо динамічні префікси у функцію
  text = removeClassPrefixes(text, prefixesToClean);
  text = removeStackSize(text);
  return text.trim();
}

// 3. ЄДИНИЙ ЕКСПОРТ ДЛЯ ЦЬОГО ФАЙЛУ
export const currencyTarget = {
  url: '/us/Stackable_Currency', 
  categoryId: 'Currency', 
  folder: 'currency',
  useMergeVariations: false,
  formatDescriptionFn: formatDescription,
  selectors: SELECTORS,

  filterItem: (name, description = '') => {
    const lowerName = name.toLowerCase();
    const lowerDesc = description.toLowerCase();
    
    // Відсіюємо скарабеїв та старе сміття
    //if (['rusted', 'polished', 'gilded', 'winged'].some(t => lowerName.startsWith(t))) return false;
    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw) || lowerDesc.includes(kw))) return false;
    if (lowerDesc.includes('area contains an additional') || lowerDesc.includes('area contains 2 additional')) return false;

    return true;
  },

  getDimensions: (name) => {
    const dims = {

    };
    return dims[name] || Object.values(dims).find((_, i) => name.includes(Object.keys(dims)[i])) || { width: 1, height: 1 };
  },

  getGroup: (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('shard')) return 'Shards';
    if (lower.includes('essence')) return false;
    if (lower.includes('catalyst') || lower.includes('breach')) return 'Breach';
    if (lower.includes('artifact') || lower.includes('coinage') || lower.includes('crest of the') || lower.includes('runic') || lower.includes('alloy') || lower.includes('flux') || lower.includes('verisium') || lower.includes('triskelion') || lower.includes(' ore')) return 'Expedition';
    if (lower.includes('liquid') || lower.includes('distillation') || lower.includes('delirium') || lower.includes('simulacrum')) return 'Delirium';
    if (lower.includes('infuser') || lower.includes('sacrifice') || lower.includes('corruption') || lower.includes('destabiliser') || lower.includes('architect') || lower.includes('cultivation') || lower.includes('extraction')) return 'Temple';
    if (lower.includes('ritual') || lower.includes('petition')) return 'Ritual';
    if (lower.includes('jawbone') || lower.includes('rib') || lower.includes('collarbone') || lower.includes('preserved')) return 'Abyssal';
    if (lower === 'gold' || lower.includes('packet') || lower.includes('key')) return 'Special';
    return 'Basic';
  }
};