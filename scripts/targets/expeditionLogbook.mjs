import { 
  removeClassPrefixes 
} from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod',  '.implicitMod',
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused'
];

function formatDescription(text, targetConfig) {
  if (!text) return '';
  
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId];
  
  text = removeClassPrefixes(text, prefixesToClean);
  
  return text.trim();
}

export const expeditionLogbookTarget = {
  url: '/us/Expedition_Logbook', 
  categoryId: 'Expedition Logbook', 
  folder: 'expedition_logbook',
  useMergeVariations: false,
  formatDescriptionFn: formatDescription,
  selectors: SELECTORS,

  filterItem: (name = '', description = '') => {
    const lowerName = name.toLowerCase();
    const lowerDesc = description.toLowerCase();
    

    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw.toLowerCase()) || lowerDesc.includes(kw.toLowerCase()))) return false;
    if (name.trim().toLowerCase() !== 'expedition logbook') return false;
    
    return true;
  },

  getGroup: () => 'Expedition'
};