import fs from 'fs';
import path from 'path';
import * as cheerio from 'cheerio';

const BASE_URL = 'https://poe2db.tw';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Referer': 'https://poe2db.tw/'
};

// ============================================================================
// НАЛАШТУВАННЯ РОЗМІРІВ ТА ФІЛЬТРАЦІЇ
// ============================================================================

const CUSTOM_DIMENSIONS = {
  'Head of the King': { width: 2, height: 1 },
  'Breachlord Sac': { width: 2, height: 2 },
  'The Triskelion Reforged': { width: 2, height: 2 }
};

function getItemDimensions(name) {
  if (CUSTOM_DIMENSIONS[name]) {
    return CUSTOM_DIMENSIONS[name];
  }
  return { width: 1, height: 1 };
}

// ============================================================================
// Відсіювання предметів з PoE 1
// ============================================================================

function isLegacyPoE1Item(name, description = '') {
  const lowerName = name.toLowerCase();
  const lowerDesc = description.toLowerCase();

  const scarabTiers = ['rusted', 'polished', 'gilded', 'winged'];
  if (scarabTiers.some((tier) => lowerName.startsWith(tier))) {
    return true;
  }

  const poe1Keywords = [
    'to the goddess',
    'fragment of the',
    'scarab',
    'homogenising',
    'dnt-unused'
  ];

  if (poe1Keywords.some((kw) => lowerName.includes(kw))) {
    return true;
  }

  if (
    lowerDesc.includes('area contains an additional') ||
    lowerDesc.includes('area contains 2 additional')
  ) {
    return true;
  }

  return false;
}

// ============================================================================
// КОНФІГ ТА ФЕТЧИНГ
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
      if (lower.includes('essence')) return 'Essence';
      if (lower.includes('catalyst') || lower.includes('breach')) return 'Breach';
      if (
        lower.includes('liquid') ||
        lower.includes('distillation') ||
        lower.includes('delirium') ||
        lower.includes('simulacrum')
      ) return 'Delirium';
      if (
        lower.includes('artifact') ||
        lower.includes('coinage') ||
        lower.includes('marker') ||
        lower.includes('crest of the') ||
        lower.includes('runic')
      ) return 'Expedition';
      if (
        lower.includes('alloy') ||
        lower.includes('ore') ||
        lower.includes('flux') ||
        lower.includes('verisium')
      ) return 'Settlement';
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
        lower.includes('ritual') 
      ) return 'Ritual';
      if (
        lower.includes('jawbone') ||
        lower.includes('rib') ||
        lower.includes('collarbone')||
        lower.includes('preserved')
      ) return 'Abyssal';
      if (
        lower === 'gold' ||
        lower.includes('packet') ||
        lower.includes('triskelion') ||
        lower.includes('key')
      ) return 'Special';
      return 'Basic';
    }
  },

  //=============================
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
      if (lower.includes('breachlord')) {
        return 'Breach';
      }
      return 'Base';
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
    getGroup: () => 'Breach',
  },

  //==============================
  //        Omen (РОЗКОМЕНТОВАНО)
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

      if (
        lowerDesc.includes('desecrat') || 
        lowerName.includes('abyssal')
      ) {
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
    getGroup: (name = '') => {
      const lowerName = name.toLowerCase();

      if (lowerName.includes('gaze')) {
        return 'Abyssal';
      }

      if (lowerName.includes('idol')) {
        return 'Idol';
      }

      if (lowerName.includes('soul core')) {
        return 'Soul Core';
      }

      if (lowerName.includes('thesis') || lowerName.includes('emergent') || lowerName.includes('carved')) {
        return 'Ancient Augment';
      }

      if (lowerName.includes('raven')) {
        return 'Delirium';
      }

      if (
        lowerName.includes('aldur') || 
        lowerName.includes('legacy') ||
        lowerName.includes('serle') ||
        lowerName.includes('cadigan') ||
        lowerName.includes('astrid') ||
        lowerName.includes('uhtred') ||
        lowerName.includes('kolr') ||
        lowerName.includes('vorana') ||
        lowerName.includes('thrud') ||
        lowerName.includes('medved') ||
        lowerName.includes('katla')
      ) {
        return 'Expedition';
      }

      return 'Rune';
    } 
  },
];

