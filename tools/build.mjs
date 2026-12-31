// สร้างเว็บ ARCHTIVATE ทุกหน้า สองภาษา จากไฟล์นี้  รัน: node tools/build.mjs
// ข้อความในไฟล์นี้เป็นอังกฤษ คำแปลไทยอยู่ใน tools/th.mjs  หน้าอังกฤษอยู่ที่โฟลเดอร์หลัก หน้าไทยอยู่ใน th/
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import TH from './th.mjs';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SIZE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/images.json')));
const NAME = 'ARCHTIVATE', MAIL = 'archtivate.studio@gmail.com', TAG = 'Design and construction drawings for facades, interiors and prefab buildings';
const BW = 'BW Innovation Design and Studio', OK = 'Okart Studio', DO = 'Dohome', DCF = 'DC Furniture Built-in', TN3 = '3n Studio', DC = 'Design and construction drawings', D3 = 'Design, 3D images', I3 = 'Interior design, 3D images', DI = 'Interior design, drawings, 3D images', DD = 'Design, 3D images, drawings';

/* _() คืนข้อความตามภาษาที่กำลังสร้าง ลืมแปลคำไหน ตัวสร้างจะบอกแล้วหยุด  nm() ใช้กับชื่องาน ไม่มีคำแปลก็ใช้ชื่อเดิม */
let LANG = 'en', AS = ''; const miss = new Set(), th = () => LANG === 'th', fill = (s, v) => v.reduce((x, y) => x.replace('%', () => y), s);
const unit = s => s.replace(/^([\d.,]+)( to [\d.,]+)? m²$/, (m, a, b) => a + (b ? b.replace(' to ', ' ถึง ') : '') + ' ตร.ม.');
const _ = (s, ...v) => { if (th()) { const u = unit(s); if (u !== s) s = u; else if (Object.hasOwn(TH, s)) s = TH[s]; else miss.add(s); } return fill(s, v); };
const nm = s => th() && TH[s] || s, en = s => th() && !/[฀-๿]/.test(s) ? ' lang="en"' : '';

/* [รูป, ชื่อ, หมวด, ประเภท, ตร.ม., ที่ตั้ง, งานที่ทำ, มีรูปจริง, รูปแบบ (สำรองไว้ หน้าเว็บไม่ได้ใช้แล้ว), ลิงก์] */
const WORKS = [
 ['th-wait', 'Thaksin Hospital', 'inside', 'Surgical department interior', '', 'Surat Thani', 'Interior design', 1, 'th-plan', 'thaksin-hospital'],
 ['sv-photo', 'Soundvision', 'inside', 'Showroom, office and warehouse', '', '', 'Design, 3D images', 1, 'sv-plan1', 'soundvision'],
 ['wc-photo', 'Wine Cellar', 'inside', 'Wine room interior', '', 'Pathum Thani', DI, 1, 'wc-plan', 'wine-cellar'],
 ['wk-photo', 'Thaksin Hospital Walkway', 'build', 'Covered walkway', '', 'Surat Thani', D3, 1, 'wk-r4', 'thaksin-walkway'],
 ['mh-hall', 'Marble House', 'inside', 'House interior', '', 'Surat Thani', I3, 0, 'mh-plan1', 'marble-house'],
 ['pv-living', 'Pool Villa Khanom', 'inside', 'Pool villa interior', '', 'Khanom', I3, 0, 'pv-plan1', 'pool-villa-khanom'],
 ['sp-lobby', 'Space Cherngtalay', 'inside', 'Condominium interior', '', 'Phuket', I3, 0, 'sp-plan', 'space-cherngtalay'],
 ['sh-front', 'Sandhaven', 'inside', 'Hotel facade and interior', '', 'Ratchaprapha Dam', D3, 0, '', 'sandhaven'],
 ['yk-wait', 'Dr. Yok Clinic', 'inside', 'Clinic interior', '', '', I3, 0, 'yk-plan1', 'dr-yok-clinic'],
 ['tw-deck', 'Twin Legacy House', 'build', 'Two houses on one plot', '', 'Nakhon Pathom', D3, 0, 'tw-site', 'twin-legacy-house'],
 ['hc-nord', 'House Catalog', 'build', 'Single-storey houses', '60 to 150', '', D3, 0, 'hc-nord-plan', 'house-catalog'],
 ['gf-living', 'Golf House', 'inside', 'House interior', '', 'Bangkok', I3, 0, '', 'golf-house'],
 ['fh-living', 'Family Home', 'build', 'House', '', 'Sing Buri', D3, 0, 'fh-plan2', 'family-home'],
 ['tn-photo', 'TN Group', 'facade', 'Factory facade', '295', 'Samut Sakhon', DC, 1, 'tn-ele', 'tn-group'],
 ['machi-photo', 'Machi Machi', 'facade', 'Shopfront', '36', 'Siam Square', DC, 1, 'machi-ele', 'machi-machi'],
 ['kri-living', 'Kritsada Nakorn', 'inside', 'Condo interior', '120', 'Pattaya', DC, 1, 'kri-plan', 'kritsada-nakorn'],
 ['ecl-render', 'Eclipse', 'knock', 'Prefab building', '36', 'Chanthaburi', DC, 1, 'ecl-frame', 'eclipse'],
 ['tcc-real', 'TCC Business', 'facade', 'Building facade', '105', 'Nonthaburi', DC, 1, '', 'tcc-business'],
 ['napha-day', 'Napha Resort', 'build', 'Train carriage rooms', '70', 'Pak Chong', 'Design and drawings', 1, '', 'napha-resort'],
 ['moonlight', 'Moonlight', 'knock', 'Prefab building', '12', '', DC, 0, 'moon-ex', 'knock-down#moonlight'],
 ['r941', 'R941 Golf Cafe', 'build', 'Cafe', '40', 'Rama 9', DD, 0, '', 'r941-golf-cafe'],
 ['intl', 'International Program', 'facade', 'School building facade', '879', 'Pathum Thani', DC, 0, 'in-old', 'international-program'],
 ['ho-in-real', 'Homie Bar', 'inside', 'Bar', '70', 'Silom', '3D images, drawings', 1, '', 'homie-bar'],
 ['sunlight', 'Sunlight', 'knock', 'Prefab building', '33.6', '', DC, 0, 'sun-ex', 'knock-down#sunlight'],
 ['onsen', 'Bay Leaf Massage & Onsen', 'inside', 'Massage and onsen', '165', 'Bangkok', DC, 0, 'on-section', 'bay-leaf-onsen'],
 ['cowork', 'Co-working Space', 'facade', 'Building facade', '', 'Sukhumvit 64', 'Design', 0, '', 'four-facades#cowork'],
 ['lansaka', 'Lansaka House', 'build', 'House', '88', 'Nakhon Si Thammarat', DD, 1, '', 'lansaka-house'],
 ['snowy', 'Snowy Weizen', 'knock', 'Prefab building', '12', '', DC, 0, 'snow-ex', 'knock-down#snowy'],
 ['udom', 'Udom Mansion', 'facade', 'Building facade', '', 'Bang Phlat', 'Design', 0, 'udom-d', 'four-facades#udom'],
 ['greencafe', 'Green Cafe', 'build', 'Cafe', '100', 'Khanom', D3, 0, '', 'green-cafe'],
 ['pothong', 'Pho Thong 9', 'facade', 'Building facade', '', 'Ngam Wong Wan', 'Design', 0, '', 'four-facades#pothong'],
 ['macaron', 'Marshmello', 'knock', 'Prefab shop', '15', '', DC, 0, 'mac-ex', 'knock-down#marshmello'],
 ['monstera', 'Monstera Khlong 2', 'facade', 'Roof and facade', '', 'Pathum Thani', DC, 1, '', 'monstera-khlong-2'],
 ['intouch', 'Intouch Medicare', 'facade', 'Clinic facade', '', 'Rat Burana', 'Design', 0, '', 'four-facades#intouch'],
 ['pramaha', 'Pramahajadi', 'build', 'Pagoda', '1,500', '', '3D images', 0, '', 'pramahajadi'],
 ['mm-cover', 'May Market', 'facade', 'Sign tower', '60', 'Samut Prakan', DC, 0, 'mm-frame', 'may-market']];
const TYPES = [['all', 'All'], ['facade', 'Facades'], ['inside', 'Interiors'], ['knock', 'Prefab'], ['build', 'Buildings'], ['real', 'Site photos']];
const SERVICES = [
 ['facade', 'Facades and shopfronts', 'New fronts, or a new skin over an existing building, with details for the frame and fixings', ['tn-close', 'tcc-low', 'udom']],
 ['inside', 'Interiors', 'Hospitals, condos, shops and service spaces, from room layout and material board to construction drawings', ['th-wait', 'kri-bed3', 'homie']],
 ['knock', 'Prefab buildings', 'Small buildings made in parts and assembled on site, from 12 m²', ['snowy', 'moonlight', 'ecl-site1']],
 ['build', 'Buildings and houses', 'Houses, cafes and guest rooms, from 3D images to a full construction set', ['napha-day', 'greencafe', 'r941']]];

