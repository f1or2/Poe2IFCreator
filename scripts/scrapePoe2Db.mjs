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
    betweenItems: 500,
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
  'spirit walker'
];

const DESC_SELECTORS = [
  '.explicitMod',
  '.implicitMod',
  '.stats',
  '.item_format .text-magic',
  '.item_format .magic',
  '.property',
  '.descrText',
  '.text-default',
  '.text-normal',
  '.text-unique',
  '.unique',
  '.text-white',
  'a.unique',
  '.mod-title',
  'character: huntress'
].join(', ');

// ============================================================================
// УТИЛІТИ ТА ВАЛІДАЦІЯ
// ============================================================================

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getItemDimensions(name) {
  return CUSTOM_DIMENSIONS[name] || { width: 1, height: 1 };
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

  // Очищення сміття на початку та в кінці
  description = description
    .replace(/^Stackable Currency\s*/gi, '')
    .replace(/^Rings\s*/gi, '')
    .replace(/^Map Fragments?\s*/gi, '')
    .replace(/^['’]?s Quest Items\s*/gi, '')
    .replace(/^Quest Items\s*/gi, '')
    .replace(/^Breachstones?\s*/gi, '')
    .replace(/^Wombgifts\s*/gi, '')
    .replace(/^Omen\s*/gi, '')
    .replace(/^Abyssal Eye\s*/gi, '')
    .replace(/^Pinnacle Keys\s*/gi, '')
    .replace(/^(?:\s*---\s*)+/g, '')
    .replace(/(?:\s*---\s*)+$/g, '');

  // Перетворюємо ВСІ переноси рядків на пробіли та стискаємо подвійні пробіли
  return description.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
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
/*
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
  

  //============================
  //        Rings
  //=============================
  {
    url: '/us/Rings',
    categoryId: 'Ring',
    folder: 'rings',
    getGroup: (name) => {
      const lower = name.toLowerCase();
      if (
        lower.includes('breach') ||
        lower.includes('oneiric') ||
        lower.includes('mnemonic') ||
        lower.includes('biostatic') ||
        lower.includes('grasping') ||
        lower.includes('kinetic') ||
        lower.includes('vitalic')
      ) {
        return 'Breach';
      }
      return 'Base';
    }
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

      // Відсікаємо сфери для роботи з гніздами та есенції, якщо вони парсяться у Currency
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
      if (lower.includes('alloy')) {
        return false;
      }
      if (lower.includes('omen')) {
        return false;
      }
      if (lower.includes('vaal orb')) {
        return false;
      }
      return true;
    },
    getGroup: () => 'Essence'
  },
*/
{
    url: '/us/Trial_of_the_Sekhemas',
    categoryId: 'Sekhema',
    folder: 'sekhema',
    filterItem: (name = '') => {
      const lower = name.trim().toLowerCase();

      // Банворди для відсікання унікальних предметів
      const BANWORDS = [
        'grand',                  
        'against the darkness',   
        'sandstorm',              
        'temporalis',                              
      ];

      // Якщо назва містить будь-який банворд — відкидаємо
      if (BANWORDS.some((word) => lower.includes(word))) {
        return false;
      }

      // Залишаємо тільки потрібні типи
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

      if (
        lowerName.includes('sapphire') ||
        lowerName.includes('ruby') ||
        lowerName.includes('emerald') ||
        lowerName.includes('diamond')
      ) {
        return 'Jewel';
      }

      if (lowerName.includes('barya')) {
        return 'Map';
      }

      if (lowerName.includes('relic') && !lowerName.includes('the')) {
        return 'Relic';
      }

      if (lowerName.includes('the')) {
        return 'Unique Relic';
      }
      return 'Sekhemas';
    }
  },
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

async function fetchItemTooltip(hoverUrl) {
  if (!hoverUrl) return null;

  try {
    const fullHoverUrl = hoverUrl.startsWith('http')
      ? hoverUrl
      : `${CONFIG.baseUrl}${hoverUrl.startsWith('/') ? '' : '/'}${hoverUrl}`;

    const response = await fetch(fullHoverUrl, {
      headers: CONFIG.headers,
      signal: AbortSignal.timeout(5000)
    });

    if (!response.ok) return null;

    const html = await response.text();
    const $h = cheerio.load(html);

    const tooltipImg =
      $h('.itemboximage img, .item_format img, .icon img').first().attr('src') ||
      $h('img[src*="item/"]').first().attr('src') ||
      '';

    const descCandidates = $h(DESC_SELECTORS);
    const descList = [];

    descCandidates.each((_, el) => {
      const $el = $h(el).clone();
      $el.find('br').replaceWith(' ');

      const text = $el.text().replace(/\s+/g, ' ').trim();
      const lowerText = text.toLowerCase();
      const isClassHeader = /^(Omen|Stackable Currency|Currency|Quest Items?|Map Fragments?)$/i.test(text);

      if (
        text &&
        !isClassHeader &&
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

    const instructions = $h('i, em, .text-muted i, .instruction, .flavourText')
      .text()
      .replace(/\s+/g, ' ')
      .trim();

    return {
      description: description || undefined,
      instructions: instructions || undefined,
      fallbackIcon: tooltipImg || undefined
    };
  } catch (err) {
    return null;
  }
}

function resolveImageSource($el, tooltipData) {
  let $img = $el.find('img').first();

  if (!$img.length) {
    const prevEl = $el.prev('a');
    if (prevEl.length) $img = prevEl.find('img').first();
  }
  if (!$img.length) {
    const $cell = $el.closest('td');
    if ($cell.length) $img = $cell.find('img').first();
  }
  if (!$img.length) {
    const $row = $el.closest('tr');
    if ($row.length) $img = $row.find('img').first();
  }
  if (!$img.length) {
    const $col = $el.closest('.col, .d-flex');
    if ($col.length) $img = $col.find('img').first();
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

    // Забираємо картинку з .itemboximage img, як на скріншоті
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

async function scrapeItemClass({ url, categoryId, folder, getGroup, filterItem }) {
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

      // Відсікаємо пасивні ноди атласу за URL
      const isPassive = /passivetree|passiveskill|subtree|keystone|notable/i.test(hover + href);
      if (isPassive) return false;

      // Приймаємо цільові предмети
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
    const $el = $(el);
    let name = $el.text().trim();

    if (!name) continue;
    name = name.split('\n')[0].replace(/Stack Size.*$/i, '').trim();

    if (filterItem && !filterItem(name)) {
      continue;
    }

    if (isLegacyPoE1Item(name)) continue;

    const hoverUrl = $el.attr('data-hover') || '';
    processedCount++;
    process.stdout.write(
      `\r[${categoryId}] Обробка (${processedCount}/${itemLinks.length}): ${name}...      `
    );

    let tooltipData = await fetchItemTooltip(hoverUrl);
    await sleep(CONFIG.delays.betweenItems);

    // Fallback: якщо запит hover не дав опису, беремо його з батьківської картки
    if (!tooltipData?.description) {
      const $card = $el.closest('.col, tr, .d-flex');
      if ($card.length) {
        const $mods = $card.find('.explicitMod, .implicitMod, .stats, .descrText');
        if ($mods.length) {
          const lines = [];
          $mods.each((_, elem) => {
            const clone = $(elem).clone();
            clone.find('br').replaceWith(' ');
            const txt = clone.text().replace(/\s+/g, ' ').trim();
            if (txt && txt.length > 3 && !lines.includes(txt)) {
              lines.push(txt);
            }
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

    // Перевірка назви та опису на пасивні ноди / спадщину PoE 1
    if (isLegacyPoE1Item(name, tooltipData?.description)) continue;

    const existingItem = items.find((i) => i.id === name);
    if (existingItem) {
      if (tooltipData?.description) {
        const currentDesc = existingItem.tooltip?.description || '';
        if (!currentDesc.includes(tooltipData.description)) {
          existingItem.tooltip = existingItem.tooltip || {};
          existingItem.tooltip.description = currentDesc
            ? `${currentDesc}\n\n${tooltipData.description}`
            : tooltipData.description;
        }
      }
      continue;
    }

let imgSrc = resolveImageSource($el, tooltipData);

    // Якщо іконку не знайдено — відкриваємо сторінку самого предмета
    if (!imgSrc || /site|logo/i.test(imgSrc)) {
      const itemHref = $el.attr('href') || '';
      imgSrc = await fetchItemPageImage(itemHref, name);
      await sleep(CONFIG.delays.betweenItems);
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

    items.push({
      id: name,
      name: name,
      categoryId: categoryId,
      group: getGroup ? getGroup(name, tooltipData?.description) : 'Basic',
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

    // Очищаємо завантажені раніше пасивні ноди атласу з поточної пам'яті бази
    const filteredExisting = existingItems.filter(
      (item) => !isLegacyPoE1Item(item.name, item.tooltip?.description)
    );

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