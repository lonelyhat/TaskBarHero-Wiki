(() => {
  'use strict';
  const d = window.TBH;
  const $ = (id) => document.getElementById(id);
  const content = $('content');
  const paths = {
    home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    chest:'<path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3m-9 0H3v7a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-7h-8m-2-1h2v5h-2z"/>',
    gem:'<path d="m3 9 4-5h10l4 5-9 12Zm0 0h18M10 4 8 9l4 12 4-12-2-5"/>',
    shield:'<path d="m12 3 8 3v6c0 4.5-4 7.3-8 9-4-1.7-8-4.5-8-9V6Z"/><path d="m9 12 2 2 4-4"/>',
    bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
    book:'<path d="M5 4h14v16H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2m-2 14a2 2 0 0 1 2-2h13M8 8h7"/>',
    layers:'<path d="m3 8 9-5 9 5-9 5Zm0 4 9 5 9-5M3 16l9 5 9-5"/>',
    search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    guild:'<path d="M6 3h12v18l-6-3-6 3zm3 7h6m-3-3v7"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  };
  const icon = (id) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id] || ''}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

  if (!d) {
    content.innerHTML = '<p class="notice">数据文件未加载，请确认 assets/catalog.js 与首页一起放在本站目录。</p>';
    return;
  }
  $('version').textContent = d.version;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = (n) => n == null ? '—' : n.toLocaleString('zh-CN', {maximumFractionDigits: 4});
  const probability = (n) => n === 0 ? '0%' : n < 0.00000001 ? '<0.00000001%' : n.toLocaleString('zh-CN',{maximumFractionDigits:n < 0.01 ? 8 : 4}) + '%';
  const names = {home:'总览',guild:'公会',items:'装备与材料',relics:'圣物与圣物匣',boxes:'宝箱掉落'};
  const parts = {MAINWEAPON:'主武器',WEAPON:'主武器',SUBWEAPON:'副武器',HELMET:'头盔',ARMOR:'盔甲',GLOVES:'手套',BOOTS:'鞋子',AMULET:'护符',RING:'戒指',EARRING:'耳环',EARING:'耳环',BRACER:'护腕'};
  const types = {GEAR:'装备',MATERIAL:'材料'};
  const recipe = {DECORATION:'装饰',ENGRAVING:'雕刻',INSCRIPTION:'铭文'};
  const aliases = ['爆伤','火伤','减cd','回血'];
  const expanded = ['暴击伤害','火焰伤害','冷却缩减','生命恢复'];
  const normalize = (s) => String(s ?? '').normalize('NFKC').toLowerCase().trim();
  const matches = (word, ...fields) => {
    let term = normalize(word);
    aliases.forEach((alias, i) => { term = term.replaceAll(alias, expanded[i]); });
    const hay = normalize(fields.join(' '));
    return term.split(/\s+/).every(part => hay.includes(part));
  };
  const boxesById = new Map(d.boxes.map(b => [b.id, b]));
  const coinsById = new Map(d.coins.offerings.map(o=>[o.id,o]));
  const relicById = new Map(d.relics.map(r=>[r.id,r]));
  const reliquaryById = new Map(d.reliquaries.map(r=>[r.id,r]));
  const itemRows = Object.entries(d.items);
  const grade = (key) => `<span class="grade ${esc(key)}">${esc(d.grades[key] || key || '—')}</span>`;
  const label = (key) => d.items[key]?.[0] || `#${key}`;
  const boxHref = (k) => `#boxes/${encodeURIComponent(k)}`;
  const itemHref = (k) => boxesById.has(k) ? boxHref(k) : coinsById.has(k) ? `#guild/coins/${k}` : relicById.has(k) || reliquaryById.has(k) ? `#relics/${encodeURIComponent(k)}` : `#items/${encodeURIComponent(k)}`;
  const a = (href, text, cls = 'row-link') => `<a class="${cls}" href="${esc(href)}">${esc(text)}</a>`;
  const sprite = (key, fallback = 'chest', size = '') => {
    const graphic = window.TBH_ICONS?.[key];
    const rarity = d.items[key]?.[2] || boxesById.get(key)?.grade || '';
    return `<span class="entity-icon ${esc(size)} ${esc(rarity)}" aria-hidden="true">${graphic ? `<i class="sprite-art sheet-${graphic[0]}" style="--col:${graphic[1]};--row:${graphic[2]}"></i>` : icon(fallback)}</span>`;
  };
  const entity = (key, text, href, fallback = 'chest', compact = false) => `<a class="entity row-link${compact ? ' compact' : ''}" href="${esc(href)}"${d.items[key]?.[1] ? ` title="${esc(d.items[key][1])}"` : ''}>${sprite(key,fallback)}<span>${esc(text)}</span></a>`;
  const originalName = en => en ? `<details class="original-name"><summary>英文名</summary><span lang="en">${esc(en)}</span></details>` : '';
  const field = (id, placeholder, value = '') => `<label class="field grow">${icon('search')}<input id="${id}" type="search" autocomplete="off" aria-label="${esc(placeholder)}" placeholder="${esc(placeholder)}" value="${esc(value)}"></label>`;
  const select = (id, name, options) => `<label class="field"><select id="${id}" aria-label="${esc(name)}"><option value="">${esc(name)}</option>${options.map(v => { const [key, title] = Array.isArray(v) ? v : [v,v]; return `<option value="${esc(key)}">${esc(title)}</option>`; }).join('')}</select></label>`;
  const button = (href, title, id, primary = false) => `<a class="button${primary ? ' primary' : ''}" href="${href}">${id ? icon(id) : ''}${esc(title)}</a>`;
  const sectionTabs = (links, current) => `<nav class="section-tabs" aria-label="本栏目录">${links.map(([link,text])=>`<a href="${esc(link)}" ${link===current?'aria-current="page"':''}>${esc(text)}</a>`).join('')}</nav>`;
  const heading = (title, description = '', action = '') => `<div class="heading"><div><h1>${esc(title)}</h1>${description ? `<p>${esc(description)}</p>` : ''}</div>${action}</div>`;
  const htmlTable = (headers, htmlRows, empty = '没有符合条件的记录。') => `<div class="table-wrap"><table><thead><tr>${headers.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${htmlRows.join('') || `<tr><td colspan="${headers.length}" class="empty">${esc(empty)}</td></tr>`}</tbody></table></div>`;
  const displayRange = ([n, low, high, step, u]) => low == null ? '—' : `${fmt(low)}${low === high ? '' : `–${fmt(high)}`}${u}`;

  function pagination(total, page, size) {
    const end = Math.max(1, Math.ceil(total / size));
    const jump = end > 3 ? `<form data-page-jump class="page-jump"><label>页码 <input aria-label="跳转页码" name="page" type="number" min="1" max="${end}" step="1" value="${page}" required></label><button class="button" type="submit">跳转</button></form>` : '';
    const first = end > 3 ? `<button type="button" class="button edge-page" data-page="1" ${page === 1 ? 'disabled' : ''}>首页</button>` : '';
    const last = end > 3 ? `<button type="button" class="button edge-page" data-page="${end}" ${page === end ? 'disabled' : ''}>末页</button>` : '';
    return `<nav class="pagination" aria-label="分页"><span role="status">${fmt(total)} 条记录 · 第 ${page} / ${end} 页</span>${end > 1 ? `<div class="page-actions">${first}<button type="button" class="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>上一页</button><button type="button" class="button" data-page="${page + 1}" ${page >= end ? 'disabled' : ''}>下一页</button>${last}</div>${jump}` : ''}</nav>`;
  }

  function bindPagination(panel, onPage) {
    const go = next => {
      onPage(next);
      panel.scrollIntoView({block:'start',behavior:'instant'});
      panel.focus({preventScroll:true});
    };
    panel.tabIndex = -1;
    panel.addEventListener('click', event => {
      const control = event.target.closest('[data-page]');
      if (control && !control.disabled) go(Number(control.dataset.page));
    });
    panel.addEventListener('submit', event => {
      const form = event.target.closest('[data-page-jump]');
      if (!form) return;
      event.preventDefault();
      go(form.elements.page.valueAsNumber);
    });
  }

  function listPage(panelId, filters, getRows, getCells, headers, size = 18) {
    const p = $(panelId);
    let page = 1;
    function draw() {
      const rows = getRows();
      page = Math.min(page, Math.max(1, Math.ceil(rows.length / size)));
      p.innerHTML = htmlTable(headers, rows.slice((page - 1) * size, page * size).map(getCells)) + pagination(rows.length, page, size);
    }
    const reset = () => { page = 1; draw(); };
    filters.forEach(id => {
      const field = $(id);
      field.addEventListener(field.matches('select, input[type=checkbox]') ? 'change' : 'input',reset);
    });
    bindPagination(p,next=>{ page = next; draw(); });
    draw();
    return reset;
  }

  function boxRow(b) {
    const totalSources = b.sources.length;
    return `<tr><td>${entity(b.id,b.name,boxHref(b.id))}</td><td>${grade(b.grade)}</td><td>${esc(b.kind)}</td><td class="num">${b.cooldown ? `${fmt(b.cooldown)} 秒` : '—'}</td><td class="num">${fmt(totalSources)}</td></tr>`;
  }
  const boxHeaders = ['宝箱','稀有度','获取方式','掉箱冷却','获取途径数'];

  function boxCard(b) {
    return `<a class="box-card ${esc(b.grade)}" href="${boxHref(b.id)}" title="${esc(b.en)}"><div class="box-card-top">${sprite(b.id,'chest','large')}<div>${grade(b.grade)}<span class="secondary">${esc(b.kind)}</span></div></div><h3>${esc(b.name)}</h3><div class="box-card-foot"><span>${b.cooldown ? `冷却 ${fmt(b.cooldown)} 秒` : `${fmt(b.sources.length)} 处可获取`}</span></div></a>`;
  }

  function home() {
    const latest = ['960111','961101','910651','920011','962111'].map(k => boxesById.get(k)).filter(Boolean);
    const sections = [
      ['#guild','公会','祭坛掉率、纪念币供奉、公会等级','193001','guild'],
      ['#items','装备与材料','装备属性、材料能洗出的词条与范围','300001','shield'],
      ['#relics','圣物与圣物匣','圣物属性、共鸣和供奉出率','710001','gem'],
      ['#boxes','宝箱掉落','去哪刷、多久掉一次、每件物品的开箱率','960111','chest'],
    ];
    content.innerHTML = `<section class="hero"><div class="hero-content"><div class="game-label">Task Bar Hero v${esc(d.version)}</div><h1>塔斯克巴英雄图鉴</h1><p>查宝箱掉率、装备词条和魔方供奉。</p></div><div class="hero-inventory" aria-hidden="true">${['310017','160205','710001','193001','790001','920011','110001','191101'].map(key=>sprite(key,'gem','large')).join('')}</div></section>
      <div class="archive-grid">${sections.map(([url,title,desc,key,iconName])=>`<a class="archive-card" href="${url}">${sprite(key,iconName,'large')}<span><strong>${title}</strong><small>${desc}</small></span></a>`).join('')}</div>
      <section aria-labelledby="featured"><div class="heading"><div><h2 id="featured">常查宝箱</h2><p>关卡宝箱与当前版本副本奖励</p></div>${a('#boxes','全部宝箱','heading-action')}</div><div class="box-grid featured">${latest.map(boxCard).join('')}</div></section>`;
  }

  function boxes() {
    const kinds = [...new Set(d.boxes.map(b => b.kind))];
    content.innerHTML = heading('宝箱与掉落', '点开宝箱就能看它在哪里掉、里面能开出什么。') +
      `<div class="filters">${field('query','搜索宝箱名称或编号')}${select('kind','全部类别',kinds)}${select('grade','全部稀有度',Object.entries(d.grades))}</div><div id="box-display" class="tabs"><button type="button" data-format="cards" aria-pressed="true">图鉴</button><button type="button" data-format="table" aria-pressed="false">列表</button></div><div id="list"></div>`;
    let page = 1;
    let mode = 'cards';
    function draw() {
      const filtered = d.boxes.filter(b => matches($('query').value,b.id,b.name,b.en) &&
        (!$('kind').value || b.kind === $('kind').value) && (!$('grade').value || b.grade === $('grade').value));
      const shown = filtered.slice((page-1)*18,page*18);
      const listing = mode === 'cards' ? `<div class="box-grid">${shown.map(boxCard).join('') || '<p class="empty">没有找到符合条件的宝箱。</p>'}</div>` : `<div class="grid-wrap">${htmlTable(boxHeaders,shown.map(boxRow))}</div>`;
      $('list').innerHTML = listing + pagination(filtered.length,page,18);
    }
    $('query').addEventListener('input',()=>{ page=1;draw(); });
    ['kind','grade'].forEach(id=>$(id).addEventListener('change',()=>{ page=1;draw(); }));
    bindPagination($('list'),next=>{ page=next;draw(); });
    $('box-display').addEventListener('click',event=>{ const b=event.target.closest('[data-format]');if(b){mode=b.dataset.format;$('box-display').querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));draw();} });
    draw();
  }

  function eligible(box, settings) {
    return box.loot.filter(row => (row[2] === '0' || settings.has(row[2])) && (!row[3] || settings.has(row[3])) && row[1] > 0);
  }

  function boxDetail(box, activeCondition) {
    const condition = [...new Set(box.loot.flatMap(row => [row[2] === '0' ? '' : row[2], row[3]]).filter(Boolean))];
    const contextName = {501:'已拥有猎手',601:'已拥有屠戮者',G:'已加入公会'};
    const sourceRows = box.sources.map(([id,kind,rate,raw]) => {
      const [name,act,stage,difficulty] = d.stages[id] || [id,'','',''];
      const tail = act && stage && !['资源圣所','黄金熔炉'].includes(kind) ? ` · ${esc(act)}-${esc(stage)}` : '';
      return `<tr><td class="source-name">${esc(name)}${tail}<span class="secondary">${esc(difficulty)}</span></td><td>${esc(kind)}</td><td class="num">${rate == null ? (kind === '首通奖励' && raw ? `×${fmt(raw)}` : '—') : probability(rate)}</td></tr>`;
    });
    content.innerHTML = `${a('#boxes','返回宝箱列表','back')}<div class="box-head">${sprite(box.id,'chest','large')}<div><h1>${esc(box.name)}</h1><div class="meta-line">${grade(box.grade)}${box.cooldown ? `<span class="pill">冷却 ${fmt(box.cooldown)} 秒</span>` : ''}${originalName(box.en)}</div></div></div>
      <div class="detail-columns"><section><h2>开箱能拿到什么</h2>${condition.length ? `<fieldset class="config"><legend>我的开箱条件</legend>${condition.map(key=>`<label><input type="checkbox" data-condition="${esc(key)}" ${activeCondition === key ? 'checked' : ''}>${esc(contextName[key] || key)}</label>`).join('')}</fieldset>` : ''}
      <div class="loot-controls">${field('reward-query','在这个箱子里找物品')}</div><div id="loot-table" class="grid-wrap"></div></section>
      <section><h2>去哪里拿这个箱子</h2><div class="grid-wrap source-table">${htmlTable(['关卡','获取方式','基础掉箱率'],sourceRows,'未找到这只箱子的关卡来源。')}<p class="table-note">实际出箱会受冷却和掉落加成影响。</p></div></section></div>`;
    const probabilityCell = (p) => `<td class="num number-accent">${esc(probability(p))}<span class="bar" aria-hidden="true"><i style="width:${Math.min(100,p).toFixed(4)}%"></i></span></td>`;
    const lootRows = () => {
      const flags = new Set([...content.querySelectorAll('[data-condition]:checked')].map(x => x.dataset.condition));
      const rows = eligible(box,flags);
      const summed = rows.reduce((sum,row) => sum + row[1],0);
      const query = $('reward-query').value;
      const matchItem = key => matches(query,key,label(key),d.items[key]?.[1]);
      const totals = new Map();
      for (const row of rows) for (const key of row[4]) totals.set(key,(totals.get(key) || 0) + row[1] / row[4].length);
      return [...totals].filter(([key])=>matchItem(key)).sort((a,b)=>b[1]-a[1]).map(([key,value])=>[key,value*100/summed]);
    };
    const updateLoot = listPage('loot-table',['reward-query'],lootRows,([key,rate])=>
      `<tr><td>${entity(key,label(key),itemHref(key),'shield')}</td><td>${grade(d.items[key]?.[2])}</td>${probabilityCell(rate)}</tr>`,['物品','稀有度','开箱获得率']);
    content.querySelectorAll('[data-condition]').forEach(el => el.addEventListener('change',updateLoot));
  }

  const itemTabs = [['#items','装备'],['#items/materials','材料'],['#items/ranges','词条范围']];
  const guildTabs = [['#guild','祭坛战利品'],['#guild/coins','纪念币供奉'],['#guild/stones','灵魂石掉率'],['#guild/levels','公会等级']];
  const relicTabs = [['#relics','圣物'],['#relics/reliquaries','圣物匣'],['#relics/drops','污染物掉率'],['#relics/offer','供奉出率']];
  const gradeOptions = Object.entries(d.grades);
  const offeringById = new Map(d.offerings.map(o => [o.id,o]));
  const poolsById = new Map();
  for (const pool of d.pools) {
    if (!poolsById.has(pool.id)) poolsById.set(pool.id, []);
    poolsById.get(pool.id).push(pool.values);
  }
  const kinds = {MAIN_WEAPON:'主武器',SUB_WEAPON:'副武器',HELMET:'头盔',ARMOR:'盔甲',GLOVES:'手套',BOOTS:'鞋子',AMULET:'护符',NECKLACE:'项链',RING:'戒指',EARRING:'耳环',EAR_RING:'耳环',BRACER:'护腕',BRACELET:'手镯',BELT:'腰带',TRINKET:'饰品'};
  const gearNames = {BOW:'弓',SWORD:'剑',AXE:'斧',DAGGER:'匕首',STAFF:'法杖',WAND:'魔杖',SCEPTER:'权杖',CROSSBOW:'弩',SHIELD:'盾牌',QUIVER:'箭袋',ORB:'法球',BOOK:'法典',TOME:'法典'};
  const slotName = slot => kinds[slot] || parts[slot] || '—';
  const cardTable = (title,headers,rows) => `<section class="section"><div class="heading"><h2>${esc(title)}</h2></div><div class="grid-wrap">${htmlTable(headers,rows)}</div></section>`;
  const rateCell = p => `<td class="num number-accent">${esc(probability(p))}</td>`;
  const timeIn = (value,unit) => value == null ? '—' : value ? `${fmt(value)} ${unit}` : '无';
  const summary = entries => `<dl class="feature-stats">${entries.map(([name,value])=>`<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  const materialName = key => `${label(key)}（${d.grades[d.items[key]?.[2]] || '—'}）`;
  const rangeRows = values => values.map(v=>`<tr><td>${esc(v[0])}</td><td class="num number-accent">${esc(displayRange(v))}</td></tr>`);
  const dropHeaders = ['宝箱','获取方式','掉箱冷却','开箱获得率'];

  function dropRow([key,rate], condition = '') {
    const b = boxesById.get(key);
    const href = boxHref(key) + (condition ? '/'+condition : '');
    return `<tr><td>${entity(key,b.name,href)}</td><td>${esc(b.kind)}</td><td class="num">${timeIn(b.cooldown,'秒')}</td>${rateCell(rate)}</tr>`;
  }

  function guild(key, stone) {
    const tab = key === 'levels' || key === 'stones' ? '#guild/' + key : '#guild';
    const tiers = ['','Ⅰ','Ⅱ','Ⅲ'];
    const altarOptions = d.guild.altars.map(t=>[t.tier,`${tiers[t.tier]} 阶 · ${label(t.stone)}`]);
    const stoneOptions = d.guild.altars.map(t=>[t.stone,label(t.stone)]);
    content.innerHTML = heading('公会') + sectionTabs(guildTabs,tab);
    if (key === 'levels') {
      content.innerHTML += '<div class="grid-wrap">' + htmlTable(['公会等级','升这一级需要','累计所需经验'],d.guild.levels.map(([level,total,increase])=>`<tr><td>${level} 级</td><td class="num">${fmt(increase)}</td><td class="num number-accent">${fmt(total)}</td></tr>`)) + '</div>';
      return;
    }
    if (key === 'stones') {
      content.innerHTML += `<div class="filters">${select('stone-choice','选择灵魂石',stoneOptions)}</div><div class="stone-recipe" id="stone-recipe"></div><div id="guild-list" class="grid-wrap"></div>`;
      $('stone-choice').value = Object.hasOwn(d.guild.stones,stone) ? stone : stoneOptions[0][0];
      $('stone-recipe').innerHTML = stoneOptions.slice(0,2).map(([from],i)=>{
        const [to] = stoneOptions[i+1];
        return `<div><span>8 ×</span>${entity(from,label(from),itemHref(from),'gem',true)}<span aria-label="合成">→ 1 ×</span>${entity(to,label(to),itemHref(to),'gem',true)}</div>`;
      }).join('');
      listPage('guild-list',['stone-choice'],()=>d.guild.stones[$('stone-choice').value || stoneOptions[0][0]],entry=>dropRow(entry,'G'),dropHeaders);
      return;
    }
    content.innerHTML += `<div class="filters">${select('altar-tier','选择祭坛档位',altarOptions)}</div><div id="altar-details"></div>`;
    $('altar-tier').value = altarOptions.some(([tier])=>String(tier) === stone) ? stone : '1';
    const draw = () => {
      const altar = d.guild.altars.find(t=>t.tier === Number($('altar-tier').value || '1'));
      const rewards = [['基础奖励',altar.base],['召唤者额外奖励',altar.owner],['协助者额外奖励',altar.helper],['击败额外奖励',altar.clear]].filter(([,count])=>count);
      const stats = summary([['挑战时限',timeIn(altar.hours,'小时')],['供奉冷却',timeIn(altar.cooldown,'小时')],['公会经验',`+${fmt(altar.exp)}`],...rewards.map(([name,count])=>[name,`${count} 份`])]);
      const rows = altar.loot.map(([item,rate])=>`<tr><td>${entity(item,label(item),itemHref(item),'gem')}</td><td>${grade(d.items[item]?.[2])}</td>${rateCell(rate)}</tr>`);
      const coinRate = altar.loot.filter(([id])=>coinsById.has(id)).reduce((sum,[,rate])=>sum+rate,0);
      $('altar-details').innerHTML = stats + `<div class="coin-callout">${sprite('160205','gem')}<span>每份战利品获得纪念币 <strong>${esc(probability(coinRate))}</strong></span>${button('#guild/coins','查纪念币供奉','gem')}</div>` +
        cardTable('每份战利品',['奖励','稀有度','每份掉率'],rows);
    };
    $('altar-tier').addEventListener('change',draw);
    draw();
  }

  function coinOffering(key) {
    const coin = coinsById.get(key) || coinsById.get('160205');
    const currentGrade = d.items[coin.id][2];
    const bandOptions = Object.entries(d.coins.bands);
    const bandId = 'coin-band';
    const controls = [bandId,'coin-hunter','coin-slayer'];
    const getResults = () => coin.outcomes[$(bandId).value || 'LV80_999'][Number($('coin-hunter').checked) + 2*Number($('coin-slayer').checked)];
    const navigation = d.coins.offerings.map(o=>{
      const rarity = d.items[o.id][2];
      return `<a class="coin-chip ${esc(rarity)}" href="${itemHref(o.id)}"${o.id === coin.id ? ' aria-current="page"' : ''}>${sprite(o.id,'gem')}<span>${esc(d.grades[rarity])}</span></a>`;
    }).join('');
    const sourceRows = d.guild.altars.flatMap(altar=>altar.loot.filter(([id])=>coin.id === id).map(([,rate])=>
      `<tr><td>${entity(altar.stone,`${altar.tier} 阶祭坛`,'#guild/altar/'+altar.tier,'guild',true)}</td>${rateCell(rate)}</tr>`));
    content.innerHTML = heading('公会纪念币供奉','在魔方供奉一枚纪念币，随机获得一件装备或一份材料。') + sectionTabs(guildTabs,'#guild/coins') +
      `<nav class="coin-picker" aria-label="纪念币稀有度">${navigation}</nav><div class="box-head">${sprite(coin.id,'gem','large')}<div><h2>${esc(label(coin.id))}</h2><div class="meta-line">${grade(currentGrade)}${originalName(d.items[coin.id][1])}</div></div></div>` +
      `<div class="coin-context"><div><h2>供奉条件</h2><p class="short-note">装备等级随最高等级英雄变化。选档位可查看对应的掉落。</p><div class="filters">${select(bandId,'装备等级档位',bandOptions)}</div><fieldset class="config"><legend>额外职业</legend><label><input id="coin-hunter" type="checkbox">已拥有猎手</label><label><input id="coin-slayer" type="checkbox">已拥有屠戮者</label></fieldset></div><div id="coin-summary"></div></div>` +
      `<section class="section"><div class="heading"><h2>每件物品的供奉出率</h2></div><div class="filters">${field('coin-query','搜索装备或材料')}${select('coin-kind','装备与材料',Object.entries(types))}${select('coin-grade','全部稀有度',gradeOptions)}</div><div id="coin-list" class="grid-wrap"></div></section>` +
      cardTable('这枚纪念币在哪里掉',['公会祭坛','每份战利品掉率'],sourceRows);
    $(bandId).value = 'LV80_999';
    const drawSummary = () => {
      const rows = getResults();
      const levels = new Set();
      const rates = {GEAR:0,MATERIAL:0};
      for (const [id,rate] of rows) {
        const item = d.items[id];
        rates[item[4]] += rate;
        if (item[4] === 'GEAR' && item[3]) levels.add(item[3]);
      }
      $('coin-summary').innerHTML = summary([['每次消耗',`1 枚币 + ${fmt(coin.gold)} 金币`],['所需魔方等级',`${fmt(coin.level)} 级`],
        ['可出装备等级',[...levels].sort((a,b)=>a-b).join('、')+' 级'],
        ['出装备',probability(rates.GEAR)],['出材料',probability(rates.MATERIAL)]]);
    };
    controls.forEach(id=>$(id).addEventListener('change',drawSummary));
    drawSummary();
    listPage('coin-list',[...controls,'coin-query','coin-kind','coin-grade'],()=>getResults().filter(([id])=>{
      const item = d.items[id];
      return matches($('coin-query').value,id,item[0],item[1]) && (!$('coin-kind').value || item[4] === $('coin-kind').value) &&
        (!$('coin-grade').value || item[2] === $('coin-grade').value);
    }),([id,rate])=>{
      const item = d.items[id];
      return `<tr><td>${entity(id,item[0],itemHref(id),item[4] === 'GEAR' ? 'shield' : 'gem')}</td><td>${grade(item[2])}</td><td>${item[3] ? `${item[3]} 级` : '材料'}</td>${rateCell(rate)}</tr>`;
    },['供奉结果','稀有度','等级／类型','每次供奉出率']);
  }

  function affixes(initial='') {
    const usable = d.mods.filter(m=>m.uses.length);
    content.innerHTML = heading('装备与材料') + sectionTabs(itemTabs,'#items/ranges') +
      `<div class="filters">${field('affix-query','搜索词条或材料',initial)}${select('tier','全部 T 级',Array.from({length:10},(_,i)=>[i+1,`T${i+1}`]))}${select('method','全部用途',Object.entries(recipe))}</div><div id="affix-list" class="grid-wrap"></div>`;
    listPage('affix-list',['affix-query','tier','method'],() => usable.filter(m=>{
      const method = $('method').value;
      return matches($('affix-query').value,m.id,m.values[0],m.uses.map(u=>label(u[0])).join(' ')) &&
        (!$('tier').value || m.tier === Number($('tier').value)) && (!method || m.uses.some(x=>x[2]===method));
    }),m=>{
      const uses = m.uses.filter(u=>!$('method').value || u[2] === $('method').value);
      const materials = [...new Set(uses.map(([id])=>id))];
      const slots = [...new Set(uses.map(([,group])=>d.groups[group] || '通用'))];
      return `<tr><td>${esc(m.values[0])}</td><td>T${m.tier}</td><td class="num number-accent">${esc(displayRange(m.values))}</td><td class="wrap material-cell"><div class="material-links">${materials.map(id=>entity(id,label(id),itemHref(id),'gem',true)).join('')}</div></td><td class="slot-cell">${slots.map(esc).join('、')}</td></tr>`;
    },['词条','等级','最低–最高','可用材料','装备部位']);
  }

  function items(materials = false) {
    const rows = itemRows.filter(([key,i])=>!i[5] && (materials ? i[4] === 'MATERIAL' : i[4] === 'GEAR' && !relicById.has(key) && !reliquaryById.has(key)));
    const slots = [...new Set(rows.map(([,i])=>i[6]).filter(Boolean))].map(key=>[key,slotName(key)]);
    const materialActions = new Map();
    for (const m of d.mods) for (const [id,,action] of m.uses) materialActions.set(id,action);
    const headers = materials ? ['材料','稀有度','用途'] : ['装备','稀有度','部位','等级'];
    content.innerHTML = heading('装备与材料') + sectionTabs(itemTabs,materials ? '#items/materials' : '#items') +
      `<div class="filters">${field('query',materials?'搜索材料名称':'搜索装备名称')}${select('item-kind',materials?'全部用途':'全部部位',materials?Object.entries(recipe):slots)}${select('item-grade','全部稀有度',gradeOptions)}</div><div id="list" class="grid-wrap"></div>`;
    listPage('list',['query','item-kind','item-grade'],() => rows.filter(([key,i])=>{
      const filter = materials ? materialActions.get(key) : i[6];
      return matches($('query').value,key,i[0],i[1],slotName(i[6]),gearNames[i[7]]) &&
        (!$('item-kind').value || filter === $('item-kind').value) && (!$('item-grade').value || i[2] === $('item-grade').value);
    }),([key,i])=>`<tr><td>${entity(key,i[0],itemHref(key),materials?'gem':'shield')}</td><td>${grade(i[2])}</td>${materials ? `<td>${esc(recipe[materialActions.get(key)] || '其他')}</td>` : `<td>${esc(slotName(i[6]))}</td><td class="num">${fmt(i[3])}</td>`}</tr>`,headers);
  }

  function itemDetail(key,item) {
    const [name,en,g,lv,type,deleted,slot,weapon,stats,pool,unique,description] = item;
    const material = type === 'MATERIAL';
    const effects = d.mods.filter(m=>m.uses.some(([id])=>id===key));
    const more = d.boxes.filter(b=>b.loot.some(row=>row[4].includes(key))).map(b=>`<tr><td>${entity(b.id,b.name,boxHref(b.id))}</td><td>${esc(b.kind)}</td><td>${grade(b.grade)}</td></tr>`);
    const attrs = stats.map(([stat,,,,value,unit,kind])=>`<tr><td>${esc(stat)}</td><td class="num number-accent">${fmt(value)}${esc(unit)}</td><td>${esc(kind)}</td></tr>`);
    const rolls = rangeRows(poolsById.get(pool) || []);
    const effectRows = effects.map(m=>{
      const slots = [...new Set(m.uses.filter(([id])=>id===key).map(([,group])=>d.groups[group] || '通用'))];
      return `<tr><td>${esc(m.values[0])}</td><td>T${m.tier}</td><td class="num number-accent">${esc(displayRange(m.values))}</td><td>${slots.map(esc).join('、')}</td></tr>`;
    });
    const statInfo = [grade(g),slot ? esc(slotName(slot)) : '',gearNames[weapon] || '',lv ? `等级 ${fmt(lv)}` : '',deleted ? '<span class="pill">旧物品</span>' : ''];
    content.innerHTML = a(material?'#items/materials':'#items',material?'返回材料列表':'返回装备列表','back') +
      `<div class="box-head">${sprite(key,material?'gem':'shield','large')}<div><h1>${esc(name)}</h1><div class="meta-line">${statInfo.filter(Boolean).join('<span>·</span>')}${originalName(en)}</div></div></div>` +
      (description ? `<p class="effect-copy">${esc(description)}</p>` : '') +
      (attrs.length ? cardTable('装备属性',['属性','数值','类型'],attrs) : '') +
      (rolls.length ? cardTable('固有属性随机范围',['属性','最低–最高'],rolls) : '') +
      (d.unique[unique] ? `<section class="section"><div class="heading"><h2>特殊效果</h2></div><p class="effect-copy">${esc(d.unique[unique])}</p></section>` : '') +
      (effectRows.length ? cardTable('这件材料能洗出的词条',['属性','等级','最低–最高','装备部位'],effectRows) : '') +
      (offeringById.has(key) ? `<div class="actions">${button('#relics/offer/'+key,'查看供奉出率','gem',true)}${button('#relics/drops/'+key,'查看掉率','chest')}</div>` : '') +
      (Object.hasOwn(d.guild.stones,key) ? `<div class="actions">${button('#guild/stones/'+key,'查看公会灵魂石掉率','guild',true)}</div>` : '') +
      (more.length && !offeringById.has(key) ? cardTable('可开出的宝箱',['宝箱','获取方式','稀有度'],more) : '');
  }

  function relicCatalog(isBox) {
    const rows = isBox ? d.reliquaries : d.relics;
    const colors = [...new Set(d.relics.map(r=>r.color))];
    content.innerHTML = heading('圣物与圣物匣') + sectionTabs(relicTabs,isBox ? '#relics/reliquaries' : '#relics') +
      `<div class="filters">${field('query',isBox?'搜索圣物匣或共鸣效果':'搜索圣物名称或属性')}${select('relic-grade','全部稀有度',gradeOptions)}${isBox ? '' : select('relic-color','全部颜色',colors)}</div><div id="list" class="grid-wrap"></div>`;
    const filters = isBox ? ['query','relic-grade'] : ['query','relic-grade','relic-color'];
    const headers = isBox ? ['圣物匣','稀有度','镶嵌槽','共鸣效果'] : ['圣物','稀有度','颜色','属性','最低–最高'];
    listPage('list',filters,() => rows.filter(r=>{
      const item = d.items[r.id];
      const details = isBox ? r.effects.map(id=>d.resonances[id]?.description).join(' ') : r.effect[0];
      return matches($('query').value,r.id,item[0],item[1],details) &&
        (!$('relic-grade').value || item[2] === $('relic-grade').value) &&
        (isBox || !$('relic-color').value || r.color === $('relic-color').value);
    }),r=>`<tr><td>${entity(r.id,label(r.id),itemHref(r.id),'gem')}</td><td>${grade(d.items[r.id][2])}</td>${isBox ?
      `<td class="num">${r.slots}</td><td>${r.effects.length ? `${r.effects.length} 种` : '—'}</td>` :
      `<td>${esc(r.color)}</td><td>${esc(r.effect[0])}</td><td class="num number-accent">${esc(displayRange(r.effect))}</td>`}</tr>`,headers);
  }

  function relicDetail(key) {
    const relic = relicById.get(key);
    const box = reliquaryById.get(key);
    const group = box ? '#relics/reliquaries' : '#relics';
    const offers = d.offerings.filter(r=>r.results[key] > 0 && /^16[12]0/.test(r.id)).sort((a,b)=>b.results[key]-a.results[key]);
    const directDrops = d.relicChests[key] || [];
    const attrs = rangeRows(box ? (poolsById.get(box.pool) || []) : [relic.effect]);
    const resonanceRows = box?.effects.map(id=>d.resonances[id]).filter(Boolean).map(r=>{
      const needs = r.colors.map(([color,count])=>`${count} 个${color}圣物`).join(' + ');
      return `<tr><td>${esc(needs)}</td><td class="wrap resonance-effect">${esc(r.description || '—')}</td></tr>`;
    }) || [];
    content.innerHTML = sectionTabs(relicTabs,group) + a(group,box?'返回圣物匣列表':'返回圣物列表','back') +
      `<div class="box-head">${sprite(key,'gem','large')}<div><h1>${esc(label(key))}</h1><div class="meta-line">${grade(d.items[key][2])}<span>${box?`${box.slots} 个镶嵌槽`:`${esc(relic.color)}圣物`}</span>${originalName(d.items[key][1])}</div></div></div>` +
      (relic?.added ? `<p class="effect-copy">${esc(relic.added)}</p>` : '') +
      (attrs.length ? cardTable(box?`固有属性 · 随机获得 ${box.count} 条`:'圣物属性',['属性','最低–最高'],attrs) : '') +
      (resonanceRows.length ? cardTable('共鸣效果',['激活条件','队伍效果'],resonanceRows) : '') +
      (offers.length ? cardTable('供奉后获得',['供奉材料','每次供奉获得率'],offers.map(o=>`<tr><td>${entity(o.id,materialName(o.id),'#relics/offer/'+o.id,'gem')}</td>${rateCell(o.results[key])}</tr>`)) : '') +
      (directDrops.length ? cardTable('开箱获得',dropHeaders,directDrops.map(entry=>dropRow(entry))) : '');
  }

  function relicAcquisition(isOffering,initial) {
    const page = isOffering ? '#relics/offer' : '#relics/drops';
    const material = offeringById.get(initial) || offeringById.get(isOffering ? '162001' : '162002');
    const variants = d.offerings.filter(o=>o.kind === material.kind);
    const options = variants.sort((a,b)=>a.id.localeCompare(b.id)).map(o=>[o.id,`${materialName(o.id)}${/^16[12]1/.test(o.id) ? ' · 不可交易' : ''}`]);
    content.innerHTML = heading(isOffering?'供奉出率':'污染物掉率') + sectionTabs(relicTabs,page) +
      `<div class="filters">${select('acq-kind','选择类型',[['relic','被污染的圣物'],['reliquary','被污染的圣物匣']])}${select('acq-material','选择材料',options)}<div class="chosen-material">${entity(material.id,materialName(material.id),itemHref(material.id),'gem',true)}</div></div>`;
    $('acq-kind').value = material.kind;
    $('acq-material').value = material.id;
    $('acq-kind').addEventListener('change',()=>{ location.hash = page + '/' + ($('acq-kind').value === 'reliquary' ? '161001' : '162001'); });
    $('acq-material').addEventListener('change',()=>{ if ($('acq-material').value) location.hash = page + '/' + $('acq-material').value; });
    if (!isOffering) {
      content.insertAdjacentHTML('beforeend','<div id="relic-drops" class="grid-wrap"></div>');
      const altarSources = d.guild.altars.flatMap(altar=>altar.loot.filter(([id])=>id === material.id).map(([,rate])=>
        `<tr><td>${a('#guild',`公会祭坛 · ${altar.tier} 阶`)}</td>${rateCell(rate)}</tr>`));
      if (altarSources.length) content.insertAdjacentHTML('beforeend',cardTable('祭坛奖励',['来源','每份掉率'],altarSources));
      listPage('relic-drops',[],()=>d.relicChests[material.id] || [],entry=>dropRow(entry),dropHeaders);
      return;
    }
    content.insertAdjacentHTML('beforeend',
      summary([['每次消耗','1 件材料'],['金币费用',fmt(material.gold)],['所需魔方等级',fmt(material.level)]]) +
      cardTable('按稀有度看出率',['供奉后得到的稀有度','每次供奉出率'],gradeOptions.filter(([g])=>material.grades[g] > 0).map(([g])=>`<tr><td>${grade(g)}</td>${rateCell(material.grades[g])}</tr>`)) +
      `<section class="section"><div class="heading"><h2>每件物品的供奉出率</h2></div><div class="filters">${field('offer-query','搜索供奉结果')}${select('offer-grade','全部稀有度',gradeOptions)}</div><div id="offer-list" class="grid-wrap"></div></section>`);
    const outcomes = Object.entries(material.results).sort((a,b)=>b[1]-a[1]);
    listPage('offer-list',['offer-query','offer-grade'],() => outcomes.filter(([id])=>matches($('offer-query').value,id,label(id),d.items[id]?.[1]) &&
      (!$('offer-grade').value || d.items[id]?.[2] === $('offer-grade').value)),([id,rate])=>`<tr><td>${entity(id,label(id),itemHref(id),'gem')}</td><td>${grade(d.items[id]?.[2])}</td>${rateCell(rate)}</tr>`,['供奉结果','稀有度','每次供奉出率']);
  }

  function showNav(open) {
    $('sidebar').classList.toggle('open',open);
    $('nav-scrim').hidden = !open;
    $('nav-toggle').setAttribute('aria-expanded',String(open));
  }
  $('nav-toggle').addEventListener('click',()=>showNav(!$('sidebar').classList.contains('open')));
  $('nav-scrim').addEventListener('click',()=>showNav(false));
  $('sidebar').addEventListener('click',event=>{ if (event.target.closest('a')) showNav(false); });

  const searchDialog = $('search-dialog');
  function updateSearch() {
    const q = $('global-search').value.trim();
    const results = [];
    if (q) {
      for (const b of d.boxes.filter(b=>matches(q,b.name,b.en,b.id)).slice(0,6)) results.push([boxHref(b.id),b.name,'宝箱',b.id]);
      for (const [key,item] of itemRows.filter(([key,i])=>!i[5] && !boxesById.has(key) && matches(q,key,i[0],i[1])).slice(0,8)) {
        const type = coinsById.has(key) ? d.grades[item[2]] : relicById.has(key) ? '圣物' : reliquaryById.has(key) ? '圣物匣' : types[item[4]] || '道具';
        results.push([itemHref(key),item[0],type,key]);
      }
      for (const m of d.mods.filter(m=>m.uses.length && matches(q,m.values[0],m.id)).slice(0,5)) results.push([`#items/ranges/${m.id}`,`${m.values[0]} · T${m.tier}`,'词条']);
    }
    $('search-results').innerHTML = results.length ? results.map(([link,title,kind,key])=>`<a href="${esc(link)}">${sprite(key,'gem')}<strong>${esc(title)}</strong><span class="search-type">${esc(kind)}</span></a>`).join('') : `<div class="empty">${q ? '未找到结果。' : '输入宝箱、词条或道具名称。'}</div>`;
  }
  function openSearch() { searchDialog.showModal(); $('global-search').focus(); updateSearch(); }
  $('open-search').addEventListener('click',openSearch);
  $('global-search').addEventListener('input',updateSearch);
  $('search-results').addEventListener('click',e=>{ if(e.target.closest('a')) searchDialog.close(); });
  document.addEventListener('keydown',event=>{
    if(event.key==='/'&&!searchDialog.open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')) { event.preventDefault(); openSearch(); }
    if(event.key==='Escape'&&$('sidebar').classList.contains('open')) showNav(false);
  });

  function route() {
    const [section,key,extra] = location.hash.slice(1).split('/');
    if (section === 'affixes') { location.replace('#items/ranges' + (/^\d+$/.test(key) ? '/' + key : '')); return; }
    const page = Object.hasOwn(names,section) ? section : 'home';
    document.querySelectorAll('[data-nav]').forEach(a=>{
      if(a.dataset.nav===page) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
    $('crumb').textContent = names[page];
    showNav(false);
    switch (page) {
      case 'boxes': if (boxesById.has(key)) boxDetail(boxesById.get(key),extra); else boxes(); break;
      case 'guild':
        if (key === 'coins') coinOffering(extra);
        else guild(key,extra);
        break;
      case 'items':
        if (key === 'ranges') affixes(/^\d+$/.test(extra) ? extra : '');
        else if (coinsById.has(key)) { location.replace(itemHref(key)); return; }
        else if (Object.hasOwn(d.items,key)) itemDetail(key,d.items[key]);
        else items(key === 'materials');
        break;
      case 'relics':
        if (key === 'offer' || key === 'drops') relicAcquisition(key === 'offer',extra);
        else if (relicById.has(key) || reliquaryById.has(key)) relicDetail(key);
        else relicCatalog(key === 'reliquaries');
        break;
      default: home();
    }
    window.scrollTo({top:0,behavior:'instant'});
  }
  window.addEventListener('hashchange',route);
  route();
})();
