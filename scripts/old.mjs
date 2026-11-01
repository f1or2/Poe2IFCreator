import fs from 'fs';
import path from 'path';
import * as cheerio from 'cheerio';

// ============================================================================
// КОНФІГУРАЦІЯ ТА КОНСТАНТИ
// ============================================================================

const CONFIG = {
  baseUrl: 'https://poe2db.tw',
  outputPath: path.resolve('./src/data/itemsDb.json'),
  assetsBaseDir: './src/renderer/src/assets/img',
  delays: {
    downloadImage: 300,
    pageRetry: 5000,
    betweenItems: 250,
    betweenTargets: 2500
  },
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept':
      'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': 'https://poe2db.tw/'
  }
};

const CUSTOM_DIMENSIONS = {
  'Head of the King': { width: 2, height: 1 },
  'Breachlord Sac': { width: 2, height: 2 },
  'The Triskelion Reforged': { width: 2, height: 2 },
  'Shattered Triskelion': { width: 2, height: 2 },

  'Urn Relic': { width: 1, height: 2 },
  'Amphora Relic': { width: 1, height: 3 },
  "The Peacemaker's Draught Amphora Relic": { width: 1, height: 3 },
  'Vase Relic': { width: 1, height: 4 },
  'The Desperate Alliance Vase Relic': { width: 1, height: 4 },
  'Seal Relic': { width: 2, height: 1 },
  'The Changing Seasons Seal Relic': { width: 2, height: 1 },
  'Coffer Relic': { width: 2, height: 2 },
  'Tapestry Relic': { width: 3, height: 1 },
  'The Burden of Leadership Tapestry Relic': { width: 3, height: 1 },
  'Incense Relic': { width: 4, height: 1 },
  'The Last Flame Incense Relic': { width: 4, height: 1 },
};

const SCARAB_TIERS = ['rusted', 'polished', 'gilded', 'winged'];

const DISALLOWED_KEYWORDS = [
  'to the goddess',
  'fragment of the',
  'scarab',
  'homogenising',
  'dnt-unused',
  'calamity',
  'of recombination',
  'subtree',
  'sub-tree',
  'artifact',
  'coinage',
  "rogue's marker",
  'huntress',
  'spirit walker',
  'petition splinter',
  'runic splinter',
  'i am boss of tier',
  'monster dropped item',
  'monster slain',
  'unique monster guarantee',
  'stance movement speed',
  'ignore actor scale'
];

const DESC_SELECTORS = [
  '.explicitMod',
  '.implicitMod',
  '.enchantMod',
  '.runeMod',
  '.craftedMod',
  '.stats',
  '.text-augmented',
  '.augmented',
  '.item_format .text-magic',
  '.item_format .magic',
  '.newItemPopup .text-magic',
  '.newItemPopup .magic',
  '.text-unique',
  '.unique',
  '.mod-title'
].join(', ');

// ============================================================================
// УТИЛІТИ ТА ВАЛІДАЦІЯ
// ============================================================================

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getItemDimensions(name) {
  if (CUSTOM_DIMENSIONS[name]) {
    return CUSTOM_DIMENSIONS[name];
  }

  const lower = name.toLowerCase();
  
  if (lower.includes('belt') || lower.includes('obi')) {
    return { width: 2, height: 1 };
  }

  return { width: 1, height: 1 };
}

function isLegacyPoE1Item(name, description = '') {
  const lowerName = name.toLowerCase();
  const lowerDesc = description.toLowerCase();

  if (SCARAB_TIERS.some((tier) => lowerName.startsWith(tier))) {
    return true;
  }

  if (DISALLOWED_KEYWORDS.some((kw) => lowerName.includes(kw))) {
    return true;
  }

  if (
    lowerDesc.includes('area contains an additional') ||
    lowerDesc.includes('area contains 2 additional')
  ) {
    return true;
  }

  if (DISALLOWED_KEYWORDS.some((kw) => lowerDesc.includes(kw))) {
    return true;
  }

  return false;
}

// ============================================================================
// ОБРОБКА ТА ОЧИЩЕННЯ ТЕКСТУ ПІДКАЗОК
// ============================================================================