/* ---------- ชิ้นส่วน ---------- */
const used = new Set();
const img = (n, alt, { sizes = '100vw', eager = 0, cls = '' } = {}) => { const s = SIZE[n]; if (!s) throw Error('ไม่มีรูป ' + n); used.add(n); const big = s[0] > 900;
  return `<img${cls && ` class="${cls}"`} src="${AS}img/${n}.webp"${big ? ` srcset="${AS}img/${n}-s.webp 900w, ${AS}img/${n}.webp ${s[0]}w" sizes="${sizes}"` : ''} width="${s[0]}" height="${s[1]}" alt="${alt}"${eager ? ' fetchpriority="high" decoding="sync"' : ' loading="lazy" decoding="async"'}>`; };
const STROKES = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/logo.json')));
const strokes = g => STROKES.filter(s => s[0] === g).map(([, p]) => 'M' + p.map(([x, y]) => `${+(x + 606).toFixed(1)} ${+(53.5 - y).toFixed(1)}`).join('L')).join('');
const LOGO = `<svg class="logo" viewBox="0 0 1212 107" role="img" aria-label="${NAME}" fill="none" stroke="currentColor" stroke-width="11.6" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes(0)}"/><path class="g" d="${strokes(1)}"/></svg>`;
fs.writeFileSync(path.join(ROOT, 'logo.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1212 107" fill="none" stroke-width="11.6" stroke-linecap="round" stroke-linejoin="round"><path stroke="#000" d="${strokes(0)}"/><path stroke="#808080" d="${strokes(1)}"/></svg>\n`);
/* ตัวเลขกับหน่วยไม่แยกบรรทัด */
const KEEP = /(อาคารน็อกดาวน์|ออนเซ็น|นครศรีธรรมราช|รีสอร์ต|ตู้รถไฟ|เพดานโค้ง|มอนสเตอรา|แผงบังตา|ระเบียง|ประตูเลื่อน|ใต้ถุน|ระแนงไม้|ระแนง|คอมโพสิต|อะลูมิเนียม|หน้าต่าง|บ่อน้ำ|งามวงศ์วาน|ราษฎร์บูรณะ|บางพลัด|สุขุมวิท 64|ออกแบบภายใน|ทองแดง|เขียนแบบก่อสร้าง|สร้างได้จริง|ติดตั้งจริง|สร้างจริง|หน้างาน|ฟาซาด|น็อกดาวน์|ก่อสร้าง|ห้องนั่งเล่น|เบเกอรี|มาการอง|แยกเป็นชิ้น|ผลงาน|บอร์ดวัสดุ|ทางเชื่อมอาคาร|กระจกเจียร|กระจก|แชมเปญ|ตู้ไวน์|หินอ่อน|ชั้นเดียว|โรงพยาบาลทักษิณ|โรงพยาบาล|แผนกศัลยกรรม|จุดพักคอย|เคาน์เตอร์บริการ|เคาน์เตอร์|ห้องหัตถการ|ไฟซ่อน|สีน้ำเงิน|สุราษฎร์ธานี|ห้องพักเจ้าหน้าที่|งานภายใน|โชว์รูม|สำนักงาน|ลำโพง|เครื่องเสียง|กันสาด|ผนังโชว์สินค้า|จุดต้อนรับ|ห้องประชุม|คาราโอเกะ|เฟอร์นิเจอร์)/g;
const keep = h => { h = h.replace(/(\d) (?=m²|m\b|(ตร\.)?ม\.)/g, '$1\u00a0'); return th() ? h.replace(/>([^<]+)</g, (m, t) => '>' + t.replace(KEEP, '<span class="nw">$1</span>') + '<') : h; };
const PAIR = {
 wine: { a: 'Design', to: 50, at: '--fx:50%;--fy:35%', real: ['wc-photo', 'The finished wine wall and marble table'], draw: ['wc-design', 'Wine wall design image, laid over the photo'] },
 walk: { a: 'Design', to: 50, real: ['wk-photo', 'The finished walkway at Thaksin Hospital'], draw: ['wk-design', 'Walkway design image, laid over the photo'] },
 tn: { a: 'Drawing', to: 50, real: ['tn-photo', 'The finished TN Group factory facade'], draw: ['tn-lines', 'Facade structure drawing, aligned with the real building'], lines: 1 },
 tcc: { a: 'Design', to: 50, real: ['tcc-real', 'TCC Business facade after installation'], draw: ['tcc-draw', 'TCC Business facade, design image'] },
 machi: { a: 'Design', to: 50, real: ['machi-photo', 'The finished Machi Machi shopfront'], draw: ['machi-render', 'Machi Machi shopfront, design image'] } };
const layers = (k, o, real = '', ink = '') => { const p = PAIR[k]; return `${img(p.real[0], _(p.real[1]), o)}${real}<div class="draw">${p.lines ? '<div class="veil"></div>' : ''}${img(p.draw[0], _(p.draw[1]), { ...o, cls: p.lines ? 'lines' : '' })}${ink}</div>`; };
const cmp = (k, o) => `<div class="cmp" id="cmp" data-to="${PAIR[k].to}"${PAIR[k].at ? ` style="${PAIR[k].at}"` : ''}>${layers(k, o, o.real, o.ink)}<div class="grip" role="slider" tabindex="0" aria-label="${_('Compare % with the finished building', _(PAIR[k].a).toLowerCase())}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"></div></div>`;
const sw = k => `<div class="sw" data-for="cmp" role="group" aria-label="${_('Show drawing or finished building')}"><button data-to="100" aria-pressed="true">${_(PAIR[k].a)}</button><button data-to="0" aria-pressed="false">${_('Built')}</button></div>`;
const tags = t => `<ul class="tags">${t.filter(Boolean).map(x => `<li>${_(x)}</li>`).join('')}</ul>`;
/* รูปในเมนู เรียงตามรายการ: Home Work Services Contact */
const MENU = ['th-wait', 'sv-photo', 'ecl-render', 'kri-living'];
const QUICK = ['Facades', 'Interiors', 'Prefab', 'Buildings', 'Cafe'];
/* ภาพและข้อความตอนแชร์ใน Facebook, Instagram, LINE  ต้องเป็นที่อยู่เต็มของเว็บจริง เปลี่ยนโดเมนแล้วแก้ SITE บรรทัดเดียว */
const SITE = 'https://nxtteex46.github.io/archtivate/', SHARED = new Set();
const share = (out, title, desc, pic) => { SHARED.add(pic); const m = (p, v) => `<meta property="og:${p}" content="${v.replace(/<[^>]+>/g, '').replace(/"/g, '&quot;')}">`; return [m('type', 'website'), m('site_name', NAME), m('title', title), m('description', desc), m('url', SITE + out.replace(/index\.html$/, '')), m('image', `${SITE}img/share/${pic}.jpg`), m('image:width', '1200'), m('image:height', '630'), m('image:type', 'image/jpeg'), m('image:alt', title), m('locale', th() ? 'th_TH' : 'en_US'), '<meta name="twitter:card" content="summary_large_image">'].join('\n'); };
const page = (file, title, desc, body, { cur = '', cls = '', js = '', pic = 'home' } = {}) => { const out = (th() ? 'th/' : '') + file, deep = p => '../'.repeat(p.split('/').length - 1), up = deep(file); AS = deep(out);
  const nav = (h, t, k) => `<a href="${up}${h}"${cur === k ? ' aria-current="page"' : ''}>${t}</a>`, to = { en: AS + file, th: th() ? up + file : `${up}th/${file}` };
  const langs = (a, b) => `<div class="langs" role="group" aria-label="${_('Language')}">${[['en', a, 'English'], ['th', b, 'ไทย']].map(([l, t, full]) => `<a href="${to[l]}" lang="${l}" hreflang="${l}"${t === full ? '' : ` aria-label="${full}"`}${l === LANG ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</div>`;
  const bar = `<i class="cut" aria-hidden="true"></i><div class="bar1"><button class="close"><i aria-hidden="true"></i>${_('Close')}</button>${LOGO}</div>`;
  fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, out), `<!doctype html>
<html lang="${LANG}" data-up="${up}" data-as="${AS}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#000000">
<link rel="alternate" hreflang="en" href="${to.en}"><link rel="alternate" hreflang="th" href="${to.th}">
<link rel="icon" href="${AS}favicon.ico" sizes="32x32">
<link rel="icon" href="${AS}icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${AS}apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${share(out, title, desc, pic)}
<link rel="stylesheet" href="${AS}site.css">
<script>${file === 'index.html' ? "matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.add('open')" : ''}/* Safari ต้องมีบรรทัดนี้ ไม่อย่างนั้นสคริปต์ข้างล่างวัดหน้าเว็บก่อนจัดตัวเสร็จ */</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Montserrat:wght@200..600${th() ? '&family=Noto+Sans+Thai:wdth,wght@62.5..100,100..900' : ''}&display=swap">
<style>@view-transition{navigation:auto}</style>
<script src="${AS}search-data.js" defer></script>
<script src="${AS}site.js" defer></script>${[].concat(js || []).map(j => `\n<script src="${AS}${j}" defer></script>`).join('')}
</head>
<body${cls && ` class="${cls}"`}>
<a class="skip" href="#main">${_('Skip to content')}</a>
<header class="top"><button class="menu" aria-haspopup="dialog"><i aria-hidden="true"></i>${_('Menu')}</button><div class="tools"><button class="seek" aria-haspopup="dialog" aria-label="${_('Search')}"><i aria-hidden="true"></i><span>${_('Search')}</span></button>${langs('EN', 'TH')}<a class="home" href="${up}index.html">${LOGO}</a></div></header>
<dialog class="sheetmenu main" aria-label="${_('Menu')}">${bar}<nav aria-label="${_('Main')}">${[['index.html', 'Home', 'home'], ['works.html', 'Work', 'works'], ['services.html', 'Services', 'services']].map(([h, t, k]) => nav(h, `<b><span>${_(t)}</span></b>`, k)).join('')}<a href="#contact"><b><span>${_('Contact')}</span></b></a></nav><div class="shots" aria-hidden="true">${MENU.map(n => img(n, '', { sizes: '46vw' })).join('')}</div><div class="foot"><a href="mailto:${MAIL}" lang="en">${MAIL}</a>${langs('English', 'ไทย')}</div></dialog>
<dialog class="sheetmenu find" aria-label="${_('Search')}" data-all="${_('All projects')}" data-n="${_('% results')}" data-one="${_('1 result')}" data-none="${_('No match for “%”. Try a place, such as Pattaya, or a type, such as cafe.')}" data-near="${_('Closest to “%”')}">${bar}<form role="search"><div class="line"><input type="search" name="q" placeholder="${_('Project, place, service')}" aria-label="${_('Search projects, places and services')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><span class="mir" aria-hidden="true"></span><i aria-hidden="true"></i></div><p class="count" role="status"></p></form><div class="quick" role="group" aria-label="${_('Try')}">${QUICK.map(q => `<button type="button">${_(q)}</button>`).join('')}</div><ul class="hits"></ul><p class="info" aria-hidden="true"><b></b><span></span></p></dialog>
<main id="main">
${keep(body(up))}
</main>
<footer class="end" id="contact"><h2 class="lead">${_('Have a building or a room to change? Send photos and the floor area.')}</h2><a class="mail" href="mailto:${MAIL}" lang="en">${MAIL}</a><button class="copy" data-copy="${MAIL}" data-done="${_('Copied')}">${_('Copy email')}</button><div class="sign">${LOGO}<nav aria-label="${_('Footer')}">${nav('works.html', _('Work'), 'works')}${nav('services.html', _('Services'), 'services')}</nav></div></footer>
</body>
</html>
`); };
const meta = w => [_(w[3]), w[4] && _(`${w[4]} m²`), w[5] && _(w[5])].filter(Boolean).join(th() ? ' ' : ', '), W = n => WORKS.find(w => w[1] === n), href = (w, up = '') => { const [f, h] = w[9].split('#'); return `${up}work/${f}.html${h ? '#' + h : ''}`; };
const alt = w => _(w[7] && w[0] !== 'ecl-render' ? '%, photo' : '%, design image', nm(w[1])), count = k => k === 'all' ? WORKS.length : k === 'real' ? WORKS.filter(w => w[7]).length : WORKS.filter(w => w[2] === k).length;

/* สิ่งที่ได้ในหนึ่งงาน [หัวข้อ, คำอธิบาย, รูป, จากงาน] */
const GET = [['3D images', 'See the look and the materials before you decide', 'sunlight', 'Sunlight'], ['Floor plans', 'Real sizes for every room, with furniture in place', 'kri-plan', 'Kritsada Nakorn'], ['Material board', 'Touch real samples and compare colour and finish side by side', 'kri-mat', 'Kritsada Nakorn'], ['Detail drawings', 'Dimensions, structure and fixings for the site team', 'tn-ele', 'TN Group'], ['Exploded drawings', 'What each part is, and where it joins', 'ecl-explode', 'Eclipse']];
/* หน้ารายละเอียดงาน */
const CASES = [
 { f: 'thaksin-hospital', t: 'Thaksin Hospital', lead: 'Interior design for a surgical department with 9 areas. Light timber, white walls and hidden light in a curved ceiling. A blue line on the floor runs from the door to the counter and the waiting area.', b: { Type: 'Surgical department interior', Areas: '9 rooms and zones', Location: 'Surat Thani', Year: '2025', Status: 'Built' }, do: 'Interior design', tag: ['Interior', 'Surat Thani'], main: ['th-wait', 'The finished waiting area of the surgical department', '', 'th-wait-t'], plan: 1,
   rows: [['say', 'Design and built', 'Each pair shows the design image and a photo taken after completion'], [['th-hall-3d', 'Corridor, design'], ['th-hall', 'Corridor, built']], [['th-counter-3d', 'Service counter, design'], ['th-counter', 'Service counter, built']], [['th-treat-3d', 'Treatment room, design'], ['th-treat', 'Treatment room, built']], [['th-staff-3d', 'Staff room, design'], ['th-staff', 'Staff room, built']], ['say', 'Main hall', 'Light is hidden along the edge of the curved ceiling. Green ovals on the floor separate the seating from the walkway.'], [['th-lobby1', 'Towards the corridor'], ['th-lobby3', 'Counter and guide line'], ['th-lobby2', 'Waiting area']], [['th-over', 'Design image of the hall, seen from the waiting area']]] },
 { f: 'soundvision', t: 'Soundvision', lead: 'A showroom, office and warehouse for an audio company. A white perforated skin wraps the upper floor like the front of a speaker. Inside, hidden light traces the slanted counters and display walls.', b: { Type: 'Showroom, office and warehouse', Floors: '2 floors', Year: '2023', Status: 'Built' }, do: 'Design, 3D images', tag: ['Showroom', 'Office'], main: ['sv-photo', 'The finished Soundvision building', '', 'sv-photo-t'],
   rows: [['say', 'Design and built', 'Each pair shows the design image and a photo taken after completion'], [['sv-recep-3d', 'Reception, design'], ['sv-recep', 'Reception, built']], [['sv-conf-3d', 'Conference wall, design'], ['sv-conf', 'Conference wall, built']], ['say', 'Showroom', 'Speakers stand on a low stage along a perforated wall. A line of hidden light runs around every display.'], [['sv-show', 'Mixer counter and display walls, design']], [['sv-stage', 'Speaker stage, design'], ['sv-wall', 'Installed sound wall, design']], ['say', 'Two floors', 'The showroom, meeting room and KTV room are on the ground floor. Offices, a product testing room and a photo studio sit above.'], [['sv-plan1', 'Ground floor, 3D plan'], ['sv-plan2', 'Upper floor, 3D plan']], ['say', 'Rooms for listening', 'A meeting room to try the conference systems, and a dark KTV room with padded walls'], [['sv-meet', 'Meeting room, design'], ['sv-ktv', 'KTV room, design']], ['say', 'Upper floor', 'Light timber, glass walls and plants. Daylight comes in through the perforated skin.'], [['sv-exec', 'Executive room, design'], ['sv-work', 'Product and marketing office, design']], [['sv-studio', 'Photo and video studio, design'], ['sv-pantry', 'Pantry, design']]] },
 { f: 'wine-cellar', t: 'Wine Cellar', lead: 'A wine room behind blue arched doors. One wall holds the bottles in lit glass cabinets, and a long marble table fills the middle.', b: { Type: 'Wine room interior', 'Room size': '7.6 x 4.7 m', Location: 'Pathum Thani', Year: '2024', Status: 'Built' }, do: DI, pair: 'wine', full: 1,
   rows: [['say', 'Wine wall', 'Three cabinets hold champagne, red wine and white wine. The drawing calls for heated glass and insulated frames, to keep the doors free of condensation.'], [['wc-section', 'Cabinet section', 1]], [['wc-room', 'Marble table along the wine wall'], ['wc-france', 'Corner seats by the map of France']], ['say', 'Design and built', 'The panels, lit shelves and map wall follow the design. The cabinets were built with slimmer frames, so more of the bottles show.'], [['wc-d38', 'Towards the map of Italy, design'], ['wc-italy2', 'Towards the map of Italy, built']], [['wc-d36', 'Map wall, design'], ['wc-italy', 'Map wall, built']], ['say', 'Arched doors', 'The frame keeps its original blue. The drawing adds champagne gold trim and bevelled glass.'], [['wc-doors-ele', 'Door drawing, from outside', 1], ['wc-doors', 'Doors, built']], [['wc-out', 'The doors from outside'], ['wc-plan', 'Floor plan', 1]]] },
 { f: 'thaksin-walkway', t: 'Thaksin Hospital Walkway', lead: 'A covered walkway between buildings at Thaksin Hospital. V-shaped columns carry a sloping roof, with perforated panels along both sides.', b: { Type: 'Covered walkway', Location: 'Surat Thani', Year: '2025', Status: 'Built' }, do: D3, pair: 'walk',
   rows: [['say', 'Design and built', 'The design shows wood-grain beams and planters. On site, the frame is painted steel over a red path. The columns and the panel pattern stayed.'], [['wk-r2', 'From the road, design'], ['wk-street', 'From the road, built']], [['wk-r1', 'Along the path, design'], ['wk-tall', 'Along the path, built']]] },
 { f: 'marble-house', t: 'Marble House', lead: 'Interior design for a two-storey house in Surat Thani. Black lines run through white marble patterns, from the double-height hall to the bedrooms.', b: { Type: 'House interior', Floors: '2 floors', Location: 'Surat Thani', Year: '2026' }, do: I3, tag: ['House', 'Surat Thani'], main: ['mh-hall', 'Double-height hall, design image', '', 'mh-entry'],
   rows: [[['mh-entry', 'Front door under a tall arched window'], ['mh-stair', 'From the hall to the dining area']], ['say', 'Two floors around one hall', 'The kitchen and the living room sit on either side of the hall. Upstairs, three bedrooms surround the open space.'], [['mh-plan1', 'Ground floor, 3D plan', 1], ['mh-plan2', 'Upper floor, 3D plan', 1]], ['say', 'Shared rooms', 'A black border on the floor marks each area without a wall'], [['mh-dining', 'Dining table beside the stone bar'], ['mh-kitchen', 'Kitchen']], [['mh-tv', 'Living room with a marble TV wall'], ['mh-sofa', 'Living room, looking to the garden']], ['say', 'Three bedrooms', 'Black marble behind the main bed, soft pink in the twin room and grey in the third'], [['mh-master', 'Main bedroom with a glass wardrobe'], ['mh-master2', 'Main bedroom, looking to the dressing area']], [['mh-twin', 'Twin bedroom'], ['mh-bed3', 'Bedroom with a desk']], [['mh-tub', 'Bathroom with a freestanding tub'], ['mh-laundry', 'Laundry room']]] },
 { f: 'pool-villa-khanom', t: 'Pool Villa Khanom', lead: 'Interior design for a pool villa in Khanom. Arches, curved walls and hidden light run from the double-height living room to the bedrooms.', b: { Type: 'Pool villa interior', Floors: '2 floors', Location: 'Khanom', Year: '2026' }, do: I3, cr: DO, tag: ['Pool villa', 'Khanom'], main: ['pv-living', 'Double-height living room, design image'],
   rows: [['say', 'The villa', 'An L-shaped plan. Bedrooms run along one side, and the living room sits at the corner.'], [['pv-model', 'Villa model'], ['pv-plan1', 'Ground floor, 3D plan', 1]], ['say', 'Shared rooms', 'Living, dining and play rooms open onto each other, so a big group stays together'], [['pv-living2', 'Living room beside the pool'], ['pv-dining', 'Dining room, bar and projector screen']], [['pv-play', 'Play room with a ball pit'], ['pv-bar', 'Bar counter']], ['say', 'Bedrooms and baths', 'Timber headboards, light stone and hidden light in every room'], [['pv-bed', 'Twin bedroom'], ['pv-bunk', 'Bunk room']], [['pv-bath', 'Bathroom with a round tub'], ['pv-tub', 'Outdoor tub behind an arch']]] },
 { f: 'space-cherngtalay', t: 'Space Cherngtalay', lead: 'Interior design for the shared spaces of a condominium in Phuket. The concept is relax, refresh, retreat, in sand-coloured stone, light timber and green fabric.', b: { Type: 'Condominium interior', Location: 'Phuket', Year: '2023' }, do: I3, tag: ['Condominium', 'Phuket'], main: ['sp-lobby', 'Lobby, design image'],
   rows: [[['sp-wait', 'Waiting area'], ['sp-mail', 'Mail room']], [['sp-plan', 'Ground floor plan', 1], ['sp-lift', 'Lift hall']], ['say', 'Second floor', 'A co-working space, a meeting room and a gym for residents'], [['sp-cowork', 'Co-working space'], ['sp-meet', 'Meeting room']], [['sp-gym', 'Gym']], ['say', 'Sales office', 'The counter repeats the broken stone edge over timber slats from the lobby'], [['sp-sale', 'Sales counter and bar'], ['sp-sale2', 'Lounge']]] },
 { f: 'sandhaven', t: 'Sandhaven', lead: 'A small hotel at Ratchaprapha Dam. A white tiled front opens to a warm reception, a shared workspace, bunk rooms and a family room.', b: { Type: 'Hotel facade and interior', Location: 'Ratchaprapha Dam' }, do: D3, cr: DCF, tag: ['Hotel', 'Ratchaprapha Dam'], main: ['sh-front', 'Sandhaven front, design image'],
   rows: [[['sh-front2', 'Front view'], ['sh-recep', 'Reception']], [['sh-work', 'Workspace'], ['sh-work2', 'Workspace, looking to reception']], [['sh-bunk', 'Bunk room'], ['sh-family', 'Family room']]] },
 { f: 'dr-yok-clinic', t: 'Dr. Yok Clinic', lead: 'Interior design for a two-storey clinic. Curved ceilings, arches and light timber lead from the reception to the treatment rooms.', b: { Type: 'Clinic interior', Size: '12 m wide, 5.1 to 6.9 m deep', Floors: '2 floors', Year: '2025' }, do: I3, cr: OK, tag: ['Clinic', 'Interior'], main: ['yk-wait', 'Ground floor waiting area, design image'],
   rows: [[['yk-recep', 'Reception'], ['yk-counter', 'Counter and waiting area']], [['yk-plan1', 'Ground floor plan', 1], ['yk-plan2', 'Upper floor plan', 1]], ['say', 'Upper floor', 'A second waiting area with a coffee counter, next to the treatment rooms'], [['yk-up', 'Upper waiting area'], ['yk-coffee', 'Coffee counter']], [['yk-treat', 'Treatment room'], ['yk-staff', 'Staff room']]] },
 { f: 'twin-legacy-house', t: 'Twin Legacy House', lead: 'Two houses on one plot in Nakhon Pathom, facing each other across a shared path. Brick, tall arches and steep dark roofs repeat on both.', b: { Type: 'Two houses on one plot', Floors: '2 floors', Location: 'Nakhon Pathom', Year: '2025' }, do: D3, cr: TN3, tag: ['House', 'Nakhon Pathom'], main: ['tw-deck', 'Front house, design image'],
   rows: [[['tw-front', 'Both houses from the front'], ['tw-side', 'From the side']], ['say', 'Plans', 'Each house has its own entrance and parking. Small gardens cut into the plans bring in light.'], [['tw-site', 'Plan of both houses', 1]], [['tw-planA', 'First house, ground floor', 1], ['tw-planB', 'Second house, ground floor', 1]]] },
 { f: 'house-catalog', t: 'House Catalog', lead: 'Three single-storey house designs, from 60 to 150 m². Each one comes with a front view and a floor plan.', b: { Type: 'Single-storey houses', Models: 'Nord Haven, Casa Terra, Elegant', Area: '60 to 150 m²', Year: '2025' }, do: D3, tag: ['House', 'Single-storey'], main: ['hc-nord', 'Nord Haven, design image'],
   rows: [['say', 'Nord Haven', '150 m² with 3 bedrooms, 3 bathrooms and parking for 2 cars. Two gables face the front.'], [['hc-nord', 'Nord Haven'], ['hc-nord-plan', 'Nord Haven floor plan', 1]], ['say', 'Casa Terra', '120 m² with 3 bedrooms, 2 bathrooms and parking for 1 car. Stone and timber sit under a flat roof.'], [['hc-terra', 'Casa Terra'], ['hc-terra-plan', 'Casa Terra floor plan', 1]], ['say', 'Elegant', '60 m² with 1 bedroom and 1 bathroom. A round window marks the front.'], [['hc-elegant', 'Elegant'], ['hc-elegant-plan', 'Elegant floor plan', 1]]] },
 { f: 'golf-house', t: 'Golf House', lead: 'Interior design for a family house in Bangkok, from the living room to the garage. Pale stone and white walls, with pink and yellow in the living room.', b: { Type: 'House interior', Location: 'Bangkok', Year: '2024' }, do: I3, tag: ['House interior', 'Bangkok'], main: ['gf-living', 'Living room, design image'],
   rows: [[['gf-round', 'Round table by the pink wall'], ['gf-sofa', 'Living room']], [['gf-dining', 'Dining room and pantry']], ['say', 'Bedrooms', 'Each room has its own tone, from grey panels to soft timber'], [['gf-master', 'Main bedroom'], ['gf-bed3', 'Bedroom with hanging lamps']], [['gf-twin', 'Twin bedroom'], ['gf-garage', 'Garage with a car charger']]] },
 { f: 'family-home', t: 'Family Home', lead: 'A family house in Sing Buri. The living room sits on a mezzanine and looks down to a double-height garage. Light timber runs through every floor.', b: { Type: 'House', Size: '6 x 13.5 m', Floors: '3 floors and a mezzanine', Location: 'Sing Buri', Year: '2024' }, do: D3, cr: OK, tag: ['House', 'Sing Buri'], main: ['fh-living', 'Mezzanine living room, design image'],
   rows: [[['fh-ext', 'Front, design image'], ['fh-ext2', 'Back, design image']], [['fh-garage', 'Garage, with the living room above'], ['fh-kitchen', 'Ground floor kitchen']], [['fh-living2', 'Mezzanine living room and bar']], ['say', 'Four plans', 'Parking and kitchen at the bottom, bedrooms on the top two floors'], [['fh-plan1', 'Ground floor', 1], ['fh-plan2', 'Mezzanine', 1]], [['fh-plan3', 'Second floor', 1], ['fh-plan4', 'Third floor', 1]], [['fh-master', 'Main bedroom'], ['fh-bed3', 'Third floor bedroom']]] },
 { f: 'tn-group', t: 'TN Group', lead: 'A factory facade. Perforated panels sit in black frames, hung in front of a curved wall. From a distance, holes of different density show the TN logo.', b: { Type: 'Factory facade', Area: '295 m²', Location: 'Samut Sakhon', Status: 'Built' }, cr: BW, pair: 'tn', full: 1,
   rows: [[['tn-close', 'Perforated panels and black frames standing off the curved wall']], ['say', 'Construction drawing', 'This elevation is the drawing laid over the first photo. The curve is the existing factory roof. The rectangles are the facade frames.'], [['tn-ele', 'Facade structure detail', 1]], [['tn-left', 'From the left'], ['tn-air', 'From above, with the full curved roof'], ['tn-right', 'From the right']]] },
 { f: 'machi-machi', t: 'Machi Machi', lead: 'A shopfront in Siam Square. A large logo panel on top, a white sign band in the middle and a glass shopfront on the ground floor.', b: { Type: 'Shopfront', Area: '36 m²', Location: 'Siam Square', Status: 'Built' }, cr: BW, pair: 'machi',
   rows: [['say', 'Logo panel', 'A steel box frame stands 20 cm off the existing wall to hide the light behind the logo. The drawing calls for grey aluminium composite. It was built in white.'], [['machi-ex', 'Logo panel frame', 1], ['machi-ele', 'Shopfront elevation', 1]], [['machi-wide', 'Design image of the full front']]] },
 { f: 'eclipse', t: 'Eclipse', lead: 'A prefab building with overlapping gables. The steel frame comes in 10 sets, ready to assemble.', b: { Type: 'Prefab building', Area: '36 m²', Location: 'Chanthaburi', Status: 'Photos taken during construction' }, cr: BW, main: ['ecl-render', 'Design image of Eclipse in a garden'], steel: 1,
   rows: [[['ecl-render', 'Design image in a garden']], ['say', '10 steel sets', 'Each colour is a different steel size. Every set has a code, such as <span class="nw">BW-A1</span> and <span class="nw">BW-C2</span>.'], [['ecl-explode', 'The whole building in parts', 1]], [['ecl-parts', 'Gable frame drawing with dimensions', 1]], [['ecl-shell', 'With walls and floor', 1], ['ecl-plan', 'Floor plan', 1]], ['say', 'On site', 'The frame is up. Roof and curved walls are being closed.'], [['ecl-site2', 'Front'], ['ecl-site1', 'Inside']], [['ecl-site3', 'Curved wall running down from the roof'], ['ecl-site4', 'Gap between the two gables']]] },
 { f: 'kritsada-nakorn', t: 'Kritsada Nakorn', lead: 'Interior renovation of a two-bedroom condo in Pattaya. Dark timber, grey fabric and warm hidden light run through every room.', b: { Type: 'Condo interior', Area: '120 m²', Location: 'Pattaya', Status: 'Completed Sep 2021' }, cr: OK, main: ['kri-living', 'The finished living room'],
   rows: [['say', 'Two bedrooms', 'The finished rooms follow the design: timber headboard panels, a patterned wall and hidden light. The cabinet colour and the lamps changed.'], [['kri-bed1', 'Dark timber room, design'], ['kri-bed3', 'Dark timber room, built']], [['kri-bed2', 'Grey room, design'], ['kri-bed4', 'Grey room, built']], ['say', 'Plan and materials', 'Timber, fabric and stone were chosen from real samples before drawing'], [['kri-plan', 'Floor plan', 1], ['kri-mat', 'Material board', 1]]] },
 { f: 'knock-down', t: 'Knock Down', lead: 'Prefab buildings from 12 to 33.6 m², designed as models. Each one has its own plan, exploded drawing and construction set.', b: { Type: 'Prefab buildings', Models: '4', Area: '12 to 33.6 m²' }, cr: BW, main: ['moonlight', 'Design image of Moonlight by the sea', 'moonlight'],
   rows: [['say', 'Moonlight', 'A 12 m² single bedroom. The curved gable roof runs down to become the walls, and the front is all glass.'], [['moon-a', 'Front'], ['moon-b', 'From the deck'], ['moon-c', 'From the side']], [['moon-plan', 'Floor plan', 1], ['moon-ex', 'Exploded drawing', 1]], ['say', 'Sunlight', 'A 33.6 m² house with a bedroom, a living room and a front deck. Perforated panels give shade.', 'sunlight'], [['sunlight', 'Design image']], [['sun-a', 'Front, by the beach'], ['sun-b', 'Front deck'], ['sun-c', 'Living room']], [['sun-plan', 'Floor plan', 1], ['sun-ex', 'Exploded drawing', 1]], ['say', 'Snowy Weizen', 'A 12 m² guest room. A box with rounded corners that opens to a deck.', 'snowy'], [['snowy', 'Design image']], [['snow-a', 'From the side'], ['snow-c', 'Front']], [['snow-plan', 'Floor plan', 1], ['snow-ex', 'Exploded drawing', 1]], ['say', 'Marshmello', 'A small 15 m² shop in 2 versions, a macaron cafe and a bakery', 'marshmello'], [['macaron', 'Macaron Cafe'], ['bakery', 'Bakery']], [['mac-plan', 'Macaron Cafe floor plan', 1], ['mac-ex', 'Macaron Cafe frame', 1]], [['bak-plan', 'Bakery floor plan', 1], ['bak-ex', 'Bakery frame', 1]]] },
 { f: 'tcc-business', t: 'TCC Business', lead: 'A facade over a commercial building. White perforated panels between two red corners, with some panels that open.', b: { Type: 'Building facade', Area: '105 m²', Location: 'Nonthaburi', Status: 'Built' }, cr: BW, pair: 'tcc',
   rows: [[['tcc-tall', 'The full front after installation'], ['tcc-street', 'Opening panels in the perforated skin'], ['tcc-low', 'Looking up from the street']]] },
 { f: 'homie-bar', t: 'Homie Bar', lead: 'A bar and restaurant in Silom. A long counter turns the corner in the middle of a dark room, and an open front with black posts faces the street.', b: { Type: 'Bar', Area: '70 m²', Location: 'Silom', Year: '2022', Status: 'Built' }, do: '3D images, drawings', tag: ['Bar', 'Silom'], main: ['homie', 'Front of the bar at night, design image'],
   rows: [['say', 'Design and built', 'The counter kept its place and its copper tone. The hanging lamps became small spotlights, and the chairs changed to cane.'], [['ho-in', 'Bar counter, design'], ['ho-in-real', 'Bar counter, built']], [['homie', 'Front, design'], ['ho-out-real', 'Front, built']]] },
 { f: 'napha-resort', t: 'Napha Resort', lead: 'Train carriages turned into resort rooms in Pak Chong. The red and gold outside stays, and the curved ceiling now covers a bedroom.', b: { Type: 'Train carriage rooms', Area: '70 m²', Location: 'Pak Chong', Status: 'Built' }, do: 'Design and drawings', tag: ['Resort', 'Pak Chong'], main: ['napha-day', 'A finished carriage room in the garden'],
   rows: [[['np-night', 'The carriages at night']], [['np-room', 'Bedroom under the curved ceiling'], ['np-bath', 'Bathroom with a free-standing tub']]] },
 { f: 'monstera-khlong-2', t: 'Monstera Khlong 2', lead: 'A canopy, balcony screens and sliding doors for a house, all cut with the same monstera leaf pattern.', b: { Type: 'Roof and facade', Location: 'Pathum Thani', Status: 'Built' }, cr: BW, tag: ['House', 'Pathum Thani'], half: 1, main: ['monstera', 'The finished canopy and balcony screens'],
   rows: [[['mo-panel', 'Balcony screens'], ['mo-corner', 'Corner screen, from inside']], ['say', 'Inside the house', 'The leaves return on two sliding doors and a room divider'], [['mo-door', 'Sliding door, orange wall'], ['mo-door2', 'Sliding door, green wall'], ['mo-screen', 'Room divider']]] },
 { f: 'lansaka-house', t: 'Lansaka House', lead: 'A two-storey house in Nakhon Si Thammarat. Two sloping roofs overlap, a balcony shades the open ground floor, and a tall glass wall is cut at an angle.', b: { Type: 'House', Floors: '2 floors', Area: '88 m²', Location: 'Nakhon Si Thammarat', Year: '2021', Status: 'Photos taken during construction' }, do: DD, tag: ['House', 'Nakhon Si Thammarat'], half: 1, main: ['lansaka', 'Lansaka House near the end of construction'],
   rows: [[['la-front', 'Front, with the balcony'], ['la-glass', 'The angled glass wall']]] },
 { f: 'bay-leaf-onsen', t: 'Bay Leaf Massage & Onsen', lead: 'Interior design for a massage and onsen house. Timber slats, plants and thin curtains divide the rooms, and a steel frame carries the upper floor.', b: { Type: 'Massage and onsen', Floors: '2 floors', Area: '165 m²', Location: 'Bangkok' }, cr: BW, tag: ['Massage and onsen', 'Bangkok'], main: ['onsen', 'Foot massage area, design image'],
   rows: [[['on-recep', 'Reception and stair'], ['on-hall', 'Upper floor']], ['say', 'Two floors', 'The onsen tubs and foot massage are on the ground floor. Three oil massage rooms and a relax zone sit above.'], [['on-section', 'Section through both floors', 1]], [['on-plan1', 'Ground floor and materials', 1], ['on-plan2', 'Upper floor and materials', 1]], [['on-beds', 'Oil massage rooms'], ['on-frame', 'Steel frame of the upper floor', 1]]] },
 { f: 'international-program', t: 'International Program', lead: 'A new facade for a four-storey school building. White, grey and dark brown panels wrap the upper floors above a glass ground floor.', b: { Type: 'School building facade', Floors: '4 floors', Area: '879 m²', Location: 'Pathum Thani' }, cr: BW, tag: ['Facade', 'Pathum Thani'], main: ['intl', 'The new facade, design image'],
   rows: [[['in-front', 'Front'], ['in-left', 'From the left'], ['in-corner', 'From the corner']], ['say', 'How it started', 'One box covers the upper floors. Its lower edge rises at the corner, where people on the road look first.'], [['in-old', 'Existing building', 1], ['in-box', 'One box, two sides', 1], ['in-lift', 'Lower edge raised at the corner', 1]]] },
 { f: 'may-market', t: 'May Market', lead: 'A sign tower for a market, 10 m tall and 2.5 m wide. Pink and white panels cover a steel frame, with LED lines and lit shop signs.', b: { Type: 'Sign tower', Size: '10 x 2.5 x 0.5 m', Area: '60 m²', Location: 'Samut Prakan', Year: '2021' }, cr: BW, tag: ['Sign tower', 'Samut Prakan'], main: ['mm-cover', 'From steel frame to finished sign, design image', '', 'mm-cover-t'],
   rows: [['say', 'Panels and light', 'The drawing counts 22 pink sheets and 9 white sheets of aluminium composite'], [['mm-sign', 'Sizes and materials', 1]], ['say', 'Steel frame', 'H-beams and box steel stand on steel piles driven 3 m into the ground'], [['mm-frame', 'Frame, base and piles', 1]], [['mm-ele', 'All four sides', 1], ['mm-steel', 'Frame drawing', 1]]] },
 { f: 'r941-golf-cafe', t: 'R941 Golf Cafe', lead: 'A small white cafe on Rama 9. Timber slats wrap the order window and the door, with a bench and plants along the front.', b: { Type: 'Cafe', Area: '40 m²', Location: 'Rama 9' }, do: DD, tag: ['Cafe', 'Rama 9'], main: ['r941', 'Order window and entrance, design image'],
   rows: [[['r9-side', 'Long side']], [['r9-room', 'Slatted door and seating'], ['r9-window', 'Deep timber window frames']]] },
 { f: 'green-cafe', t: 'Green Cafe', lead: 'A white cafe by the sea in Khanom. Two green arches open the front, a wide one for the bar and a narrow one for the door.', b: { Type: 'Cafe', Area: '100 m²', Location: 'Khanom' }, do: D3, tag: ['Cafe', 'Khanom'], main: ['greencafe', 'Front with two arches, design image'],
   rows: [[['gc-bar', 'Bar inside the arch'], ['gc-booth', 'Booths under lit arches']], [['gc-window', 'Window seat facing the sea']]] },
 { f: 'pramahajadi', t: 'Pramahajadi', lead: 'A golden pagoda over an open hall with columns on every side. Small spires mark the corners, and a pond in front mirrors the whole building.', b: { Type: 'Pagoda', Area: '1,500 m²' }, do: '3D images', tag: ['Pagoda', '3D images'], main: ['pramaha', 'The pagoda across the pond, design image'],
   rows: [[['pr-front', 'Front'], ['pr-road', 'From the road']]] },
 { f: 'four-facades', t: 'Four Facades', lead: 'Facade designs for four buildings. One idea leads each front: curved fins, small scales, a red panel or vertical fins.', b: { Type: 'Building facades', Location: 'Bang Phlat, Rat Burana, Ngam Wong Wan, Sukhumvit 64' }, do: 'Design', cr: BW, tag: ['Facade', '4 buildings'], main: ['udom', 'Udom Mansion, design image', 'udom'],
   rows: [['say', 'Udom Mansion', 'Lit fins run from top to bottom. Each one bends a little lower than the last, so a wave crosses the front.'], [['udom-d', 'Fins and sign']], ['say', 'Intouch Medicare', 'Small fan-shaped scales fill a green frame. The colour shifts from white at the top to green and blue at the bottom.', 'intouch'], [['intouch', 'Clinic front, design image']], ['say', 'Pho Thong 9', 'A red perforated panel runs up one bay of a white building and carries the shop sign', 'pothong'], [['pothong', 'Street front, design image']], ['say', 'Co-working Space', 'White frames hold dark vertical fins of different widths on both street sides', 'cowork'], [['cowork', 'Corner view, design image']]] }];
/* ห้องในโรงพยาบาล [เลข, ชื่อ, ตำแหน่ง x z, รูป] */
const PLACES = [['1.1', 'Storage', 6.8, 3.47, 'th-store-3d'], ['1.2', 'Treatment room', 5.5, 3.47, 'th-treat'], ['2', 'Surgery prep', .62, 2.27, 'th-prep-3d'], ['3', 'Staff room', .56, .7, 'th-staff'], ['4', 'Exam room', 1.78, .7, 'th-exam-3d'], ['5', 'Supervisor', 6.52, .7], ['6', 'Blood draw', 5.4, .7], ['7', 'Waiting area', 3.55, .8, 'th-wait'], ['8', 'Service counter', 3.7, 3.52, 'th-counter']];

/* ---------- ทุกหน้าในหนึ่งภาษา ---------- */
const build = () => {
const spots = PLACES.map(([k, t, x, z]) => `<span data-k="${k}" data-at="${x} .5 ${z}">${_(t)}</span>`).join('');
const say = (when, title, text, { tag = '', cls = '', h = 'h2', more = '', pre = '' } = {}) => `<div class="say${cls && ' ' + cls}" data-in="${when}">${pre}${tag ? tags(tag) : ''}<div class="cap"><${h} class="huge"${en(_(title))}>${_(title)}</${h}>${text ? `<p>${_(text)}</p>` : ''}${more}</div></div>`;
const cell = (w, inner, cls = '') => { const has = w[9], body = `${inner}<div class="cap"><h3>${nm(w[1])}</h3><p>${meta(w)}</p></div>`; return `<li class="cell${cls && ' ' + cls}">${has ? `<a href="${href(w)}">${body}</a>` : `<div>${body}</div>`}</li>`; };
const ang = (n, alt, sizes) => `<div class="ang">${img(n, _(alt), { eager: 1, sizes })}</div>`;
const HALF = '(max-width:760px) 100vw, 50vw';
/* ฉาก Soundvision  data-l ชั้นในโมเดล  data-at จุดที่ป้ายเกาะ  data-t และ data-in ช่วงที่โผล่ตามการเลื่อน */
const lab = (l, at, t, s) => `<span class="lb${s ? '' : ' rm'}" data-l="${l}" data-at="${at}" data-t="${s ? '.30 .37 .50 .54' : '.575 .605 .628 .65'}"><b>${s ? `<span class="lg">${_(t)}</span><span class="sm">${_(s)}</span>` : _(t)}</b></span>`;
const tx = (when, t, p, more = '') => `<div class="tx${more && ' last'}" data-in="${when}"><h2 class="huge"${en(_(t))}>${_(t)}</h2><p>${_(p)}</p>${more}</div>`;
const sound = () => `<section class="sv" aria-label="Soundvision"><div class="stage"><canvas aria-hidden="true"></canvas><div class="real">${img('sv-photo', _('The finished Soundvision building'), { sizes: '(max-aspect-ratio:12/7) 172vh, 100vw' })}</div><i class="ln" aria-hidden="true"></i>
<div aria-hidden="true">${lab(5, '.3 7.3 -14', 'Roof', 'Roof')}${lab(4, '0 6.2 -16.6', 'Perforated skin', 'Skin')}${lab(3, '.86 4.9 -17.4', 'Office floor', 'Office')}${lab(2, '-2.79 3.5 -17.4', 'Low roof and canopy', 'Canopy')}${lab(1, '-2.79 1 -17.4', 'Showroom floor', 'Showroom')}${lab(1, '-2.1 2.62 -5.4', 'Display wall')}${lab(1, '3.2 .6 -8.6', 'Reception')}${lab(1, '7.8 .3 -3.7', 'Meeting room')}${lab(1, '9.6 .2 -9.2', 'KTV room')}</div>
${tx('-1 0 .10 .15', 'Soundvision', 'Showroom, office and warehouse')}
${tx('.30 .37 .49 .535', 'Built like<br>a speaker', 'A perforated white skin wraps the upper floor')}
${tx('.73 .75 .785 .805', 'Inside<br>the showroom', 'Display wall, mixer counter and reception')}
${tx('.965 .99 2 3', 'Soundvision', 'The finished building', `<a class="go" href="work/soundvision.html">${_('View project')}</a>`)}
</div></section>`;
page('index.html', `${NAME} | ${_(DC)}`, _(TAG), () => `
<section class="hero th" aria-label="${_('Thaksin Hospital surgical department')}">
<div class="stage"><canvas aria-hidden="true"></canvas>
${ang('th-desk', 'The finished service counter, with a blue line on the floor curving around it', '(max-aspect-ratio:1/1) 100vw, 50vw')}
${ang('th-way', 'The finished corridor, looking from the main hall to the entrance doors', '(max-aspect-ratio:1/1) 100vw, 50vw')}
${ang('th-wait-t', 'The finished main hall, looking over the counter to the waiting area', '(max-aspect-ratio:1/1) 100vw, 50vw')}
<div class="marks" aria-hidden="true">${spots}</div>
${say('-1 0 .03 .07', 'Facades, interiors and prefab buildings, designed and drawn to be built', '', { cls: 'first', h: 'h1', pre: '<a class="cue" href="#works"><span>' + _('Skip to work') + '</span></a>' })}
${say('.225 .265 .325 .35', 'Thaksin Hospital<br>Surgical department', 'Interior design, Surat Thani')}
${say('.355 .385 .43 .45', '9 areas<br>in one department', 'A blue line on the floor runs from the door to the counter and the waiting area')}
${say('.455 .485 .525 .55', 'Lights on', 'Hidden light follows the curved ceiling, from the corridor to the hall')}
${say('.835 .885 .95 .98', 'Service counter', 'A blue floor line curves around it', { cls: 'sh' })}
${say('1.145 1.195 1.26 1.29', 'Corridor', 'From the main hall to the entrance doors', { cls: 'sh' })}
${say('1.45 1.51 9 9', 'Main hall', 'Over the counter to the waiting area', { cls: 'sh last', more: `<a class="go" href="work/thaksin-hospital.html">${_('View project')}</a>` })}
<div class="angles" role="group" aria-label="${_('Choose a finished view')}">${['Counter', 'Corridor', 'Main hall'].map(t => `<button aria-pressed="false">${_(t)}</button>`).join('')}</div>
</div>
</section>
${sound()}
<section class="works" id="works"><h2 class="huge">${_('Recent work')}</h2>
<ul class="grid">
${cell(W('Wine Cellar'), `<div class="wipe" style="--fy:45%">${layers('wine', { sizes: '100vw' })}</div>`, 'wide')}
${cell(W('Thaksin Hospital Walkway'), `<div class="wipe">${layers('walk', { sizes: HALF })}</div>`)}
${['Pool Villa Khanom', 'Marble House', 'Sandhaven', 'Dr. Yok Clinic', 'Space Cherngtalay', 'Twin Legacy House', 'House Catalog', 'Golf House', 'Family Home'].map(n => { const big = n === 'Marble House' || n === 'Space Cherngtalay'; return cell(W(n), img(W(n)[0], alt(W(n)), { sizes: big ? '100vw' : HALF }), big ? 'wide' : ''); }).join('\n')}
</ul>
<a class="all" href="works.html">${_('See all % projects', WORKS.length)}</a></section>
<section class="do" aria-label="${_('What we do')}"><div class="pane"><canvas aria-hidden="true"></canvas><svg class="leader" aria-hidden="true"><polyline pathLength="1"/><rect width="8" height="8"/></svg><h2 class="huge">${_('What we do')}</h2>
<div class="serv">${SERVICES.map(([k, t, d], i) => `<div class="row${i ? '' : ' open'}"><h3><button aria-expanded="${!i}" aria-controls="s-${k}"><span>${_(t)}</span></button></h3><div class="fold" id="s-${k}"><div><p>${_(d)}</p><a class="go" href="works.html#${k}">${_('View % projects', count(k))}</a></div></div></div>`).join('')}</div>
</div></section>`, { cur: 'home', cls: 'home', js: ['thaksin.js', 'soundvision.js', 'services3d.js'] });

/* ---------- ผลงาน ---------- */
page('works.html', `${_('Work')} | ${NAME}`, _('% projects, designed and drawn for construction', WORKS.length), () => `
<div class="head"><h1 class="huge">${_('Work')}</h1></div>
<div class="bar"><div class="filter" role="group" aria-label="${_('Filter projects')}">${TYPES.filter(([k]) => k !== 'real').map(([k, t]) => `<button data-k="${k}" data-n="${count(k)}" data-r="${WORKS.filter(w => w[7] && (k === 'all' || w[2] === k)).length}" aria-pressed="${k === 'all'}"><span>${_(t)}</span> <small>${count(k)}</small></button>`).join('')}</div><div class="side"><button class="only" aria-pressed="false">${_('Site photos only')}</button><div class="view" role="group" aria-label="${_('View as')}"><button data-v="grid" aria-pressed="true" aria-label="${_('Images')}" title="${_('Images')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 2.5h6v6h-6zM11.5 2.5h6v6h-6zM2.5 11.5h6v6h-6zM11.5 11.5h6v6h-6z"/></svg></button><button data-v="list" aria-pressed="false" aria-label="${_('List')}" title="${_('List')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 4.5h16M2 10h16M2 15.5h16"/></svg></button></div></div><i class="rule" aria-hidden="true"></i></div>
<button class="now"><b><span>${_('All')}</span> <small>${count('all')}</small></b>${_('Change filter')}</button>
<ul class="wall grid">${WORKS.map((w, i) => { const inner = `<div class="pic">${img(w[0], alt(w), { sizes: HALF, eager: i < 2 })}</div><div class="cap"><h2>${nm(w[1])}</h2><p>${meta(w)}</p><p class="did">${_(w[6])}</p></div>`;
  return `<li id="p-${w[0]}" class="card cell" data-k="${w[2]}${w[7] ? ' real' : ''}" style="view-transition-name:w${i}">${w[9] ? `<a href="${href(w)}">${inner}</a>` : `<div>${inner}</div>`}</li>`; }).join('')}</ul>
<p class="credit">${_('Some projects were done under % and %', [BW, OK, TN3, DCF].join(', '), DO)}</p>`, { cur: 'works', pic: 'works' });

/* ---------- บริการ ---------- */
page('services.html', `${_('Services')} | ${NAME}`, _('3D images, plans, material boards, detail and exploded drawings for facades, interiors and prefab buildings'), () => `
<div class="head"><h1 class="huge">${_('Services')}</h1><p>${_('Everything from the first image to the drawings the builders use on site')}</p></div>
<section class="stack" aria-label="${_('What you get in one project')}">${GET.map(([t, d, n, w], i) => `<article id="get-${i + 1}" class="sheet${i % 2 ? ' dk' : ''}${n === 'sunlight' ? ' ph' : ''}"><div><h2 class="huge">${_(t)}</h2><p>${_(d)}</p><p class="from">${_('From %', w)}</p></div><figure>${img(n, _('% from %', _(t), w), { sizes: '(max-width:760px) 100vw, 60vw' })}</figure></article>`).join('')}</section>
<section class="kinds"><h2 class="huge">${_('Project types')}</h2><ul>${SERVICES.map(([k, t, d]) => `<li><a href="works.html#${k}"><h3 class="mid">${_(t)}</h3><p>${_(d)}</p><span class="go">${_('View % projects', count(k))}</span></a></li>`).join('')}</ul></section>`, { cur: 'services', pic: 'services' });

/* ---------- หน้างาน ---------- */
const row = up => r => { if (r[0] === 'say') return `<div class="note"${r[3] ? ` id="${r[3]}"` : ''}><h2 class="mid">${_(r[1])}</h2><p>${_(r[2])}</p></div>`;
  const a = r.map(([n]) => SIZE[n][0] / SIZE[n][1]), sum = a.reduce((x, y) => x + y, 0), full = r.length === 1 && !r[0][2] && SIZE[r[0][0]][0] >= 1600;
  /* รูปในแถวเดียวกันสูงเท่ากันโดยไม่ตัด และรูปเล็กไม่ถูกขยายเกินไป */
  const cap = Math.round(Math.min(1680, sum * 860, ...r.map(([n], i) => SIZE[n][0] * 1.75 * sum / a[i])));
  return `<div class="r${full ? ' full' : ''}" style="grid-template-columns:${a.map(x => `minmax(0,${x.toFixed(3)}fr)`).join(' ')}${full ? '' : `;max-width:${cap}px`}">${r.map(([n, c, pp], i) => `<figure${pp ? ' class="paper"' : ''}>${img(n, _(c), { sizes: `(max-width:760px) 100vw, ${Math.round(a[i] / sum * 100)}vw` })}<figcaption>${_(c)}</figcaption></figure>`).join('')}</div>`; };
/* งาน Eclipse: ปกเป็นโครงเหล็ก 3D ที่ประกอบตัวเองตามการเลื่อน */
const steel = up => `<section class="hero ecl" data-from=".44" aria-label="Eclipse"><div class="stage"><canvas aria-hidden="true"></canvas>${img('ecl-site2', _('The Eclipse frame on site in Chanthaburi'), { eager: 1, cls: 'shot' })}<div class="marks" aria-hidden="true" lang="en"></div>
${say('-1 0 .55 .59', 'Eclipse', '10 steel sets, each with its own code and dimensions', { cls: 'first', h: 'h1', tag: ['Prefab', 'Chanthaburi'] })}
${say('.63 .67 .72 .77', 'Assembled<br>into one', '5.20 m wide and 8.00 m long, as drawn')}
${say('.9 .96 2 2', 'On site', 'Chanthaburi, during construction', { cls: 'last' })}</div></section>`;
/* งานโรงพยาบาล: ผัง 3D หมุนได้ กดชื่อห้องแล้วกล้องไปหา */
const REAL = ['th-treat', 'th-staff', 'th-wait', 'th-counter'];
const plan = up => `<section class="hero th plan" data-mode="plan" aria-label="${_('3D plan of the surgical department')}"><div class="stage"><canvas aria-hidden="true"></canvas><div class="marks" aria-hidden="true">${spots}</div>${img('th-plan', _('Surgical department plan from above'), { cls: 'flat' })}
<div class="head3"><h2 class="huge">${_('Room by room')}</h2><p><span class="fine">${_('Drag to turn the plan. ')}</span>${_('Pick a room to move closer.')}</p><button class="lamp" aria-pressed="false">${_('Lights')}</button></div>
<div class="rooms" role="group" aria-label="${_('Choose a room')}">${PLACES.map(([k, t, x, z]) => `<button data-k="${k}" data-at="${x} .5 ${z}" aria-pressed="false"><small>${k}</small>${_(t)}</button>`).join('')}</div>
<div class="peek" aria-live="polite">${PLACES.filter(p => p[4]).map(([k, t, , , n]) => `<figure data-k="${k}" hidden>${img(n, _(REAL.includes(n) ? '%, built' : '%, design image', _(t)), { sizes: '30vw' })}<figcaption>${_(REAL.includes(n) ? 'Built' : 'Design image')}</figcaption></figure>`).join('')}</div>
</div></section>`;
CASES.forEach((c, i) => { const nx = CASES[(i + 1) % CASES.length], np = nx.main ? nx.main[0] : PAIR[nx.pair].real[0], facts = Object.entries({ ...c.b, Scope: c.do || DC, Credit: c.cr || '' }).filter(([, x]) => x), tg = c.tag || [c.b.Type, c.b.Location], head = `<div class="cap"><h1 class="giant"${en(nm(c.t))}>${nm(c.t)}</h1></div>`;
  const pic = () => c.main[3] ? `<picture><source media="(max-aspect-ratio:1/1)" srcset="${AS}img/${c.main[3]}.webp">${img(c.main[0], _(c.main[1]), { eager: 1 })}</picture>` : img(c.main[0], _(c.main[1]), { eager: 1 });
  page(`work/${c.f}.html`, `${nm(c.t)} | ${NAME}`, _(c.lead), up => `
${c.steel ? steel(up) : `<section class="cover ${c.pair ? c.full ? 'whole pairs' : 'split pairs' : c.half ? 'split' : 'whole'}"${c.main?.[2] ? ` id="${c.main[2]}"` : ''}>${c.pair ? cmp(c.pair, { eager: 1, sizes: c.full ? '100vw' : '(max-width:760px) 100vw, 60vw' }) : c.half ? `<div class="half">${pic()}</div>` : pic()}<div class="name">${c.pair ? sw(c.pair) : tags(tg)}${head}</div></section>`}
<section class="brief"><dl>${facts.map(([k, v]) => `<div><dt>${_(k)}</dt><dd>${k === 'Credit' ? v : _(v)}</dd></div>`).join('')}</dl><p class="lead">${_(c.lead)}</p></section>
${c.plan ? plan(up) : ''}
<div class="rows">${c.rows.map(row(up)).join('\n')}</div>
<a class="next" href="${nx.f}.html">${img(np, '')}<div class="cap"><span>${_('Next project')}</span><b class="giant"${en(nm(nx.t))}>${nm(nx.t)}</b></div></a>`, { cur: 'works', cls: 'case', pic: c.main ? c.main[0] : PAIR[c.pair].real[0], js: c.steel ? 'hero.js' : c.plan ? 'thaksin.js' : '' }); });

};
for (LANG of ['en', 'th']) build();

/* ---------- รายการค้นหา ----------
   k ชนิด  u ที่อยู่  i รูป  t ชื่อ [อังกฤษ, ไทย]  d คำอธิบาย [อังกฤษ, ไทย]  x คำค้นเพิ่ม (พิมพ์ไทยในหน้าอังกฤษก็เจอ) */
const both = f => ['en', 'th'].map(l => { LANG = l; return f().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }), MORE = { facade: 'facade façade front cladding หน้าอาคาร เปลือกอาคาร รีโนเวท', inside: 'interior ตกแต่งภายใน อินทีเรีย รีโนเวท', knock: 'prefab prefabricated knock down modular knockdown สำเร็จรูป บ้านน็อคดาวน์', build: 'building house อาคาร บ้าน' };
const lost = () => Object.keys(SPOKEN).filter(k => !WORKS.some(w => w[1] === k));
const room = PLACES.map(([k, t, , , n]) => ({ k: 'room', u: `work/thaksin-hospital.html#room-${k}`, i: n || 'th-plan', t: both(() => _(t)), d: both(() => _('Room in Thaksin Hospital')), x: '' }));
// ชื่องานอังกฤษที่คนอาจพิมพ์เป็นไทย ใช้ค้นหาอย่างเดียว ไม่แสดงบนเว็บ
const SPOKEN = { 'Marble House': 'มาร์เบิล เฮาส์ บ้านหินอ่อน', 'Soundvision': 'ซาวด์วิชั่น ซาวด์วิชัน', 'Space Cherngtalay': 'สเปซ เชิงทะเล', 'Sandhaven': 'แซนด์เฮเว่น แซนด์เฮเวน', 'Twin Legacy House': 'ทวิน เลกาซี่ เฮาส์', 'Golf House': 'กอล์ฟ เฮาส์', 'Family Home': 'แฟมิลี่ โฮม', 'TN Group': 'ทีเอ็น กรุ๊ป', 'Machi Machi': 'มาชิ มาชิ', 'Kritsada Nakorn': 'กฤษดานคร', 'Eclipse': 'อีคลิปส์', 'TCC Business': 'ทีซีซี', 'Napha Resort': 'นภา รีสอร์ท', 'Moonlight': 'มูนไลท์', 'R941 Golf Cafe': 'กอล์ฟ คาเฟ่', 'International Program': 'อินเตอร์ นานาชาติ โรงเรียน', 'Homie Bar': 'โฮมมี่ บาร์', 'Sunlight': 'ซันไลท์', 'Bay Leaf Massage & Onsen': 'เบย์ลีฟ ออนเซ็น นวด', 'Co-working Space': 'โคเวิร์กกิ้ง สเปซ coworking', 'Lansaka House': 'ลานสกา', 'Snowy Weizen': 'สโนวี่ ไวเซ่น', 'Udom Mansion': 'อุดม แมนชั่น', 'Green Cafe': 'กรีน คาเฟ่', 'Marshmello': 'มาร์ชเมลโล', 'Intouch Medicare': 'อินทัช เมดิแคร์', 'Pramahajadi': 'พระมหาเจดีย์', 'May Market': 'เมย์ มาร์เก็ต ตลาด' };
const FIND = [
 ...WORKS.map(w => { const c = w[9] && CASES.find(c => c.f === w[9]); return { k: 'work', u: w[9] ? href(w) : `works.html#p-${w[0]}`, i: w[0], t: both(() => nm(w[1])), d: both(() => meta(w)), x: [...both(() => _(TYPES.find(t => t[0] === w[2])[1])), MORE[w[2]], SPOKEN[w[1]] || '', ...both(() => _(w[6])), ...(c ? [c.b.Year, /\d/.test(c.b.Status || '') && c.b.Status].filter(Boolean).flatMap(v => both(() => _(v))) : []), ...(w[7] ? both(() => _('Built')) : []), ...(c ? both(() => _((c.rows.find(r => r[1] === w[1]) || [])[2] || c.lead)) : [])].join(' ') }; }),
 ...SERVICES.map(([k, t, d, im]) => ({ k: 'service', u: `works.html#${k}`, i: im[0], t: both(() => _(t)), d: both(() => _('Service')), x: [...both(() => _(d)), MORE[k]].join(' ') })),
 ...GET.map(([t, d, n], i) => ({ k: 'service', u: `services.html#get-${i + 1}`, i: n, t: both(() => _(t)), d: both(() => _('What you get')), x: both(() => _(d)).join(' ') })),
 ...room, { k: 'contact', u: '#contact', i: 'kri-living', t: both(() => _('Contact')), d: [MAIL, MAIL], x: 'email mail quote price อีเมล ราคา จ้าง' }];
fs.writeFileSync(path.join(ROOT, 'search-data.js'), '/* สร้างจาก tools/build.mjs อย่าแก้ตรงนี้ */\nwindow.FIND = [\n' + FIND.map(f => JSON.stringify({ ...f, s: SIZE[f.i][0] > 900 ? 1 : 0 })).join(',\n') + '];\n');
if (miss.size) { console.error('ยังไม่มีคำแปลใน tools/th.mjs:\n' + [...miss].map(m => '  ' + m).join('\n')); process.exitCode = 1; }

{ const no = FIND.filter(f => !fs.existsSync(path.join(ROOT, 'img/thumb', f.i + '.webp'))); if (no.length) console.log('ยังไม่มีรูปย่อหน้าค้นหา ให้รัน python3 -I tools/thumbs.py:', no.map(f => f.i).join(' ')); }

if (lost().length) console.log('ชื่อใน SPOKEN ที่ไม่ตรงกับงาน:', lost().join(', '));

/* ---------- คัดเฉพาะรูปที่ใช้ ---------- */
['th-wait-t', 'sv-photo-t'].forEach(n => used.add(n)); const src = path.join(ROOT, '../site/img'), out = path.join(ROOT, 'img'); fs.mkdirSync(out, { recursive: true }); let kb = 0;
used.forEach(n => [n, n + '-s'].forEach(f => { const a = path.join(src, f + '.webp'), b = path.join(out, f + '.webp'); if (!fs.existsSync(b) && fs.existsSync(a) && (f === n || SIZE[n][0] > 900)) fs.copyFileSync(a, b); if (fs.existsSync(b)) kb += fs.statSync(b).size / 1024; }));
console.log('หน้า', 3 + CASES.length, 'x 2 ภาษา  ค้นหาได้', FIND.length, 'รายการ  งาน', WORKS.length, 'รูป', used.size, Math.round(kb) + ' KB', TYPES.map(([k]) => k + count(k)).join(' '));
{ const no = [...SHARED].filter(n => !fs.existsSync(path.join(ROOT, 'img/share', n + '.jpg'))); fs.writeFileSync(path.join(ROOT, 'tools/share.json'), JSON.stringify([...SHARED].sort())); if (no.length) console.log('ยังไม่มีภาพตอนแชร์ ให้รัน python3 -I tools/share.py:', no.join(' ')); }