// ===============================================
//        Завантаження картинки з PoeDB
// ===============================================

async function downloadImage(url, itemName, subFolder) {
  const safeName = itemName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  const fileName = `${safeName}.webp`;

  const dirPath = path.resolve(`./src/renderer/src/assets/img/${subFolder}`);
  fs.mkdirSync(dirPath, { recursive: true });

  const filePath = path.join(dirPath, fileName);
  const localDbPath = `assets/img/${subFolder}/${fileName}`;

  if (fs.existsSync(filePath)) {
    return localDbPath;
  }

  try {
    const response = await fetch(url, { headers: BROWSER_HEADERS });

    if (!response.ok) {
      console.warn(`\nПомилка завантаження для: ${itemName} (${response.status})`);
      return '';
    }

    const arrayBuffer = await response.arrayBuffer();
    fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
    await sleep(150);
    return localDbPath;
  } catch (err) {
    console.warn(`\nПомилка мережі при завантаженні ${itemName}:`, err.message);
    return '';
  }
}

// ========================================================
//        Отримання сторінки та ініціалізація Cheerio
// ========================================================

async function fetchPage(urlPath, retries = 3) {
  const fullUrl = `${BASE_URL}${urlPath}`;
  console.log(`Завантаження: ${fullUrl}...`);

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(fullUrl, {
        headers: BROWSER_HEADERS,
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
      const delay = attempt * 3000;
      console.log(`Очікування ${delay / 1000}с перед наступною спробою...`);
      await sleep(delay);
    }
  }

  throw new Error(`Не вдалося завантажити сторінку ${fullUrl} після ${retries} спроб.`);
}

// =========================================
//        Парсинг підказок до предметів
// =========================================