function formatTooltipDescription(rawDescription) {
  if (!rawDescription) return '';

  let description = rawDescription;

  // 1. Видаляємо назви класів/типів предметів на початку опису
  const classPrefixes = [
    'Stackable Currency',
    'Rings?',
    'Map Fragments?',
    "['’]?s Quest Items",
    'Quest Items',
    'Breachstones?',
    'Wombgifts?',
    'Omens?',
    'Abyssal Eye',
    'Pinnacle Keys?',
    'Congealed Mist',
    'Runes?',
    'Idols?',
    'Soul Cores?',
    'Augments?',
    'Incubators?',
    '(?:Urn |Amphora |Vase |Seal |Coffer |Tapestry |Incense |Sanctum )?Relics?',
    '(?:Time-Lost )?(?:Ruby|Sapphire|Emerald|Diamond) Jewels?',
    'Timeless Jewels?',
    'Jewels?',
    'Trial Coins?',
    'Inscribed Ultimatum',
    'Expedition Logbook'
  ];
  const prefixRegex = new RegExp(`^(?:${classPrefixes.join('|')})\\s*`, 'gi');
  description = description.replace(prefixRegex, '').replace(prefixRegex, '');

  description = description.replace(/\s*Has \d+ Augment Sockets? \(Hidden\)/gi, '');

  // 2. Видаляємо розмір стаку
  description = description.replace(/\b\d+\s*\/\s*\d+\b/g, '');

  // 3. Видаляємо системні інструкції
  description = description
    .replace(/Right click this item[^.]*\.(?:\s*This item is consumed[^.]*\.)?/gi, '')
    .replace(/Place into an allocated[^.]*\.(?:\s*Right click to remove[^.]*\.)?/gi, '')
    .replace(/Place this item on the Relic Altar[^.]*\.?/gi, '')
    .replace(/Shift click to unstack\.?/gi, '')
    .replace(/^(?:\s*---\s*)+/g, '')
    .replace(/(?:\s*---\s*)+$/g, '');

  // Перетворюємо переноси рядків на пробіли
  description = description.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();

  // 4. Прибираємо технічні числа на початку опису
  description = description.replace(/^(?:\d+\s+)+(?=[A-Z])/g, '');

  // 5. Видаляємо дублікати діапазонів
  description = description.replace(
    /(?<!\b(?:Adds|to|by|of|Gain|Deals|with|from|between|per|Prefix:|Suffix:)\s)\s+[+-]?\(\d+[—–-]\d+\)(?!\s*(?:%|to\b))(?:\s+[+-]?\(\d+[—–-]\d+\)(?!\s*(?:%|to\b)))*/gi,
    ''
  );

  // 6. Видаляємо дублікати одиничних чисел
  description = description.replace(/(\+\d+)%\s+([^+]+?)\s+\1\b/g, '$1% $2');
  description = description.replace(
    /(?<=\b(?:modifiers|resistances|damage|life|mana|speed|armour|evasion|shield|attacks|spells|skills|socket|sockets|allies|enemies|presence))\s+[+-]?\d+$/i,
    ''
  );

  return description.replace(/\s+/g, ' ').trim();
}

function extractFallbackDescription($h) {
  return $h('span[style*="color"], span.magic, span.text-magic')
    .not(':contains("Stack Size")')
    .first()
    .text()
    .replace(/\s+/g, ' ')
    .trim();
}

// ============================================================================
// КОНФІГУРАЦІЯ ЦІЛЕЙ (SCRAPE TARGETS)
// ============================================================================

