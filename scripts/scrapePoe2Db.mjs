import fs from 'fs';
import path from 'path';
import * as cheerio from 'cheerio';

const BASE_URL = 'https://poe2db.tw';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SCRAPE_TARGETS = [
  {
    url: '/us/Stackable_Currency',
    categoryId: 'Currency',
    folder: 'currency',
    getGroup: (name) => {
      const lower = name.toLowerCase();

      // 1. Уламки (Shards)
      if (lower.includes('shard')) {
        return 'Shards';
      }

      // 2. Есенції (Essence)
      if (lower.includes('essence')) {
        return 'Essence';
      }

      // 3. Каталізатори та Бріч (Catalysts / Breach)
      if (lower.includes('catalyst') || lower.includes('breach')) {
        return 'Breach';
      }

      // 4. Деліріум: дистиляти, рідини (Liquid / Distillation / Delirium)
      if (
        lower.includes('liquid') ||
        lower.includes('distillation') ||
        lower.includes('delirium') ||
        lower.includes('simulacrum')
      ) {
        return 'Delirium';
      }

      // 5. Експедиція: артефакти, монети, знаки (Artifact / Coinage / Marker / Crest)
      if (
        lower.includes('artifact') ||
        lower.includes('coinage') ||
        lower.includes('marker') ||
        lower.includes('crest of the') ||
        lower.includes('runic')
      ) {
        return 'Expedition';
      }

      // 6. Поселення та ремесло: сплави, руди, флакси, веризій (Alloy / Ore / Flux / Verisium)
      if (
        lower.includes('alloy') ||
        lower.includes('ore') ||
        lower.includes('flux') ||
        lower.includes('verisium')
      ) {
        return 'Settlement';
      }

      // 7. Ваал та жертвоприношення (Vaal / Infuser / Sacrifice / Destabiliser)
      if (
        lower.includes('infuser') ||
        lower.includes('sacrifice') ||
        lower.includes('corruption') ||
        lower.includes('destabiliser') ||
        lower.includes('architect') ||
        lower.includes('cultivation') ||
        lower.includes('extraction')
      ) {
        return 'Temple';
      }

      // 8. Ритуали та омени (Ritual / Omen / Bones / Skull / Rib / Jawbone)
      if (
        lower.includes('ritual') ||
        lower.includes('omen') ||
        lower.includes('cranium') ||
        lower.includes('vertebrae') ||
        lower.includes('petition')
      ) {
        return 'Ritual';
      }

      // 9. Abyssal
      if (
        lower.includes('jawbone') ||
        lower.includes('rib') ||
        lower.includes('collarbone')
      ) {
        return 'Abyssal';
      }

      // 10. Золото та квестові/івентові предмети
      if (
        lower === 'gold' ||
        lower.includes('packet') ||
        lower.includes('triskelion') ||
        lower.includes('key')
      ) {
        return 'Special';
      }

      // 11. Тільки чисті сфери та класична валюта
      return 'Basic';
    }
  }
];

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

  console.log(`[${subFolder}] Завантаження: ${itemName}...`);
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Referer: 'https://poe2db.tw/'
      }
    });

    if (!response.ok) {
      console.warn(`Помилка завантаження для: ${itemName} (${response.status})`);
      return '';
    }

    const arrayBuffer = await response.arrayBuffer();
    fs.writeFileSync(filePath, Buffer.from(arrayBuffer));
    await sleep(250);
    return localDbPath;
  } catch (err) {
    console.warn(`Помилка мережі при завантаженні ${itemName}:`, err.message);
    return '';
  }
}

async function fetchPage(urlPath) {
  console.log(`Завантаження: ${BASE_URL}${urlPath}...`);
  const response = await fetch(`${BASE_URL}${urlPath}`, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept-Language': 'en-US,en;q=0.9'
    }
  });

  if (!response.ok) throw new Error(`Помилка HTTP: ${response.status}`);
  return cheerio.load(await response.text());
}

