// ============================================================================
// БАЗОВІ СЛОВНИКИ ТА КОЛЬОРИ
// ============================================================================
export const BASE_CATEGORIES = [
  'One Handed Melee Weapon', 'Two Handed Melee Weapon', 'One Hand Mace', 'Two Hand Mace',
  'Martial Weapon', 'Caster Weapon', 'Melee Weapon', 'All Equipment', 'Body Armour',
  'Energy Shield', 'Evasion Rating', 'Runic Ward', 'Quarterstaff', 'Jewellery',
  'Equipment', 'Talisman', 'Buckler', 'Sceptre', 'Helmet', 'Shield', 'Quiver',
  'Amulet', 'Armour', 'Weapon', 'Staff', 'Gloves', 'Boots', 'Ring', 'Bow',
  'Wand', 'Belt', 'Foci', 'Spear', 'Focus', 'Crossbow', 'Grants Skill',
];

const itemSlotWord = `(?:${BASE_CATEGORIES.join('|')})s?`;
const combinedCategoryPattern = `(?:${itemSlotWord}(?:\\s*,?\\s*(?:or|and)\\s+|\\s*,\\s*)*)+:`;

export const KEYWORDS = [
  '(?:Ruby|Sapphire|Emerald|Diamond) (?:Prefix|Suffix):',
  'Limited to:',
  combinedCategoryPattern,
  '[-+]\\d+ (?:Prefix|Suffix) Modifiers? allowed',
];

export const KEYWORD_REGEX = new RegExp(`(${KEYWORDS.join('|')})`, 'gi');

export const getLabelColor = (label: string) => {
  const lower = label.toLowerCase();
  if (lower.includes('ruby')) return '#ff5555';     
  if (lower.includes('sapphire')) return '#4da6ff'; 
  if (lower.includes('emerald')) return '#44dd77';  
  if (lower.includes('diamond')) return '#e0e0ff';  
  return '#e5a93c'; 
};

// ============================================================================
// НАЛАШТУВАННЯ ПЕРЕНОСІВ
// ============================================================================
export interface TooltipFormatConfig {
  splitKeywordsRegex?: RegExp;
  splitPatterns: RegExp[];
}

// КОНФІГ ДЛЯ ЕКІПІРОВКИ
const EQUIP_SPLIT_KEYWORDS = [
  'Gain', 'You', 'Enemies', 'Adds', 'Life Regeneration', 'Leech',
  'Allies', 'Ignites?', 'Bleeding', 'Left ring slot', 'Right ring slot',
  'Projectiles', 'Reflects', 'Skills', 'All Damage', 'Regenerate',
  'Wind Skills', 'Curses', 'Minions', 'Using',  'Spells', 'This item',
  'Inflict', 'Damage Penetrates', 'Blind', 'Critical hits', 'Trigger',
  'All Mage', 'Legacy of Mages Legacy', 'Flasks gain', 'Runic Ward'
];

const EQUIP_DONT_SPLIT = [
  'Gain', 'Adds', 'Regenerate', 'Lose', 'Deal', 'Deals', 'Take', 'Takes', 
  'Grant', 'Grants', 'with', 'and', 'or', 'to', 'of', 'from', 'by', 'in', 
  'between', 'per', 'for', 'Leech', 'Extra', 'is', 'you', 'Skills', 
  'Allies in your Presence', 'Enemies in your Presence', 'on', 'Hitting', 
  'against', 'intimidate', 'poison', 'slain', 'flasks', 'ignites', 
  'other', 'bleeding', 'have', 'has', 'Revive', 'Wind', 'your', 'nearby', 
  'Elemental', 'Melee', 'Bow', 'Attack', 'Spell', 'chain', 'inflict',
  'Can', 'can', 'Cannot', 'cannot', 'enemies', 'curses', 'around',
  'while', 'shock', 'hit', 'ignite', 'increased', 'reduced', 'blackflame',
  'withered', 'when', 'chilled', 'legacy', "mage's"
].join('|');