const SCRAPE_TARGETS = [
  //==========================
  //        Currency
  //==========================
  {
    url: '/us/Stackable_Currency',
    categoryId: 'Currency',
    folder: 'currency',
    getGroup: (name) => {
      const lower = name.toLowerCase();
      if (lower.includes('shard')) return 'Shards';
      if (lower.includes('essence')) return false;
      if (lower.includes('catalyst') || lower.includes('breach')) return 'Breach';
      if (
        lower.includes('artifact') ||
        lower.includes('coinage') ||
        lower.includes('crest of the') ||
        lower.includes('runic') ||
        lower.includes('alloy') ||
        lower.includes('flux') ||
        lower.includes('verisium')||
        lower.includes('triskelion') ||
        lower.includes(' ore')
      ) return 'Expedition';
      if (
        lower.includes('liquid') ||
        lower.includes('distillation') ||
        lower.includes('delirium') ||
        lower.includes('simulacrum')
      ) return 'Delirium';
      if (
        lower.includes('infuser') ||
        lower.includes('sacrifice') ||
        lower.includes('corruption') ||
        lower.includes('destabiliser') ||
        lower.includes('architect') ||
        lower.includes('cultivation') ||
        lower.includes('extraction')
      ) return 'Temple';
      if (
        lower.includes('ritual') ||
        lower.includes('petition')
      ) return 'Ritual';
      if (
        lower.includes('jawbone') ||
        lower.includes('rib') ||
        lower.includes('collarbone') ||
        lower.includes('preserved')
      ) return 'Abyssal';
      if (
        lower === 'gold' ||
        lower.includes('packet') ||
        lower.includes('key')
      ) return 'Special';
      return 'Basic';
    }
  },
  /*
  //==============================
  //        Expedition Logbook
  //==============================
  {
    url: '/us/Expedition_Logbook',
    categoryId: 'Expedition Logbook',
    folder: 'expedition_logbook',
    filterItem: (name) => {
      return name.trim().toLowerCase() === 'expedition logbook';
    },
    getGroup: () => 'Expedition'
  },

  //==============================
  //        Fragments
  //==============================
  {
    url: '/us/Map_Fragments',
    categoryId: 'Map Fragments',
    folder: 'mapFragments',
    getGroup: (name) => {
      const lower = name.toLowerCase();
      if (lower.includes('breachlord')) return 'Breach';
      if (lower.includes('king')) return 'Ritual';
      if (lower.includes('kulemak')) return 'Abyssal';
      if (lower.includes('simulacrum') || lower.includes('raven')) return 'Delirium';
      if (lower.includes('triskelion')) return 'Expedition';
      if (lower.includes(' fate')) return 'Ultimatum'
      return 'Base';
    }
  },

  //==============================
  //        Pinnacle Keys
  //==============================
  
  {
    url: '/us/Pinnacle_Keys',
    categoryId: 'Pinnacle Keys',
    folder: 'pinnacleKeys',
    getGroup: (name) => {
      const lower = name.toLowerCase();
      if (lower.includes('Crisis')) return 'The Arbiter of Ash';
      if (lower.includes('Origin')) return 'The Arbiter of Divinity';
      if (lower.includes('call of the shadow')) return 'Ritual';
      return 'Pinnacle Keys';
    }
  },

  //===============================
  //        Breachstone
  //===============================
  {
    url: '/us/Breachstone',
    categoryId: 'Breachstone',
    folder: 'breachstone',
    getGroup: () => 'Breach',
    filterItem: (name) => name.trim().toLowerCase() === 'breachstone'
  },

  //==============================
  //        Wombgifts
  //==============================
  {
    url: '/us/Wombgifts',
    categoryId: 'Wombgifts',
    folder: 'wombgifts',
    getGroup: () => 'Breach'
  },

  //==============================
  //        Omen
  //==============================
  
  {
    url: '/us/Omen',
    categoryId: 'Omen',
    folder: 'omens',
    filterItem: (name) => {
      const lower = name.toLowerCase();
      return !lower.includes('homogenising');
    },
    getGroup: (name, description = '') => {
      const lowerName = name.toLowerCase();
      const lowerDesc = description.toLowerCase();

      if (lowerDesc.includes('desecrat') || lowerName.includes('abyssal')) {
        return 'Abyssal';
      }
      if (lowerName.includes('saga')) {
        return 'Expedition';
      }
      return 'Ritual';
    }
  },

  //==============================
  //        Augment
  //==============================
  {
    url: '/us/Augment',
    categoryId: 'Augment',
    folder: 'augments',
    filterItem: (name = '') => {
      const lower = name.toLowerCase();

      // Відсікаємо сфери для роботи з гніздами та есенції
      if (
        lower.includes('artificer') ||
        lower.includes('extraction') ||
        lower.includes('essence') ||
        lower.includes('darkness enthroned fine belt')
      ) {
        return false;
      }

      return true;
    },
    getGroup: (name = '') => {
      const lowerName = name.toLowerCase();

      if (lowerName.includes('gaze')) return 'Abyssal';
      if (lowerName.includes('idol')) return 'Idol';
      if (lowerName.includes('soul core')) return 'Soul Core';
      if (
        lowerName.includes('thesis') ||
        lowerName.includes('emergent') ||
        lowerName.includes('carved')
      ) {
        return 'Ancient Augment';
      }
      if (lowerName.includes('raven')) return 'Delirium';

      const expeditionKeywords = [
        'aldur', 'legacy', 'serle', 'cadigan', 'astrid',
        'uhtred', 'kolr', 'vorana', 'thrud', 'medved', 'katla',
        'alloy', 'runic'
      ];

      if (expeditionKeywords.some((kw) => lowerName.includes(kw))) {
        return 'Expedition';
      }
      return 'Rune';
    }
  },

  //==============================
  //        Ultimatum
  //==============================
{
    url: '/us/The_Trial_of_Chaos',
    categoryId: 'Map',
    folder: 'map',
    filterItem: (name = '') => {
      return name.trim().toLowerCase() === 'inscribed ultimatum';
    },
    getGroup: () => 'Ultimatum'
  },

  //==============================
  //        Essence
  //==============================
{
    url: '/us/Essence',
    categoryId: 'Currency',
    folder: 'essence',
    filterItem: (name = '') => {
      const lower = name.trim().toLowerCase();
      if (lower.includes('alloy') || lower.includes('omen') || lower.includes('vaal orb')) {
        return false;
      }
      return true;
    },
    getGroup: () => 'Essence'
  },
*/
  //==============================
  //        Sekhema
  //==============================
{
    url: '/us/Trial_of_the_Sekhemas',
    categoryId: 'Sekhema',
    folder: 'sekhema',
    filterItem: (name = '') => {
      const lower = name.trim().toLowerCase();
      const BANWORDS = ['grand', 'against the darkness', 'sandstorm', 'temporalis'];

      if (BANWORDS.some((word) => lower.includes(word))) return false;

      return (
        lower.includes('sapphire') ||
        lower.includes('ruby') ||
        lower.includes('emerald') ||
        lower.includes('diamond') ||
        lower.includes('barya') ||
        lower.includes('relic')
      );
    },
    getGroup: (name = '') => {
      const lowerName = name.toLowerCase();

      if (lowerName.includes('sapphire') || lowerName.includes('ruby') || lowerName.includes('emerald') || lowerName.includes('diamond')) {
        return 'Jewel';
      }
      if (lowerName.includes('barya')) return 'Map';
      if (lowerName.includes('relic') && !lowerName.includes('the')) return 'Relic';
      if (lowerName.includes('the')) return 'Unique Relic';
      
      return 'Sekhemas';
    }
},/*
  //==============================
  //        Temple
  //==============================
{
    url: '/us/Atziris_Temple',
    folder: 'temple', 
    filterItem: (name = '') => {
      const lower = name.trim().toLowerCase();
      return lower.includes('thesis') || lower.includes('siphoner');
    },
    getCategoryId: (name = '') => {
      const lower = name.trim().toLowerCase();
      if (lower.includes('thesis')) return 'Augment';
      if (lower.includes('siphoner')) return 'Incubator';
      return 'Augment';
    },
    getGroup: () => 'Temple'
},

  //==============================
  //        Lineage
  //==============================
{
    categoryId: 'Lineage',
    url: '/us/Lineage',
    folder: 'lineage',
    getGroup: () => 'Lineage'
},

  //============================
  //        Amulets
  //=============================
  {
    url: '/us/Amulets',
    categoryId: 'Amulet',
    folder: 'amulets',
    
    filterItem: (name) => {
      const lower = name.toLowerCase();
      if (!lower.includes('amulet') && !lower.includes('chain')) {
        return false; 
      }
      return true;
    },

    getGroup: (name, description, isUnique) => {
      if (isUnique) return 'Unique';

      const lower = name.toLowerCase();
      if (
        lower.includes('lament') ||
        lower.includes('portent') ||
        lower.includes('absent') 
      ) {
        return 'Breach';
      }
      
      return 'Base';
    }
  },

  //============================
  //        Rings
  //=============================
  {
    url: '/us/Rings',
    categoryId: 'Ring',
    folder: 'rings',
    
    filterItem: (name) => {
      const lower = name.toLowerCase();
      
      const isBreach = 
        lower.includes('breach') ||
        lower.includes('oneiric') ||
        lower.includes('mnemonic') ||
        lower.includes('biostatic') ||
        (lower.includes('grasping') && !lower.includes('pearl')) ||
        lower.includes('kinetic') ||
        lower.includes('vitalic');


      return lower.includes('ring') || lower.includes('hoop') || lower.includes('signet')  || isBreach;
    },

    getGroup: (name, description, isUnique) => {
      if (isUnique) return 'Unique';

      const lower = name.toLowerCase();
      if (
        lower.includes('breach') ||
        lower.includes('oneiric') ||
        lower.includes('mnemonic') ||
        lower.includes('biostatic') ||
        (lower.includes('grasping') && !lower.includes('pearl')) ||
        lower.includes('kinetic') ||
        lower.includes('vitalic')
      ) {
        return 'Breach';
      }
      return 'Base';
    }
  },

  //============================
  //        Belts
  //=============================
  {
    url: '/us/Belts',
    categoryId: 'Belt',
    folder: 'belts',
    
    filterItem: (name) => {
      const lower = name.toLowerCase();
      if (!lower.includes('belt') && !lower.includes('obi')) {
        return false; 
      }
      return true;
    },

    getGroup: (name, description, isUnique) => {
      if (isUnique) return 'Unique';

      const lower = name.toLowerCase();
      if (
        lower.includes('stalking') ||
        lower.includes('invoking') ||
        lower.includes('forking') ||
        lower.includes('sinew')
      ) {
        return 'Breach';
      }
      
      return 'Base';
    }
  },

  //============================
  //        Helmets
  //=============================
  {
    url: '/us/Helmets',
    categoryId: 'Helmet',
    folder: 'helmets',

    getGroup: (name, description, isUnique) => {
      if (isUnique) return 'Unique';     
      return 'Base';
    }
  },*/
];