async function fetchItemTooltip(hoverUrl) {
  if (!hoverUrl) return null;

  try {
    const fullHoverUrl = hoverUrl.startsWith('http')
      ? hoverUrl
      : `${BASE_URL}${hoverUrl.startsWith('/') ? '' : '/'}${hoverUrl}`;

    const response = await fetch(fullHoverUrl, {
      headers: BROWSER_HEADERS,
      signal: AbortSignal.timeout(5000)
    });

    if (!response.ok) return null;

    const html = await response.text();
    const $h = cheerio.load(html);

    const tooltipImg =
      $h('.itemboximage img, .item_format img, .icon img').first().attr('src') ||
      $h('img[src*="item/"]').first().attr('src') ||
      '';

    let description = '';
    
    const descCandidates = $h(
      '.explicitMod, .implicitMod, .stats, .item_format .text-magic, .item_format .magic, .property, .descrText, .text-default, .text-normal'
    );
    const descList = [];

    descCandidates.each((_, el) => {
      // 1. Замінюємо <br> на пробіл, щоб не розривати речення оменів
      $h(el).find('br').replaceWith(' ');

      // 2. Нормалізуємо внутрішні пробіли та переноси в один пробіл
      let text = $h(el).text().replace(/\s+/g, ' ').trim();

      if (
        text &&
        !text.toLowerCase().includes('stack size') &&
        !text.toLowerCase().includes('requires') &&
        !text.toLowerCase().includes('item class')
      ) {
        if (!descList.includes(text)) {
          descList.push(text);
        }
      }
    });

    // 3. З'єднуємо всі частини тексту в одне суцільне речення через пробіл
    description = descList.join(' ').replace(/\s+/g, ' ').trim();

    // 4. Додатковий fallback, якщо descCandidates не спрацював
    if (!description) {
      description = $h('span[style*="color"], span.magic, span.text-magic')
        .not(':contains("Stack Size")')
        .first()
        .text()
        .replace(/\s+/g, ' ')
        .trim();
    }

    if (description) {
      // 5. Очищення від назв ігрових класів та службових категорій
      description = description.replace(/Stackable Currency/gi, '').trim();
      description = description.replace(/Rings/gi, '').trim();
      description = description.replace(/Map Fragments/gi, '').trim();
      description = description.replace(/['’]?s Quest Items/gi, '').trim();
      description = description.replace(/Quest Items/gi, '').trim();
      description = description.replace(/Breachstones?/gi, '').trim();
      description = description.replace(/Wombgifts/gi, '').trim();
      description = description.replace(/Omen/gi, '').trim();
      description = description.replace(/Abyssal Eye/gi, '').trim();

      // 6. Очищення від залишкових маркерів "---"
      description = description
        .replace(/^(?:\s*---\s*)+/g, '')
        .replace(/(?:\s*---\s*)+$/g, '')
        .trim();

      // 7. Форматуємо перенесення рядків ТІЛЬКИ перед назвами слотів екіпірування
      description = description
        .replace(/\s*(Helmets?:)/gi, '\n\n$1')
        .replace(/\s*(Body Armours?:)/gi, '\n\n$1')
        .replace(/\s*(Boots?:)/gi, '\n\n$1')
        .replace(/\s*(Gloves?:)/gi, '\n\n$1')
        .replace(/\s*(Weapons?:|Bows?:|Wands?:)/gi, '\n\n$1')
        .replace(/\s*(Shields?:|Quivers?:)/gi, '\n\n$1')
        .replace(/\s*(Amulets?:|Rings?:|Belts?:)/gi, '\n\n$1')
        .replace(/\s*(Limited to:)/gi, '\n$1')
        .replace(/(%)\s*([A-Z])/g, '$1\n$2')
        .trim();
    }

    const instructions = $h('i, em, .text-muted i, .instruction, .flavourText').text().replace(/\s+/g, ' ').trim();

    return {
      description: description || undefined,
      instructions: instructions || undefined,
      fallbackIcon: tooltipImg || undefined
    };
  } catch (err) {
    return null;
  }
}

// ============================================================================
// ГОЛОВНИЙ ЦИКЛ ПАРСИНГУ
// ============================================================================

async function scrapeItemClass({ url, categoryId, folder, getGroup, filterItem }) {
  const items = [];
  const targetDir = path.resolve(`./src/renderer/src/assets/img/${folder}`);
  fs.mkdirSync(targetDir, { recursive: true });

  const $ = await fetchPage(url);
  const rawLinks = $('a[data-hover*="BaseItemTypes"]')
    .filter((_, el) => $(el).text().trim().length > 0)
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
    process.stdout.write(`\r[${categoryId}] Обробка (${processedCount}/${itemLinks.length}): ${name}...      `);

    const tooltipData = await fetchItemTooltip(hoverUrl);
    await sleep(350);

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

    let imgSrc =
      $img.attr('src') ||
      $img.attr('data-src') ||
      $img.attr('data-lazy-src') ||
      '';

    if ((!imgSrc || /site|logo/i.test(imgSrc)) && tooltipData?.fallbackIcon) {
      imgSrc = tooltipData.fallbackIcon;
    }

    let localPath = '';
    if (imgSrc && !/site|logo/i.test(imgSrc)) {
      const remoteIconUrl = imgSrc.startsWith('http')
        ? imgSrc
        : `${BASE_URL}${imgSrc.startsWith('/') ? '' : '/'}${imgSrc}`;

      localPath = await downloadImage(remoteIconUrl, name, folder);
    }

    const { width, height } = getItemDimensions(name);
    const hasTooltip = tooltipData && (tooltipData.description || tooltipData.instructions);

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

async function run() {
  try {
    const outputPath = path.resolve('./src/data/itemsDb.json');

    let existingItems = [];
    if (fs.existsSync(outputPath)) {
      const fileContent = fs.readFileSync(outputPath, 'utf-8').trim();
      if (fileContent.length > 0) {
        try {
          existingItems = JSON.parse(fileContent);
        } catch {
          console.warn('⚠️ itemsDb.json містить некоректний JSON. Починаємо з чистого аркуша.');
          existingItems = [];
        }
      }
    }

    const itemsMap = new Map(existingItems.map((item) => [item.id, item]));

    for (const target of SCRAPE_TARGETS) {
      const targetItems = await scrapeItemClass(target);
      for (const item of targetItems) {
        itemsMap.set(item.id, item);
      }
      await sleep(1000);
    }

    const allItems = Array.from(itemsMap.values());

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(allItems, null, 2), 'utf-8');

    console.log(`\nВсього збережено: ${allItems.length} предметів у ${outputPath}`);
  } catch (error) {
    console.error('Помилка парсингу:', error);
  }
}

run();