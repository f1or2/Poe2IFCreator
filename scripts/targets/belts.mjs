import { 
  removeClassPrefixes, 
  removeSystemInstructions,
  cleanEngineStats,
  removeDuplicateStats,
  formatEquipBreaks
} from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements'
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused',
  'runeforged',
  'runemastered'
];

const CUSTOM_SIZES = {};

function formatDescription(text, targetConfig) {
  if (!text) return '';
  
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId];
  
  text = removeClassPrefixes(text, prefixesToClean);
  text = removeSystemInstructions(text);
  text = cleanEngineStats(text);
  text = removeDuplicateStats(text);
  
  text = text.replace(/\n?Support Requirements:\s*\+\d+\s+(?:Int|Str|Dex)/gi, '');
  text = text.replace(/[ \t]{2,}/g, ' '); 
  text = text.replace(/\n\s*\n+/g, '\n'); 
  
  text = formatEquipBreaks(text);

  if (/Has \d+ Charm Slots/i.test(text)) {
    text = text.replace(/Has Charm Slots\s*/gi, '');
  }
  
  return text.trim();
}

export const beltsTarget = {
  url: '/us/Belts', 
  categoryId: 'Belt', 
  folder: 'belts',
  useMergeVariations: true,
  formatDescriptionFn: formatDescription,
  selectors: SELECTORS,

  getDimensions: (name = '') => {
    const lowerName = name.toLowerCase();
    if (CUSTOM_SIZES[lowerName]) {
      return CUSTOM_SIZES[lowerName];
    }
    return { width: 2, height: 1 };
  },

  filterItem: (name = '', description = '') => {
    const lowerName = name.trim().toLowerCase();
    const lowerDesc = (description || '').toLowerCase();
    
    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw) || lowerDesc.includes(kw))) return false;
    
    // 2. Специфічна перевірка для поясів
    if (!lowerName.includes('belt') && !lowerName.includes('obi')) {
      return false;
    }
    
    return true;
  },

  getGroup: (name = '', description = '', isUnique = false) => {
    if (isUnique) return 'Unique';
    
    const lowerName = name.toLowerCase();
    if (
      lowerName.includes('stalking') || 
      lowerName.includes('invoking') || 
      lowerName.includes('forking') || 
      lowerName.includes('sinew')
    ) {
      return 'Breach';
    }
    
    return 'Base';
  }
};