// ===============================================
//        МЕРЕЖЕВІ ЗАПИТИ ТА АСЕТИ
// ===============================================

async function downloadImage(url, itemName, subFolder) {
  const safeName = itemName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  const fileName = `${safeName}.webp`;

  const dirPath = path.resolve(path.join(CONFIG.assetsBaseDir, subFolder));
  fs.mkdirSync(dirPath, { recursive: true });

  const filePath = path.join(dirPath, fileName);
  const localDbPath = `assets/img/${subFolder}/${fileName}`;

  if (fs.existsSync(filePath)) {
    return localDbPath;
  }

  try {
    const response = await fetch(url, { headers: CONFIG.headers });

    if (!response.ok) {
      console.warn(`\nПомилка завантаження для: ${itemName} (${response.status})`);
      return '';
    }

    const arrayBuffer = await response.arrayBuffer();
    fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
    await sleep(CONFIG.delays.downloadImage);
    return localDbPath;
  } catch (err) {
    console.warn(`\nПомилка мережі при завантаженні ${itemName}:`, err.message);
    return '';
  }
}

async function fetchPage(urlPath, retries = 3) {
  const fullUrl = `${CONFIG.baseUrl}${urlPath}`;
  console.log(`Завантаження: ${fullUrl}...`);

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(fullUrl, {
        headers: CONFIG.headers,
        signal: AbortSignal.timeout(10000)
      });

      if (response.ok) {
        return cheerio.load(await response.text());
      }

      console.warn(`[Спроба ${attempt}/${retries}] HTTP статус ${response.status} на ${fullUrl}`);
    } catch (err) {
      console.warn(`[Спроба ${attempt}/${retries}] Збій запиту: ${err.message}`);
    }

    if (attempt < retries) {
      const delay = attempt * CONFIG.delays.pageRetry;
      console.log(`Очікування ${delay / 1000}с перед наступною спробою...`);
      await sleep(delay);
    }
  }

  throw new Error(`Не вдалося завантажити сторінку ${fullUrl} після ${retries} спроб.`);
}