// 1. Завантаження тултіпа з таймаутом у 3.5 секунди
async function fetchItemTooltip(hoverUrl) {
  if (!hoverUrl) return null;

  try {
    const response = await fetch(hoverUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Referer: 'https://poe2db.tw/'
      },
      signal: AbortSignal.timeout(4000)
    });

    if (!response.ok) return null;

    const html = await response.text();
    const $h = cheerio.load(html);

    // 1. Шукаємо синій опис (як на 2-му скриншоті)
    let description = '';
    
    // Перебираємо блоки можливих модифікаторів
    const descCandidates = $h('.explicitMod, .implicitMod, .stats, .item_format .text-magic, .item_format .magic, .property');
    const descList = [];

    descCandidates.each((_, el) => {
      const text = $h(el).text().trim();
      // Фільтруємо службові рядки типу Stack Size та вимоги
      if (
        text && 
        !text.toLowerCase().includes('stack size') && 
        !text.toLowerCase().includes('requires') &&
        !text.toLowerCase().includes('item class') &&
        !descList.includes(text)
      ) {
        descList.push(text);
      }
    });

    description = descList.join('\n');

    // Якщо нічого не знайшли за класами, шукаємо просто кольоровий магічний span
    if (!description) {
      description = $h('span[style*="color"], span.magic, span.text-magic')
        .not(':contains("Stack Size")')
        .first()
        .text()
        .trim();
    }

    if (description) {
      description = description.replace(/Stackable Currency/gi, '').trim();
    }

    // 2. Інструкція застосування (курсив у нижній частині)
    const instructions = $h('i, em, .text-muted i, .instruction').text().trim();

    return {
      description: description || undefined,
      instructions: instructions || undefined
    };
  } catch (err) {
    return null;
  }
}

async function scrapeItemClass({ url, categoryId, folder, getGroup }) {
  const items = [];
  const $ = await fetchPage(url);

  const itemLinks = $('a[data-hover*="BaseItemTypes"]').toArray();
  console.log(`Знайдено цільових посилань: ${itemLinks.length}`);

  let processedCount = 0;

  for (const el of itemLinks) {
    const $el = $(el);
    let name = $el.text().trim();

    if (!name) continue;

    name = name.split('\n')[0].replace(/Stack Size.*$/i, '').trim();

    if (items.some((i) => i.id === name)) continue;

    let $img = $el.find('img').first();
    const prevEl = $el.prev('a');
    if (prevEl.length > 0 && prevEl.find('img').length > 0) {
      $img = prevEl.find('img').first();
    }

    const imgSrc = $img.attr('src') || $img.attr('data-src') || '';
    if (!imgSrc || /site|logo/i.test(imgSrc)) continue;

    const remoteIconUrl = imgSrc.startsWith('http')
      ? imgSrc
      : `${BASE_URL}${imgSrc.startsWith('/') ? '' : '/'}${imgSrc}`;

    const classAttr = `${$el.attr('class') || ''} ${$img.attr('class') || ''} ${prevEl.find('img').attr('class') || ''}`;
    const wMatch = classAttr.match(/w(\d+)/i);
    const hMatch = classAttr.match(/h(\d+)/i);

    const width = wMatch ? parseInt(wMatch[1], 10) : 1;
    const height = hMatch ? parseInt(hMatch[1], 10) : 1;

    const hoverUrl = $el.attr('data-hover') || prevEl.attr('data-hover') || '';

    const localPath = await downloadImage(remoteIconUrl, name, folder);

    processedCount++;
    process.stdout.write(`\r[${categoryId}] Обробка (${processedCount}): ${name}...       `);

    const tooltipData = await fetchItemTooltip(hoverUrl);
    await sleep(40);

    items.push({
      id: name,
      name: name,
      categoryId: categoryId,
      group: getGroup ? getGroup(name) : 'Basic',
      iconUrl: localPath,
      width: width,
      height: height,
      tooltip: tooltipData || undefined
    });
  }

  console.log(`\n[${categoryId}] Успішно опрацьовано предметів: ${items.length}`);
  return items;
}

async function run() {
  try {
    const allItems = [];

    for (const target of SCRAPE_TARGETS) {
      const targetItems = await scrapeItemClass(target);
      allItems.push(...targetItems);
      await sleep(1000);
    }

    const outputPath = path.resolve('./src/data/itemsDb.json');
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(allItems, null, 2), 'utf-8');

    console.log(`\nВсього збережено: ${allItems.length} предметів у ${outputPath}`);
  } catch (error) {
    console.error('Помилка парсингу:', error);
  }
}

run();