export const EQUIPMENT_CONFIG: TooltipFormatConfig = {
  splitKeywordsRegex: new RegExp(`(?<=[a-zA-Z%\\d\\]])(?<!\\b(?:${EQUIP_DONT_SPLIT})\\b)\\s+(?=(?:${EQUIP_SPLIT_KEYWORDS.join('|')})\\b)`, 'gi'),
  splitPatterns: [
    new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${EQUIP_DONT_SPLIT})\\b)\\s+(?=[+-]\\(?\\d|\\([+-]?\\d)`, 'gi'),
    new RegExp(`(?<!\\b(?:${EQUIP_DONT_SPLIT})\\b)\\s+(?=\\d+% (?:increased|reduced|chance|of|more|less))`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${EQUIP_DONT_SPLIT})\\b)\\s+(?=\\d+ (?:Physical|Fire|Cold|Lightning|Chaos) Damage)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Left ring slot|Right ring slot)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=All Damage)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=\\[)`, 'g'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Withered)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Legacy of Mages)`, 'gi')
  ]
};




// КОНФІГ ДЛЯ ВАЛЮТИ
const CURRENCY_SPLIT_KEYWORDS = ['Removes', 'Augments', 'Reforges', 'Upgrades', 'Corrupts', 'Modifies', 'Desecrates'];
const CURRENCY_DONT_SPLIT = 'with|a|an|the|of|to|and|way|either|or';

export const CURRENCY_CONFIG: TooltipFormatConfig = {
  splitKeywordsRegex: new RegExp(`(?<=[a-zA-Z%\\d\\]])(?<!\\b(?:${CURRENCY_DONT_SPLIT})\\b)\\s+(?=(?:${CURRENCY_SPLIT_KEYWORDS.join('|')})\\b)`, 'gi'),
  splitPatterns: [] 
};



// КОНФІГ ДЛЯ АУГМЕНТІВ
const AUGMENT_SPLIT_KEYWORDS: string[] = [

];

const AUGMENT_DONT_SPLIT = [

].join('|');

export const AUGMENT_CONFIG: TooltipFormatConfig = {
  splitKeywordsRegex: AUGMENT_SPLIT_KEYWORDS.length > 0 
    ? new RegExp(`(?<=[a-zA-Z%\\d\\]])(?<!\\b(?:${AUGMENT_DONT_SPLIT})\\b)\\s+(?=(?:${AUGMENT_SPLIT_KEYWORDS.join('|')})\\b)`, 'gi')
    : undefined,
  splitPatterns: [
    new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${AUGMENT_DONT_SPLIT})\\b)\\s+(?=[+-]\\(?\\d|\\([+-]?\\d)`, 'gi'),
    new RegExp(`(?<!\\b(?:${AUGMENT_DONT_SPLIT})\\b)\\s+(?=\\d+% (?:increased|reduced|chance|of|more|less))`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${AUGMENT_DONT_SPLIT})\\b)\\s+(?=\\d+ (?:Physical|Fire|Cold|Lightning|Chaos) Damage)`, 'gi')
  ]
};




// Пустий конфіг
const Empty_SPLIT_KEYWORDS = [];
const Empty_DONT_SPLIT = '';

export const Empty_CONFIG: TooltipFormatConfig = {
  splitKeywordsRegex: new RegExp(`(?<=[a-zA-Z%\\d\\]])(?<!\\b(?:${Empty_DONT_SPLIT})\\b)\\s+(?=(?:${Empty_SPLIT_KEYWORDS.join('|')})\\b)`, 'gi'),
  splitPatterns: [] 
};


export function getConfigForCategory(categoryId?: string): TooltipFormatConfig {
  if (!categoryId) return EQUIPMENT_CONFIG;
  if (categoryId == 'Currency') return CURRENCY_CONFIG;
  if (categoryId === 'Augment') return AUGMENT_CONFIG;
  return Empty_CONFIG;
}