async function fetchItemTooltip(hoverUrl, name) {
  if (!hoverUrl) return null;

  try {
    const fullHoverUrl = hoverUrl.startsWith('http')
      ? hoverUrl
      : `${CONFIG.baseUrl}${hoverUrl.startsWith('/') ? '' : '/'}${hoverUrl}`;

    const response = await fetch(fullHoverUrl, {
      headers: CONFIG.headers,
      signal: AbortSignal.timeout(7000)
    });

    if (!response.ok) return null;

    const html = await response.text();
    const $h = cheerio.load(html);

    const tooltipImg =
      $h('.itemboximage img, .item_format img, .icon img').first().attr('src') ||$h('img[src*="item/"]').first().attr('src') ||
      '';

    $h('.d-none, [style*="display:none"], [style*="display: none"]').remove();
    const isUniqueItem = $h('.unique, .text-unique, [class*="unique" i], [style*="#af6025"], [style*="rgb(175, 96, 37)"]').length > 0;
    const descCandidates = $h(DESC_SELECTORS);
    const descList = [];

    descCandidates.each((_, el) => {
      if ($h(el).parents(DESC_SELECTORS).length > 0) return;

      const $el = $h(el).clone();$el.find('br').replaceWith(' ');

      const text = $el.text().replace(/\s+/g, ' ').trim();
      const lowerText = text.toLowerCase();

      if (
        text &&
        !lowerText.includes('stack size') &&
        !lowerText.includes('requires') &&
        !lowerText.includes('item class')
      ) {
        if (!descList.includes(text)) {
          descList.push(text);
        }
      }
    });

    let description = descList.join('\n').trim();

    if (!description) {
      description = extractFallbackDescription($h);
    }

    description = formatTooltipDescription(description);

    const instructions = $h('i, em, .text-muted i, .instruction, .flavourText, .descrText')
      .first()
      .text()
      .replace(/\s+/g, ' ')
      .trim();

    return {
      description: description || undefined,
      instructions: instructions || undefined,
      fallbackIcon: tooltipImg || undefined,
      isUnique: isUniqueItem 
    };
  } catch {
    return null;
  }
}

// ===============================================
//        Фільтрація співпадінь
// ===============================================

function mergeVariations(existingText, newText) {
  if (!existingText) return newText;
  if (existingText === newText || existingText.includes(newText)) return existingText;

  const separator = '\n 🔹 ';
  
  // 1. Відновлюємо всі існуючі рядки
  let allStrings = [];
  if (existingText.includes(separator)) {
    const parts = existingText.split(separator);
    const prefix = parts[0].trim();
  
    for (let i = 1; i < parts.length; i++) {
      allStrings.push((prefix + ' ' + parts[i]).replace(/\s+/g, ' '));
    }
  } else {
    allStrings.push(existingText);
  }
  
  allStrings.push(newText);
  // Прибираємо дублікати
  allStrings = [...new Set(allStrings)];

  // 2. Шукаємо загальний префікс для всіх зібраних рядків
  let commonPrefix = allStrings[0];
  for (let i = 1; i < allStrings.length; i++) {
    let j = 0;
    const minLen = Math.min(commonPrefix.length, allStrings[i].length);
    while (j < minLen && commonPrefix[j] === allStrings[i][j]) {
      j++;
    }
    commonPrefix = commonPrefix.substring(0, j);
  }

  // 3. Розумний відкат (щоб не різати слова)
  let isWordBroken = false;
  for (const str of allStrings) {
    if (str.length > commonPrefix.length) {
      const lastChar = commonPrefix[commonPrefix.length - 1] || '';
      const nextChar = str[commonPrefix.length];
      // Якщо з обох боків розриву букви/цифри — ми розірвали слово навпіл
      if (/[a-zA-Z0-9]/.test(lastChar) && /[a-zA-Z0-9]/.test(nextChar)) {
        isWordBroken = true;
        break;
      }
    }
  }

  if (isWordBroken) {
    const lastSpace = commonPrefix.lastIndexOf(' ');
    if (lastSpace !== -1) {
      commonPrefix = commonPrefix.substring(0, lastSpace + 1);
    }
  }

  // 4. Захист дужок: якщо ми розрізали текст всередині "[...]" або "(...)" 
  // відкочуємось до початку дужки
  const bracketMatch = commonPrefix.match(/^(.*?)(\s*[\[\(][^\]\)]*)$/);
  if (bracketMatch) {
    commonPrefix = bracketMatch[1];
  }

  // 5. Збираємо унікальні хвости
  const uniqueEnds = allStrings
    .map(str => str.substring(commonPrefix.length).trim())
    // Відкидаємо порожні рядки та випадкові HTML-артефакти
    .filter(str => str.length > 0 && str !== 'a' && str !== 'an'); 

  if (uniqueEnds.length === 0) return commonPrefix.trim();
  
  return `${commonPrefix.trim()}\n 🔹 ${uniqueEnds.join('\n 🔹 ')}`;
}

function resolveImageSource($el, tooltipData) {
  let $img =$el.find('img').first();

  if (!$img.length) {
    const prevEl = $el.prev('a');
    if (prevEl.length) $img = prevEl.find('img').first();
  }
  if (!$img.length) {
    const $cell =$el.closest('td');
    if ($cell.length) $img =$cell.find('img').first();
  }
  if (!$img.length) {
    const $row =$el.closest('tr');
    if ($row.length) $img =$row.find('img').first();
  }
  if (!$img.length) {
    const $col =$el.closest('.col, .d-flex');
    if ($col.length) $img =$col.find('img').first();
  }

  let imgSrc =
    $img.attr('src') ||
    $img.attr('data-src') ||
    $img.attr('data-lazy-src') ||
    '';

if ((!imgSrc || /site|logo/i.test(imgSrc)) && tooltipData?.fallbackIcon) {
    imgSrc = tooltipData.fallbackIcon;
  }

  return imgSrc;
}

async function fetchItemPageImage(itemHref, itemName) {
  try {
    const urlPath = itemHref || `/us/${encodeURIComponent(itemName.replace(/\s+/g, '_'))}`;
    const fullUrl = urlPath.startsWith('http')
      ? urlPath
      : `${CONFIG.baseUrl}${urlPath.startsWith('/') ? '' : '/'}${urlPath}`;

    const response = await fetch(fullUrl, {
      headers: CONFIG.headers,
      signal: AbortSignal.timeout(5000)
    });

    if (!response.ok) return '';

    const html = await response.text();
    const $p = cheerio.load(html);

    const imgSrc =
      $p('.itemboximage img').first().attr('src') ||
      $p('.newItemPopup img').first().attr('src') ||
      $p('img[src*="2DItems"]').first().attr('src') ||
      '';

    return imgSrc;
  } catch {
    return '';
  }
}

// ============================================================================
// ГОЛОВНИЙ ЦИКЛ ПАРСИНГУ
// ============================================================================

async function scrapeItemClass({ url, categoryId, folder, getGroup, filterItem, getCategoryId }) {
  const items = [];
  const targetDir = path.resolve(path.join(CONFIG.assetsBaseDir, folder));
  fs.mkdirSync(targetDir, { recursive: true });

  const $ = await fetchPage(url);

  // Знаходимо посилання на предмети, відсікаючи пасивні вміння та KeywordPopups
  const rawLinks = $('a[data-hover]')
    .not('.KeywordPopups')
    .filter((_, el) => {
      const hover = $(el).attr('data-hover') || '';
      const href = $(el).attr('href') || '';
      const text = $(el).text().trim();

      const isPassive = /passivetree|passiveskill|subtree|keystone|notable/i.test(hover + href);
      if (isPassive) return false;

      const isTargetItem =
        hover.includes('BaseItemTypes') ||
        hover.includes('Omen') ||
        href.includes('Omen_') ||
        href.includes('/us/');

      return text.length > 0 && isTargetItem;
    })
    .toArray();

  const seenUrls = new Set();
  const itemLinks = rawLinks.filter((el) => {
    const hover = $(el).attr('data-hover') || $(el).attr('href') || '';
    if (!hover || seenUrls.has(hover)) return false;
    seenUrls.add(hover);
    return true;
  });

  console.log(`Знайдено цільових посилань: ${itemLinks.length}`);
  let processedCount = 0;

  for (const el of itemLinks) {
    const $el =$(el);
    let name = $el.text().trim();

    if (!name) continue;
    name = name.split('\n')[0].replace(/Stack Size.*$/i, '').trim();

    if (filterItem && !filterItem(name)) continue;
    if (isLegacyPoE1Item(name)) continue;

    const hoverUrl = $el.attr('data-hover') || '';
    processedCount++;
    const logTag = typeof categoryId === 'function' ? 'Dynamic' : categoryId;
    process.stdout.write(
      `\r[${logTag}] Обробка (${processedCount}/${itemLinks.length}): ${name}...      `
    );

    let tooltipData = await fetchItemTooltip(hoverUrl, name);
    await sleep(CONFIG.delays.betweenItems);

    // Fallback опису
    if (!tooltipData?.description) {
      const $card =$el.closest('.col, tr, .d-flex');
      if ($card.length) {
        const $mods =$card.find('.explicitMod, .implicitMod, .stats, .descrText');
        if ($mods.length) {
          const lines = [];
          $mods.each((_, elem) => {
            const clone = $(elem).clone();
            clone.find('br').replaceWith(' ');
            const txt = clone.text().replace(/\s+/g, ' ').trim();
            if (txt && txt.length > 3 && !lines.includes(txt)) lines.push(txt);
          });

          if (lines.length > 0) {
            const inlineText = formatTooltipDescription(lines.join('\n'));
            if (inlineText && inlineText.length > 5) {
              tooltipData = tooltipData || {};
              tooltipData.description = inlineText;
            }
          }
        }
      }
    }

    if (isLegacyPoE1Item(name, tooltipData?.description)) continue;

const existingItem = items.find((i) => i.id === name);
    if (existingItem) {
      if (tooltipData?.description) {
        const currentDesc = existingItem.tooltip?.description || '';
        
        // Використовуємо наш розумний алгоритм злиття
        existingItem.tooltip = existingItem.tooltip || {};
        existingItem.tooltip.description = mergeVariations(currentDesc, tooltipData.description);
      }
      continue;
    }

let imgSrc = resolveImageSource($el, tooltipData);

    // 1. ФІЛЬТР: Якщо знайдена картинка є іконкою навички, відкидаємо її
    if (imgSrc && /SkillIcons|SpellIcons/i.test(imgSrc)) {
      imgSrc = null; 
    }

    if (!imgSrc || /site|logo/i.test(imgSrc)) {
      const itemHref = $el.attr('href') || '';
      imgSrc = await fetchItemPageImage(itemHref, name);
      await sleep(CONFIG.delays.betweenItems);
    }

    // 2. ЖОРСТКИЙ ФОЛБЕК: Якщо після всіх спроб це все ще іконка навички, 
    // шукаємо першу правильну картинку безпосередньо поруч із посиланням на предмет
    if (imgSrc && /SkillIcons|SpellIcons/i.test(imgSrc)) {
      const $container = $el.closest('tr, .col, .d-flex, td');
      const fallbackImg = $container.find('img:not([src*="SkillIcons"]):not([src*="SpellIcons"])').first().attr('src');
      if (fallbackImg) {
        imgSrc = fallbackImg;
      }
    }

    let localPath = '';

    if (imgSrc && !/site|logo/i.test(imgSrc)) {
      const remoteIconUrl = imgSrc.startsWith('http')
        ? imgSrc
        : `${CONFIG.baseUrl}${imgSrc.startsWith('/') ? '' : '/'}${imgSrc}`;

      localPath = await downloadImage(remoteIconUrl, name, folder);
    }

    const { width, height } = getItemDimensions(name);
    const hasTooltip = Boolean(tooltipData && (tooltipData.description || tooltipData.instructions));

    const resolvedCategoryId = typeof getCategoryId === 'function'
      ? getCategoryId(name)
      : typeof categoryId === 'function'
        ? categoryId(name)
        : categoryId;

    // =========================================================
    // ТОТАЛЬНА ПЕРЕВІРКА НА УНІКАЛЬНІСТЬ (Броня проти poe2db)
    // =========================================================
    
    // 1. Перевірка самого посилання
    const elClass = ($el.attr('class') || '').toLowerCase();
    const elStyle = ($el.attr('style') || '').toLowerCase();
    const isLinkUnique = elClass.includes('unique') || elStyle.includes('#af6025') || elStyle.includes('rgb(175, 96, 37)');

    // 2. Перевірка колонки (якщо предмет лежить у стовпці "Unique Versions")
    let isColumnUnique = false;
    const $td =$el.closest('td');
    const $table =$el.closest('table');
    if ($td.length &&$table.length) {
      const colIndex = $td.index();
      const colHeader = $table.find('thead th, th').eq(colIndex).text().toLowerCase();
      if (colHeader.includes('unique')) {
        isColumnUnique = true;
      }
    }

    // 3. Перевірка заголовка таблиці (якщо таблиця називається "Unique Rings")
    let isTableUnique = false;
    if ($table.length) {
      const prevTitle = $table.prevAll('h2, h3, h4, h5, .title').first().text().toLowerCase();
      if (prevTitle.includes('unique')) {
        isTableUnique = true;
      }
    }

    // 4. Комбінуємо всі методи (включаючи тултіп з fetchItemTooltip)
    const isUnique = isLinkUnique || isColumnUnique || isTableUnique || (tooltipData && tooltipData.isUnique) || false;

    // =========================================================

    items.push({
      id: name,
      name: name,
      categoryId: resolvedCategoryId,
      group: getGroup ? getGroup(name, tooltipData?.description, isUnique) : 'Basic',
      iconUrl: localPath,
      width: width,
      height: height,
      tooltip: hasTooltip
        ? {
            description: tooltipData.description,
            instructions: tooltipData.instructions
          }
        : undefined
    });
  }

  console.log(`\n[${categoryId}] Успішно опрацьовано предметів: ${items.length}`);
  return items;
}

// ============================================================================
// ТОЧКА ВХОДУ (RUN)
// ============================================================================

async function run() {
  try {
    let existingItems = [];

    if (fs.existsSync(CONFIG.outputPath)) {
      const fileContent = fs.readFileSync(CONFIG.outputPath, 'utf-8').trim();
      if (fileContent.length > 0) {
        try {
          existingItems = JSON.parse(fileContent);
        } catch {
          console.warn('⚠️ itemsDb.json містить некоректний JSON. Починаємо з чистого аркуша.');
          existingItems = [];
        }
      }
    }

    const filteredExisting = existingItems
      .filter((item) => !isLegacyPoE1Item(item.name, item.tooltip?.description))
      .map((item) => {
        if (item.tooltip?.description) {
          const cleanDesc = formatTooltipDescription(item.tooltip.description);
          if (cleanDesc) {
            item.tooltip.description = cleanDesc;
          } else {
            delete item.tooltip.description;
          }
        }
        if (item.tooltip && !item.tooltip.description && !item.tooltip.instructions) {
          delete item.tooltip;
        }
        return item;
      });

    const itemsMap = new Map(filteredExisting.map((item) => [item.id, item]));

    for (const target of SCRAPE_TARGETS) {
      const targetItems = await scrapeItemClass(target);
      for (const item of targetItems) {
        itemsMap.set(item.id, item);
      }
      await sleep(CONFIG.delays.betweenTargets);
    }

    const allItems = Array.from(itemsMap.values());

    fs.mkdirSync(path.dirname(CONFIG.outputPath), { recursive: true });
    fs.writeFileSync(CONFIG.outputPath, JSON.stringify(allItems, null, 2), 'utf-8');

    console.log(`\nВсього збережено: ${allItems.length} предметів у ${CONFIG.outputPath}`);
  } catch (error) {
    console.error('Помилка парсингу:', error);
  }
}

run();