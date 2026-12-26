(() => {
  'use strict';
  const {lang,t:uiText,apply,aliases:localizedNames,term} = window.TBH_LOCALE;
  const d = window.TBH;
  apply(d);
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
    content.innerHTML = `<p class="notice">${uiText("数据文件未加载，请确认 assets/catalog.js 与首页一起放在本站目录。")}</p>`;
    return;
  }
  $('version').textContent = d.version;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = (n) => n == null ? '—' : n.toLocaleString(lang, {maximumFractionDigits: 4});
  const probability = (n) => n === 0 ? '0%' : n < 0.00000001 ? '<0.00000001%' : n.toLocaleString(lang,{maximumFractionDigits:n < 0.01 ? 8 : 4}) + '%';
  const names = {home:uiText("总览"),guild:uiText("公会"),items:uiText("装备与材料"),relics:uiText("圣物与圣物匣"),boxes:uiText("宝箱掉落"),fun:uiText("趣味数据"),offering:uiText("供奉")};
  const parts = {MAINWEAPON:uiText("主武器"),WEAPON:uiText("主武器"),SUBWEAPON:uiText("副武器"),HELMET:uiText("头盔"),ARMOR:uiText("盔甲"),GLOVES:uiText("手套"),BOOTS:uiText("鞋子"),AMULET:uiText("护符"),RING:uiText("戒指"),EARRING:uiText("耳环"),EARING:uiText("耳环"),BRACER:uiText("护腕")};
  const types = {GEAR:uiText("装备"),MATERIAL:uiText("材料")};
  const recipe = {DECORATION:uiText("装饰"),ENGRAVING:uiText("雕刻"),INSCRIPTION:uiText("铭文")};
  const aliases = ['爆伤','火伤','减cd','回血','多重打击'];
  const expanded = [uiText('暴击伤害'),uiText('火焰伤害'),uiText('冷却缩减'),uiText('生命恢复'),uiText('多重打击')];
  const normalize = (s) => String(s ?? '').normalize('NFKC').toLowerCase().trim();
  const queryTerms = word => {
    let term = normalize(word);
    aliases.forEach((alias, i) => { term = term.replaceAll(alias, expanded[i]); });
    return term.split(/[\s,，、/]+/).filter(Boolean);
  };
  const matches = (word, ...fields) => {
    const hay = normalize(fields.join(' '));
    return queryTerms(word).every(part=>hay.includes(part));
  };
  const nameRank = (term, id, name, en) =>
    id === term || normalize(name) === term || normalize(en) === term ? 0 :
      normalize(name).startsWith(term) || normalize(en).startsWith(term) ? 1 :
        normalize(name).includes(term) || normalize(en).includes(term) ? 2 : 3;
  const boxesById = new Map(d.boxes.map(b => [b.id, b]));
  const coinsById = new Map(d.coins.offerings.map(o=>[o.id,o]));
  const anniversaryData = window.TBH_COIN_OFFERINGS;
  const anniversaryCoins = anniversaryData?.build === d.build ? anniversaryData.offerings : [];
  const anniversaryById = new Map(anniversaryCoins.flatMap(coin=>coin.variants.map(([key])=>[key,coin])));
  const relicById = new Map(d.relics.map(r=>[r.id,r]));
  const reliquaryById = new Map(d.reliquaries.map(r=>[r.id,r]));
  const itemRows = Object.entries(d.items);
  const grade = (key) => `<span class="grade ${esc(key)}">${esc(d.grades[key] || key || '—')}</span>`;
  const label = (key) => d.items[key]?.[0] || `#${key}`;
  const offeringCoinName = coin => coin.names?.[lang] || label(coin.id);
  const offeringHref = (key = '', params = '') => '#offering' + (key ? '/'+key : '') + (String(params) ? '?'+params : '');
  const boxHref = (k) => `#boxes/${encodeURIComponent(k)}`;
  const itemHref = (k) => boxesById.has(k) ? boxHref(k) : coinsById.has(k) ? `#guild/coins/${k}` : anniversaryById.has(k) ? offeringHref(anniversaryById.get(k).id) : relicById.has(k) || reliquaryById.has(k) ? `#relics/${encodeURIComponent(k)}` : `#items/${encodeURIComponent(k)}`;
  const a = (href, text, cls = 'row-link') => `<a class="${cls}" href="${esc(href)}">${esc(text)}</a>`;
  const sprite = (key, fallback = 'chest', size = '') => {
    const graphic = window.TBH_ICONS?.[key];
    const rarity = d.items[key]?.[2] || boxesById.get(key)?.grade || anniversaryById.get(key)?.grade || '';
    return `<span class="entity-icon ${esc(size)} ${esc(rarity)}" aria-hidden="true">${graphic ? `<i class="sprite-art sheet-${graphic[0]}" style="--col:${graphic[1]};--row:${graphic[2]}"></i>` : icon(fallback)}</span>`;
  };
  const entity = (key, text, href, fallback = 'chest', compact = false) => `<a class="entity row-link${compact ? ' compact' : ''}" href="${esc(href)}"${d.items[key]?.[1] ? ` title="${esc(d.items[key][1])}"` : ''}>${sprite(key,fallback)}<span>${esc(text)}</span></a>`;
  const originalName = en => en ? `<details class="original-name"><summary>${uiText("英文名")}</summary><span lang="en">${esc(en)}</span></details>` : '';
  const field = (id, placeholder, value = '') => `<label class="field grow">${icon('search')}<input id="${id}" type="search" autocomplete="off" aria-label="${esc(placeholder)}" placeholder="${esc(placeholder)}" value="${esc(value)}"></label>`;
  const select = (id, name, options) => `<label class="field"><select id="${id}" aria-label="${esc(name)}"><option value="">${esc(name)}</option>${options.map(v => { const [key, title] = Array.isArray(v) ? v : [v,v]; return `<option value="${esc(key)}">${esc(title)}</option>`; }).join('')}</select></label>`;
  const button = (href, title, id, primary = false) => `<a class="button${primary ? ' primary' : ''}" href="${href}">${id ? icon(id) : ''}${esc(title)}</a>`;
  const sectionTabs = (links, current) => `<nav class="section-tabs" aria-label="${esc(uiText("本栏目录"))}">${links.map(([link,text])=>`<a href="${esc(link)}" ${link===current?'aria-current="page"':''}>${esc(text)}</a>`).join('')}</nav>`;
  const heading = (title, description = '', action = '') => `<div class="heading"><div><h1>${esc(title)}</h1>${description ? `<p>${esc(description)}</p>` : ''}</div>${action}</div>`;
  const htmlTable = (headers, htmlRows, empty = uiText("没有符合条件的记录。")) => `<div class="table-wrap"><table><thead><tr>${headers.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${htmlRows.join('') || `<tr><td colspan="${headers.length}" class="empty">${esc(empty)}</td></tr>`}</tbody></table></div>`;
  const displayRange = ([n, low, high, step, u]) => low == null ? '—' : `${fmt(low)}${low === high ? '' : `–${fmt(high)}`}${u}`;

  function pagination(total, page, size) {
    const end = Math.max(1, Math.ceil(total / size));
    const jump = end > 3 ? `<form data-page-jump class="page-jump"><label>${uiText("页码")} <input aria-label="${esc(uiText("跳转页码"))}" name="page" type="number" min="1" max="${end}" step="1" value="${page}" required></label><button class="button" type="submit">${uiText("跳转")}</button></form>` : '';
    const first = end > 3 ? `<button type="button" class="button edge-page" data-page="1" ${page === 1 ? 'disabled' : ''}>${uiText("首页")}</button>` : '';
    const last = end > 3 ? `<button type="button" class="button edge-page" data-page="${end}" ${page === end ? 'disabled' : ''}>${uiText("末页")}</button>` : '';
    return `<nav class="pagination" aria-label="${esc(uiText("分页"))}"><span role="status">${uiText("{0} 条记录 · 第 {1} / {2} 页",fmt(total),page,end)}</span>${end > 1 ? `<div class="page-actions">${first}<button type="button" class="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>${uiText("上一页")}</button><button type="button" class="button" data-page="${page + 1}" ${page >= end ? 'disabled' : ''}>${uiText("下一页")}</button>${last}</div>${jump}` : ''}</nav>`;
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

  function listPage(panelId, filters, getRows, getCells, headers, size = 18, options = {}) {
    const p = $(panelId);
    let page = Math.max(1,Math.floor(options.initialPage || 1));
    function draw() {
      const rows = getRows();
      page = Math.min(page, Math.max(1, Math.ceil(rows.length / size)));
      p.innerHTML = htmlTable(headers, rows.slice((page - 1) * size, page * size).map(getCells)) + pagination(rows.length, page, size);
      options.afterDraw?.(page,rows.length);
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
    return `<tr><td>${entity(b.id,b.name,boxHref(b.id))}</td><td>${grade(b.grade)}</td><td>${esc(b.kind)}</td><td class="num">${b.cooldown ? `${uiText("{0} 秒",fmt(b.cooldown))}` : '—'}</td><td class="num">${fmt(totalSources)}</td></tr>`;
  }
  const boxHeaders = [uiText("宝箱"),uiText("稀有度"),uiText("获取方式"),uiText("掉箱冷却"),uiText("获取途径数")];
  const boxTabs = [['#boxes',uiText("宝箱列表")],['#boxes/rifts',uiText("闪耀与璀璨裂隙")]];
  const riftRewards = [['950901',uiText("90 级闪耀裂隙")],['955901',uiText("90 级璀璨裂隙")]];

  function boxCard(b, source = '') {
    return `<a class="box-card ${esc(b.grade)}" href="${boxHref(b.id)}" title="${esc(b.en)}"><div class="box-card-top">${sprite(b.id,'chest','large')}<div>${grade(b.grade)}<span class="secondary">${esc(b.kind)}</span></div></div><h3>${esc(b.name)}</h3>${source ? `<p class="box-card-source">${esc(source)}</p>` : ''}<div class="box-card-foot"><span>${b.cooldown ? `${uiText("冷却 {0} 秒",fmt(b.cooldown))}` : `${uiText("{0} 处可获取",fmt(b.sources.length))}`}</span></div></a>`;
  }

  function home() {
    const featured = [
      ['920901',uiText("折磨 3-9「深渊之核」首领（与其他关卡共用掉落池）")],
      ['925220',uiText("折磨瘟疫之地 20 首领")],
      ...riftRewards,
    ];
    const sections = [
      ['#guild',uiText("公会"),uiText("祭坛掉率、纪念币供奉、公会等级"),'193001','guild'],
      ['#offering',uiText("供奉"),uiText("按等级和额外职业查询纪念币的逐件出率"),'160205','gem'],
      ['#items',uiText("装备与材料"),uiText("装备属性、材料能洗出的词条与范围"),'300001','shield'],
      ['#relics',uiText("圣物与圣物匣"),uiText("圣物属性、共鸣和供奉出率"),'710001','gem'],
      ['#boxes',uiText("宝箱掉落"),uiText("去哪刷、多久掉一次、每件物品的开箱率"),'960111','chest'],
    ];
    content.innerHTML = `<section class="hero"><div class="hero-content"><div class="game-label">${uiText("当前游戏版本 v{0} · Steam Build {1}",esc(d.version),esc(d.build))}</div><h1>${uiText("塔斯克巴英雄图鉴")}</h1><p>${uiText("查宝箱掉率、装备词条和魔方供奉。")}</p></div><div class="hero-inventory" aria-hidden="true">${['310017','160205','710001','193001','790001','920011','110001','191101'].map(key=>sprite(key,'gem','large')).join('')}</div></section>
      <section class="latest-patch" aria-labelledby="latest-patch">
        <div class="heading">
          <div><h2 id="latest-patch">${uiText("最新更新日志")}</h2><p>v${esc(d.version)} · <time datetime="${esc(d.latestPatch.released)}">${esc(d.latestPatch.released)}</time></p></div>
          ${a(d.latestPatch.source,uiText("Steam 官方公告"),'heading-action')}
        </div>
        <ul>${d.latestPatch.notes.map(({label,href,text})=>`<li><strong>${href ? a(href,label,'heading-action') : esc(label)}</strong><span>${esc(text)}</span></li>`).join('')}</ul>
      </section>
      <div class="archive-grid">${sections.map(([url,title,desc,key,iconName])=>`<a class="archive-card" href="${url}">${sprite(key,iconName,'large')}<span><strong>${title}</strong><small>${desc}</small></span></a>`).join('')}</div>
      <section aria-labelledby="featured"><div class="heading"><h2 id="featured">${uiText("常查宝箱")}</h2><div class="featured-links">${a('#boxes',uiText("全部宝箱"),'heading-action')}${a('#boxes/rifts',uiText("裂隙关卡与概率"),'heading-action')}</div></div><div class="box-grid featured">${featured.map(([id,source])=>boxCard(boxesById.get(id),source)).join('')}</div></section>
      <p class="home-disclaimer">${uiText("本站为玩家整理的非官方资料，仅供学习与交流。游戏内容及素材归原权利人所有。")}</p>`;
  }

  function boxes() {
    const kinds = [...new Set(d.boxes.map(b => b.kind))];
    content.innerHTML = heading(uiText("宝箱与掉落"), uiText("点开宝箱就能看它在哪里掉、里面能开出什么。")) + sectionTabs(boxTabs,'#boxes') +
      `<div class="filters">${field('query',uiText("搜索宝箱名称或编号"))}${select('kind',uiText("全部类别"),kinds)}${select('grade',uiText("全部稀有度"),Object.entries(d.grades))}</div><div id="box-display" class="tabs"><button type="button" data-format="cards" aria-pressed="true">${uiText("图鉴")}</button><button type="button" data-format="table" aria-pressed="false">${uiText("列表")}</button></div><div id="list"></div>`;
    let page = 1;
    let mode = 'cards';
    function draw() {
      const filtered = d.boxes.filter(b => matches($('query').value,b.id,b.name,b.en,localizedNames(b.id,'boxes')) &&
        (!$('kind').value || b.kind === $('kind').value) && (!$('grade').value || b.grade === $('grade').value));
      const shown = filtered.slice((page-1)*18,page*18);
      const listing = mode === 'cards' ? `<div class="box-grid">${shown.map(b=>boxCard(b)).join('') || `<p class="empty">${uiText("没有找到符合条件的宝箱。")}</p>`}</div>` : `<div class="grid-wrap">${htmlTable(boxHeaders,shown.map(boxRow))}</div>`;
      $('list').innerHTML = listing + pagination(filtered.length,page,18);
    }
    $('query').addEventListener('input',()=>{ page=1;draw(); });
    ['kind','grade'].forEach(id=>$(id).addEventListener('change',()=>{ page=1;draw(); }));
    bindPagination($('list'),next=>{ page=next;draw(); });
    $('box-display').addEventListener('click',event=>{ const b=event.target.closest('[data-format]');if(b){mode=b.dataset.format;$('box-display').querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));draw();} });
    draw();
  }

  function rifts() {
    const {stageCount, shiningPercent, radiantPercent, ticketCooldowns} = d.rifts;
    const shiningRate = probability(shiningPercent);
    const radiantRate = probability(radiantPercent);
    const combinedRate = probability(shiningPercent * radiantPercent / 100);
    const ticketRows = Object.entries(ticketCooldowns).map(([id, seconds]) =>
      `<tr><td>${entity(id,label(id),itemHref(id),'gem')}</td><td class="num number-accent">${esc(timeIn(seconds / 3600,uiText("小时")))}</td></tr>`);
    const tiers = [
      [40,[uiText("噩梦 1-1 至 3-4（Lv33–49）")],uiText("噩梦 1–20")],
      [50,[uiText("噩梦 3-5 至 3-9（Lv50–52）"),uiText("地狱 1-1 至 2-4（Lv53–64）")],'—'],
      [65,[uiText("地狱 2-5 至 3-9（Lv65–77）"),uiText("折磨 1-1 至 1-2（Lv78–79）")],uiText("地狱 1–20")],
      [80,[uiText("折磨 1-3 至 2-8（Lv80–89）")],'—'],
      [90,[uiText("折磨 2-9 至 3-9（Lv90–95）")],uiText("折磨 1–20")],
    ];
    const rows = tiers.map(([level,stages,plague])=>
      `<tr><td class="num number-accent">${uiText("{0} 级",level)}</td><td class="wrap">${stages.map(esc).join('<br>')}</td><td class="wrap">${esc(plague)}</td></tr>`);
    content.innerHTML = heading(uiText("闪耀与璀璨裂隙"),`${uiText("v{0} 的裂隙开启概率、关卡与入场券掉落冷却。",d.version)}`) + sectionTabs(boxTabs,'#boxes/rifts') + `
      <section class="rift-rules" aria-labelledby="rift-probabilities">
        <div class="heading"><h2 id="rift-probabilities">${uiText("裂隙开启概率")}</h2>
          ${a('#fun/radiant-rift',uiText("查看累计概率"),'heading-action')}</div>
        ${summary([[uiText("首领变为闪耀首领"),shiningRate],[uiText("封印宝箱开启璀璨裂隙"),radiantRate],[uiText("一次首领挑战的两步合计"),combinedRate]])}
        <p>${uiText("噩梦及以上的普通关卡和瘟疫之地共有 {0} 张图符合条件，每次符合条件的首领登场时都有 {1} 几率变为闪耀首领。击败闪耀首领且传送门有空位，才会开启对应等级的闪耀裂隙。",fmt(stageCount),shiningRate)}</p>
        <p>${uiText("在任一档闪耀裂隙内击破封印宝箱，均有 {0} 几率开启同级璀璨裂隙。以每次符合条件的首领挑战计算，{1} × {2} = {3}，前提是有传送门空位，并在开启闪耀裂隙后击破封印宝箱。",radiantRate,shiningRate,radiantRate,combinedRate)}</p>
      </section>
      ${cardTable(uiText("各档裂隙对应关卡"),[uiText("裂隙等级"),uiText("普通关卡"),uiText("瘟疫之地")],rows)}
      ${cardTable(uiText("闪耀裂隙入场券"),[uiText("材料"),uiText("掉落冷却")],ticketRows)}
      <section class="section" aria-labelledby="rift-farming">
        <div class="heading"><h2 id="rift-farming">${uiText("刷 90 级裂隙")}</h2></div>
        <p class="short-note">${uiText("可刷折磨 2-9「法老陵墓」、3-1「雪原前哨」、3-9「深渊之核」或折磨瘟疫之地。选你打得最快的关卡，每小时能挑战更多次首领。折磨瘟疫之地还能顺带刷圣物。")}</p>
        <div class="box-grid featured">${riftRewards.map(([id,source])=>boxCard(boxesById.get(id),source)).join('')}</div>
      </section>
      <p class="rift-references">${uiText("数值来自 v{0} 客户端的关卡表与物品表。{1}",esc(d.version),a('https://store.steampowered.com/news/app/3678970/view/272068436871349407',uiText("Steam 1.4.1 热修公告"),'heading-action'))}</p>`;
  }

  function boxItemOdds(box, settings) {
    const rows = box.loot.filter(row => (row[2] === '0' || settings.has(row[2])) && (!row[3] || settings.has(row[3])) && row[1] > 0);
    const total = rows.reduce((sum,row)=>sum + row[1],0);
    const weights = new Map();
    for (const [,weight,,,keys] of rows) {
      for (const key of keys) weights.set(key,(weights.get(key) || 0) + weight / keys.length);
    }
    return new Map([...weights].map(([key,weight])=>[key,weight * 100 / total]));
  }

  function boxDetail(box, activeCondition) {
    const condition = [...new Set(box.loot.flatMap(row => [row[2] === '0' ? '' : row[2], row[3]]).filter(Boolean))];
    const contextName = {501:uiText("已拥有猎手"),601:uiText("已拥有屠戮者"),G:uiText("已加入公会")};
    const sourceRows = box.sources.map(([id,kind,rate,raw]) => {
      const [name,act,stage,difficulty] = d.stages[id] || [id,'','',''];
      const tail = act && stage && ![uiText("资源圣所"),uiText("黄金熔炉")].includes(kind) ? ` · ${esc(act)}-${esc(stage)}` : '';
      return `<tr><td class="source-name">${esc(name)}${tail}<span class="secondary">${esc(difficulty)}</span></td><td>${esc(kind)}</td><td class="num">${rate == null ? (kind === uiText("首通奖励") && raw ? `×${fmt(raw)}` : '—') : probability(rate)}</td></tr>`;
    });
    content.innerHTML = `${a('#boxes',uiText("返回宝箱列表"),'back')}<div class="box-head">${sprite(box.id,'chest','large')}<div><h1>${esc(box.name)}</h1><div class="meta-line">${grade(box.grade)}${box.cooldown ? `<span class="pill">${uiText("冷却 {0} 秒",fmt(box.cooldown))}</span>` : ''}${originalName(box.en)}</div></div></div>
      <div class="detail-columns"><section><h2>${uiText("开箱能拿到什么")}</h2>${condition.length ? `<fieldset class="config"><legend>${uiText("我的开箱条件")}</legend>${condition.map(key=>`<label><input type="checkbox" data-condition="${esc(key)}" ${activeCondition === key ? 'checked' : ''}>${esc(contextName[key] || key)}</label>`).join('')}</fieldset>` : ''}
      <div class="loot-controls">${field('reward-query',uiText("在这个箱子里找物品"))}</div><div id="loot-table" class="grid-wrap"></div><p class="short-note">${uiText('箱名按客户端类别及编号组合显示。英文名保留数据表原文。')}</p></section>
      <section><h2>${uiText("去哪里拿这个箱子")}</h2><div class="grid-wrap source-table">${htmlTable([uiText("关卡"),uiText("获取方式"),uiText("基础掉箱率")],sourceRows,uiText("未找到这只箱子的关卡来源。"))}<p class="table-note">${uiText("实际出箱会受冷却和掉落加成影响。")}</p></div></section></div>`;
    const probabilityCell = (p) => `<td class="num number-accent">${esc(probability(p))}<span class="bar" aria-hidden="true"><i style="width:${Math.min(100,p).toFixed(4)}%"></i></span></td>`;
    const lootRows = () => {
      const flags = new Set([...content.querySelectorAll('[data-condition]:checked')].map(x => x.dataset.condition));
      const query = $('reward-query').value;
      return [...boxItemOdds(box,flags)]
        .filter(([key])=>matches(query,key,label(key),d.items[key]?.[1],localizedNames(key)))
        .sort((a,b)=>b[1]-a[1]);
    };
    const updateLoot = listPage('loot-table',['reward-query'],lootRows,([key,rate])=>
      `<tr><td>${entity(key,label(key),itemHref(key),'shield')}</td><td>${grade(d.items[key]?.[2])}</td>${probabilityCell(rate)}</tr>`,[uiText("物品"),uiText("稀有度"),uiText("开箱获得率")]);
    content.querySelectorAll('[data-condition]').forEach(el => el.addEventListener('change',updateLoot));
  }

  // Client CraftingRecipe 6004010 and 6007010 both consume eight stones.
  const guildStoneUpgradeCost = 8;

  function guildStoneExpectation() {
    const eligibleGrades = new Set(['CELESTIAL','DIVINE','COSMIC']);
    const plans = [
      ['193001',guildStoneUpgradeCost,uiText("直接使用")],
      ['193002',1,uiText("合成后使用")],
    ].map(([stone,uses,action])=>{
      const altar = d.guild.altars.find(entry=>entry.stone === stone);
      const rate = altar.loot.reduce((sum,[item,chance])=>eligibleGrades.has(d.items[item]?.[2]) ? sum+chance : sum,0);
      const rolls = uses * (altar.base + altar.owner);
      const p = rate / 100;
      return {altar,uses,action,rate,rolls,expected:rolls*p,atLeastOne:100*(1-(1-p)**rolls)};
    });
    const [direct,upgrade] = plans;
    const relativeChange = direct.expected > 0
      ? (upgrade.expected / direct.expected - 1).toLocaleString(lang,{style:'percent',maximumFractionDigits:2,signDisplay:'exceptZero'})
      : '';
    const rows = plans.map(({altar,uses,action,rate,rolls,expected,atLeastOne})=>`
      <tr><td><strong>${esc(action)}</strong><div>${a('#guild/altar/'+altar.tier,uses+' × '+label(altar.stone))}</div></td>
      <td class="num">${fmt(rolls)}</td>${rateCell(rate)}
      <td class="num number-accent">${esc(expected.toLocaleString(lang,{maximumFractionDigits:6}))}</td>
      ${rateCell(atLeastOne)}</tr>`);
    const headers = [uiText("用法"),uiText("奖励份数"),uiText("每份出率"),uiText("期望件数"),uiText("至少出 1 件")];
    const rarity = [...eligibleGrades].map(key=>d.grades[key]);
    return `<section id="guild-stone" class="section fun-comparison fun-topic" aria-labelledby="guild-stone-expectation">
      <div class="heading"><h2 id="guild-stone-expectation">${uiText("公会灵魂石使用期望")}</h2></div>
      <p class="short-note">${esc(uiText("以 {0} 颗{1}为成本，比较直接使用与合成 1 颗{2}后使用。",guildStoneUpgradeCost,label(direct.altar.stone),label(upgrade.altar.stone)))}</p>
      ${relativeChange ? `<p>${esc(uiText("与直接使用相比，合成后使用的期望变化为 {0}。",relativeChange))}</p>` : ''}
      <div class="grid-wrap">${htmlTable(headers,rows)}</div>
      <p class="short-note">${esc(uiText("只计召唤者拿到的基础奖励与召唤者额外奖励中，稀有度为{0}、{1}或{2}的直接掉落。对应稀有度的{3}本身计入，其后续供奉奖励不计。",...rarity,label('160208')))}</p>
      <p class="short-note">${esc(uiText("期望件数 = 奖励份数 × 每份出率。按各份独立抽取，至少出 1 件的概率等于 1 减去全部落空的概率。"))}</p>
    </section>`;
  }

  function frozenOrbFarming() {
    const item = '425041';
    const classFlags = [new Set(),new Set(['501']),new Set(['501','601'])];
    const normal = d.stages['1203'][3];
    const stageName = id => {
      const [name,act,stage,difficulty] = d.stages[id];
      return `${difficulty} ${act}-${stage} · ${name}`;
    };
    const stageBoss = boxesById.get('920151');
    const sources = [
      ['930201',stageName('1210')],
      [stageBoss.id,uiText("{0} 2-3 至 2-7",normal)],
      ['920201',uiText("{0} 2-8 至 2-9、3-1 至 3-7（首领）",normal)],
      ['910201',uiText("{0} 2-8 至 2-9、3-1 至 3-7（普通怪物）",normal)],
    ];
    const rates = new Map(sources.map(([key])=>[key,classFlags.map(flags=>boxItemOdds(boxesById.get(key),flags).get(item))]));
    const classHeaders = [
      uiText("未解锁额外职业"),uiText("解锁其中一个"),uiText("解锁两个额外职业"),
    ];
    const sourceRows = sources.map(([key,name])=>`<tr><td>${a(boxHref(key),name)}</td>${rates.get(key).map(rateCell).join('')}</tr>`);
    const dailyHours = 8;
    const chapterRunSeconds = 30;
    const budget = dailyHours * 3600;
    const idleChests = 60;
    const idleCap = Math.floor(budget/stageBoss.cooldown);
    const rounded = value => fmt(Math.round(value));
    const days = (key,chests) => rates.get(key).map(p=>`<td class="num">${rounded(100/p/chests)}</td>`).join('');
    const times = [
      ['930201',uiText("2-10 每场 {0} 秒，含结算且门票充足",chapterRunSeconds),budget/chapterRunSeconds],
      [stageBoss.id,uiText("2-3 至 2-7 每天开 {0} 箱",idleChests),idleChests],
      [stageBoss.id,uiText("单刷 15 级首领箱，理论上限 {0} 箱／天",idleCap),idleCap],
    ].map(([key,name,chests])=>`<tr><td>${esc(name)}</td>${days(key,chests)}</tr>`);
    const dropRate = probability(stageBoss.sources.find(([key])=>key==='1203')[2]);
    const cooldown = fmt(stageBoss.cooldown/60);
    const tickets = rounded(100/rates.get('930201')[0]);
    // v1.4.3 CraftingRecipe 6002002 / Drop 3602002, SynthesisRecipe 10102024 / Drop 3112045.
    const craftRate = 100 * (250/4) / 100000;
    const synthRate = 100 * 0.8 * 0.5 * (1429/4) / 21429;
    const itemTitle = [d.grades[d.items[item][2]],label(item)].join(lang==='zh-Hans' ? '' : ' ');
    const resonance = d.resonances['20512'].description.replace('301',term('HeroName_301'));
    const alternatives = [
      ['527174',d.unique[d.items['527174'][10]]+' '+uiText("闪电术的基础冷却最长时生效。")],
      ['797055',resonance],
      ['325193',d.unique[d.items['325193'][10]]],
      ['428194',d.unique[d.items['428194'][10]]],
    ];
    return `<section id="frozen-orb" class="section fun-comparison fun-topic" aria-labelledby="frozen-orb-heading">
      <div class="heading"><div><h2 id="frozen-orb-heading">${esc(uiText("{0}怎么刷",itemTitle))}</h2>
        <p>${esc(uiText("{0} 级副武器。{1}",d.items[item][3],d.unique[d.items[item][10]]))}</p></div>
        ${a(itemHref(item),uiText("查看装备"),'heading-action')}</div>
      <p>${esc(uiText("有票刷 {0}。没有票时先挂 {1}，它在共用奖池的五关中波数最少。",stageName('1210'),stageName('1203')))}</p>
      <div class="grid-wrap">${htmlTable([uiText("刷图路线"),...classHeaders],sourceRows)}</div>
      <p class="short-note">${esc(uiText("额外职业为{0}和{1}。",term('HeroName_501'),term('HeroName_601')))} ${esc(uiText("以上为单箱出率。2-10 每次胜利消耗 1 颗{0}并给 1 箱，无 DLC 平均需约 {1} 场。2-3 至 2-7 的首领基础掉箱率为 {2}，冷却 {3} 分钟。",label('190001'),tickets,dropRate,cooldown))}</p>
      <h3>${esc(uiText("每天 {0} 小时的期望天数",dailyHours))}</h3>
      <div class="grid-wrap">${htmlTable([uiText("刷图条件"),...classHeaders],times)}</div>
      <p class="short-note">${uiText("期望天数 = 1 ÷ 单箱出率 ÷ 每天开箱数。")}</p>
      <h3>${uiText("合成与制作")}</h3>
      <p>${esc(uiText("第 2 档装备合成消耗 9 件{0}装备。预览中 15 级产出率为 50% 时，单次约 {1}，平均约 {2} 次合成。",d.grades.IMMORTAL,
        synthRate.toLocaleString(lang,{maximumFractionDigits:5})+'%',rounded(100/synthRate)))}</p>
      <p>${esc(uiText("第 2 档副武器制作消耗 1 {0}和 1 {1}，无 DLC 单次 {2}，平均约 {3} 次。",label('140003'),label('140004'),
        probability(craftRate),rounded(100/craftRate)))}</p>
      <h3>${uiText("同类特效替代")}</h3>
      <div class="grid-wrap">${htmlTable([uiText("装备"),uiText("稀有度"),uiText("效果")],alternatives.map(([key,effect])=>
        `<tr><td>${entity(key,label(key),itemHref(key),'shield',true)}</td><td>${grade(d.items[key][2])}</td><td class="wrap">${esc(effect)}</td></tr>`))}</div>
    </section>`;
  }

  function radiantRiftOdds() {
    const shining = term('Dungeon_Name_Crack');
    const radiant = term('Dungeon_Name_DeepCrack');
    const miss = 1 - d.rifts.radiantPercent/100;
    const dailyCounts = [1,2];
    const dailyLabel = count => uiText("每天 {0} 次",count);
    const dayFormat = new Intl.NumberFormat(lang,{maximumFractionDigits:2});
    const expectation = dailyCounts.map(count=>[
      dailyLabel(count),
      uiText("{0} 天",dayFormat.format(1/(1-miss**count))),
    ]);
    const rows = Array.from({length:30},(_,index)=>{
      const day = index+1;
      const cells = dailyCounts.map(count=>{
        const noRift = miss**(day*count)*100;
        return rateCell(100-noRift) + `<td class="num">${esc(probability(noRift))}</td>`;
      });
      return `<tr><th scope="row" class="num">${fmt(day)}</th>${cells.join('')}</tr>`;
    });
    const measure = [
      `<th scope="col">${uiText("至少出 1 次")}</th>`,
      `<th scope="col">${uiText("一次未出")}</th>`,
    ].join('');
    return `<section id="radiant-rift" class="section fun-comparison fun-topic" aria-labelledby="radiant-rift-heading">
      <div class="heading"><div><h2 id="radiant-rift-heading">${esc(uiText("{0}累计概率",radiant))}</h2>
        <p id="radiant-rift-condition">${esc(uiText("每次在{0}里击破封印宝箱，都有 {1} 概率开启{2}。表格按每次独立判定计算。",shining,probability(d.rifts.radiantPercent),radiant))}</p></div>
        ${a('#boxes/rifts',uiText("查看裂隙机制"),'heading-action')}</div>
      <h3>${uiText("首次出现的平均等待时间")}</h3>
      ${summary(expectation)}
      <div class="grid-wrap"><div class="table-wrap"><table class="radiant-rift-odds" aria-labelledby="radiant-rift-heading" aria-describedby="radiant-rift-condition">
        <colgroup></colgroup><colgroup span="2"></colgroup><colgroup span="2"></colgroup>
        <thead><tr><th rowspan="2" scope="col">${uiText("连续天数")}</th>${dailyCounts.map(count=>`<th scope="colgroup" colspan="2">${esc(dailyLabel(count))}</th>`).join('')}</tr>
        <tr>${measure.repeat(dailyCounts.length)}</tr></thead>
        <tbody>${rows.join('')}</tbody>
      </table></div></div>
      <p class="short-note">${uiText("一次未出 = (1 − 单次触发率) 的「天数 × 每天次数」次方。至少出 1 次 = 1 − 一次未出。")}</p>
    </section>`;
  }

  function funData(topic) {
    const boxes = [
      ['920901',boxesById.get('920901').name],
      ['925220',boxesById.get('925220').name],
      ['915216',boxesById.get('915216').name],
      ['910901',boxesById.get('910901').name],
    ];
    const excluded = new Set(['190004','190104','191004','191204','191304']);
    const stones = ['193001','193002','193003'];
    const comparisons = boxes.map(([id,title])=>{
      const odds = boxItemOdds(boxesById.get(id),new Set(['G']));
      let celestial = 0;
      for (const [key,chance] of odds) {
        const item = d.items[key];
        if (item[2] === 'CELESTIAL' && (item[4] === 'GEAR' || item[4] === 'MATERIAL') && !excluded.has(key)) {
          celestial += chance;
        }
      }
      const rows = stones.map(key=>{
        const chance = odds.get(key) || 0;
        const multiple = celestial
          ? (chance / celestial).toLocaleString(lang,{maximumSignificantDigits:4}) + uiText(" 倍")
          : '—';
        return `<tr><td>${esc(label(key))}</td>${rateCell(chance)}<td class="num">${esc(multiple)}</td></tr>`;
      });
      return `<section class="section fun-comparison" aria-labelledby="fun-${esc(id)}">
        <div class="heading"><div><h2 id="fun-${esc(id)}">${esc(title)}</h2><p>${uiText("天界合计")} <strong>${esc(probability(celestial))}</strong></p></div>${a(boxHref(id)+'/G',uiText("查看宝箱"),'heading-action')}</div>
        <div class="grid-wrap">${htmlTable([uiText("公会灵魂石"),uiText("开箱率"),uiText("相当天界合计")],rows)}</div>
      </section>`;
    });
    const topics = [
      ['#fun/frozen-orb',label('425041')],
      ['#fun/guild-stone',uiText("公会灵魂石使用期望")],
      ['#fun/chest-comparison',uiText("宝箱出率对比")],
      ['#fun/radiant-rift',term('Dungeon_Name_DeepCrack')],
    ];
    content.innerHTML = heading(uiText("趣味数据")) + sectionTabs(topics,'#fun/'+topic) + frozenOrbFarming() + guildStoneExpectation() + `
      <section id="chest-comparison" class="section fun-topic" aria-labelledby="chest-comparison-heading">
      <div class="heading"><h2 id="chest-comparison-heading">${uiText("宝箱出率对比")}</h2></div>
      <p class="short-note">${uiText("按加入公会、未计入额外职业的条件，将天界饰品、武器、防具和材料的开箱率合计。排除折磨难度的灵魂石、被污染的灵魂石、空灵魂石、丰饶灵魂石和镀金灵魂石，计算仍使用实际开箱的总权重。倍数为公会灵魂石出率除以同箱的天界合计。天界合计为 0 时显示「—」。")}</p>
      ${comparisons.join('')}</section>` + radiantRiftOdds();
    return topics.some(([href])=>href==='#fun/'+topic) ? $(topic) : null;
  }

  const itemTabs = [['#items',uiText("装备")],['#items/materials',uiText("材料")],['#items/ranges',uiText("词条范围")]];
  const guildTabs = [['#guild',uiText("祭坛战利品")],['#guild/coins',uiText("纪念币供奉")],['#guild/stones',uiText("灵魂石掉率")],['#guild/levels',uiText("公会等级")]];
  const relicTabs = [['#relics',uiText("圣物")],['#relics/reliquaries',uiText("圣物匣")],['#relics/drops',uiText("污染物掉率")],['#relics/offer',uiText("供奉出率")]];
  const gradeOptions = Object.entries(d.grades);
  const offeringById = new Map(d.offerings.map(o => [o.id,o]));
  const poolsById = new Map();
  for (const pool of d.pools) {
    if (!poolsById.has(pool.id)) poolsById.set(pool.id, []);
    poolsById.get(pool.id).push(pool.values);
  }
  const kinds = {MAIN_WEAPON:uiText("主武器"),SUB_WEAPON:uiText("副武器"),HELMET:uiText("头盔"),ARMOR:uiText("盔甲"),GLOVES:uiText("手套"),BOOTS:uiText("鞋子"),AMULET:uiText("护符"),NECKLACE:uiText("项链"),RING:uiText("戒指"),EARRING:uiText("耳环"),EAR_RING:uiText("耳环"),BRACER:uiText("护腕"),BRACELET:uiText("手镯"),BELT:uiText("腰带"),TRINKET:uiText("饰品")};
  const gearNames = {...kinds,BOW:uiText("弓"),SWORD:uiText("剑"),AXE:uiText("斧"),DAGGER:uiText("匕首"),STAFF:uiText("法杖"),WAND:uiText("魔杖"),SCEPTER:uiText("权杖"),CROSSBOW:uiText("弩"),SHIELD:uiText("盾牌"),QUIVER:uiText("箭袋"),ARROW:uiText("箭矢"),BOLT:uiText("弩矢"),HATCHET:uiText("手斧"),ORB:uiText("法球"),BOOK:uiText("法典"),TOME:uiText("法典")};
  for (const key of Object.keys(kinds)) kinds[key] = term('ItemParts_'+key) || term('GearType_'+key) || (key === 'EARRING' || key === 'EAR_RING' ? term('GearType_EARING') : '') || kinds[key];
  for (const key of Object.keys(gearNames)) gearNames[key] = term('GearType_'+key) || kinds[key] || gearNames[key];
  const slotName = slot => kinds[slot] || parts[slot] || '—';
  const statNames = {AddHpPerHit:uiText("命中回复生命"),AllElementalResistance:uiText("全元素抗性"),AreaOfEffect:uiText("范围效果"),BaseAttackCountReduction:uiText("普通攻击触发次数减少"),CastSpeed:uiText("施法速度"),ChaosResistance:uiText("混沌抗性"),DamageReduction:uiText("伤害减免"),HpLeech:uiText("生命偷取"),HpRegenPerSec:uiText("每秒生命恢复"),IncreaseExpAmount:uiText("经验获取增加"),Multistrike:uiText("多重打击"),ProjectileCount:uiText("投射物数量")};
  const statName = name => statNames[name] || name;
  const cardTable = (title,headers,rows) => `<section class="section"><div class="heading"><h2>${esc(title)}</h2></div><div class="grid-wrap">${htmlTable(headers,rows)}</div></section>`;
  const rateCell = p => `<td class="num number-accent">${esc(probability(p))}</td>`;
  const timeIn = (value,unit) => value == null ? '—' : value ? `${fmt(value)} ${unit}` : uiText("无");
  const summary = entries => `<dl class="feature-stats">${entries.map(([name,value])=>`<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  const materialName = key => `${label(key)}（${d.grades[d.items[key]?.[2]] || '—'}）`;
  const rangeRows = values => values.map(v=>`<tr><td>${esc(statName(v[0]))}</td><td class="num number-accent">${esc(displayRange(v))}</td></tr>`);
  const dropHeaders = [uiText("宝箱"),uiText("获取方式"),uiText("掉箱冷却"),uiText("开箱获得率")];

  function dropRow([key,rate], condition = '') {
    const b = boxesById.get(key);
    const href = boxHref(key) + (condition ? '/'+condition : '');
    return `<tr><td>${entity(key,b.name,href)}</td><td>${esc(b.kind)}</td><td class="num">${timeIn(b.cooldown,uiText("秒"))}</td>${rateCell(rate)}</tr>`;
  }

  function guild(key, stone) {
    const tab = key === 'levels' || key === 'stones' ? '#guild/' + key : '#guild';
    const tiers = ['','Ⅰ','Ⅱ','Ⅲ'];
    const altarOptions = d.guild.altars.map(t=>[t.tier,`${uiText("{0} 阶 · {1}",tiers[t.tier],label(t.stone))}`]);
    const stoneOptions = d.guild.altars.map(t=>[t.stone,label(t.stone)]);
    content.innerHTML = heading(uiText("公会")) + sectionTabs(guildTabs,tab);
    if (key === 'levels') {
      content.innerHTML += '<div class="grid-wrap">' + htmlTable([uiText("公会等级"),uiText("升这一级需要"),uiText("累计所需经验")],d.guild.levels.map(([level,total,increase])=>`<tr><td>${uiText("{0} 级",level)}</td><td class="num">${fmt(increase)}</td><td class="num number-accent">${fmt(total)}</td></tr>`)) + '</div>';
      return;
    }
    if (key === 'stones') {
      content.innerHTML += `<div class="filters">${select('stone-choice',uiText("选择灵魂石"),stoneOptions)}</div><div class="stone-recipe" id="stone-recipe"></div><p class="short-note">${uiText("下表按已加入公会、未计入额外职业计算。点开宝箱可切换职业条件。")}</p><div id="guild-list" class="grid-wrap"></div>`;
      $('stone-choice').value = Object.hasOwn(d.guild.stones,stone) ? stone : stoneOptions[0][0];
      $('stone-recipe').innerHTML = stoneOptions.slice(0,2).map(([from],i)=>{
        const [to] = stoneOptions[i+1];
        return `<div><span>${guildStoneUpgradeCost} ×</span>${entity(from,label(from),itemHref(from),'gem',true)}<span aria-label="${esc(uiText("合成"))}">→ 1 ×</span>${entity(to,label(to),itemHref(to),'gem',true)}</div>`;
      }).join('');
      listPage('guild-list',['stone-choice'],()=>d.guild.stones[$('stone-choice').value || stoneOptions[0][0]],entry=>dropRow(entry,'G'),dropHeaders);
      return;
    }
    content.innerHTML += `<div class="filters">${select('altar-tier',uiText("选择祭坛档位"),altarOptions)}</div><div id="altar-details"></div>`;
    $('altar-tier').value = altarOptions.some(([tier])=>String(tier) === stone) ? stone : '1';
    const draw = () => {
      const altar = d.guild.altars.find(t=>t.tier === Number($('altar-tier').value || '1'));
      const rewards = [[uiText("基础奖励"),altar.base],[uiText("召唤者额外奖励"),altar.owner],[uiText("协助者额外奖励"),altar.helper],[uiText("击败额外奖励"),altar.clear]].filter(([,count])=>count);
      const stats = summary([[uiText("挑战时限"),timeIn(altar.hours,uiText("小时"))],[uiText("供奉冷却"),timeIn(altar.cooldown,uiText("小时"))],[uiText("公会经验"),`+${fmt(altar.exp)}`],...rewards.map(([name,count])=>[name,`${uiText("{0} 份",count)}`])]);
      const rows = altar.loot.map(([item,rate])=>`<tr><td>${entity(item,label(item),itemHref(item),'gem')}</td><td>${grade(d.items[item]?.[2])}</td>${rateCell(rate)}</tr>`);
      const coinRate = altar.loot.filter(([id])=>coinsById.has(id)).reduce((sum,[,rate])=>sum+rate,0);
      $('altar-details').innerHTML = stats + `<div class="coin-callout">${sprite('160205','gem')}<span>${uiText("每份战利品获得纪念币")} <strong>${esc(probability(coinRate))}</strong></span>${button('#guild/coins',uiText("查纪念币供奉"),'gem')}</div>` +
        cardTable(uiText("每份战利品"),[uiText("奖励"),uiText("稀有度"),uiText("每份掉率")],rows);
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
      `<tr><td>${entity(altar.stone,`${uiText("{0} 阶祭坛",altar.tier)}`,'#guild/altar/'+altar.tier,'guild',true)}</td>${rateCell(rate)}</tr>`));
    content.innerHTML = heading(uiText("公会纪念币供奉"),uiText("在魔方供奉一枚纪念币，随机获得一件装备或一份材料。")) + sectionTabs(guildTabs,'#guild/coins') +
      `<nav class="coin-picker" aria-label="${esc(uiText("纪念币稀有度"))}">${navigation}</nav><div class="box-head">${sprite(coin.id,'gem','large')}<div><h2>${esc(label(coin.id))}</h2><div class="meta-line">${grade(currentGrade)}${originalName(d.items[coin.id][1])}</div></div></div>` +
      `<div class="coin-context"><div><h2>${uiText("供奉条件")}</h2><p class="short-note">${uiText("装备等级随最高等级英雄变化。选档位可查看对应的掉落。")}</p><div class="filters">${select(bandId,uiText("装备等级档位"),bandOptions)}</div><fieldset class="config"><legend>${uiText("额外职业")}</legend><label><input id="coin-hunter" type="checkbox">${uiText("已拥有猎手")}</label><label><input id="coin-slayer" type="checkbox">${uiText("已拥有屠戮者")}</label></fieldset></div><div id="coin-summary"></div></div>` +
      `<section class="section"><div class="heading"><h2>${uiText("每件物品的供奉出率")}</h2></div><div class="filters">${field('coin-query',uiText("搜索装备或材料"))}${select('coin-kind',uiText("装备与材料"),Object.entries(types))}${select('coin-grade',uiText("全部稀有度"),gradeOptions)}</div><div id="coin-list" class="grid-wrap"></div></section>` +
      cardTable(uiText("这枚纪念币在哪里掉"),[uiText("公会祭坛"),uiText("每份战利品掉率")],sourceRows);
    $(bandId).value = 'LV80_999';
    const drawSummary = () => {
      const {levels,rates} = coinBreakdown(getResults());
      $('coin-summary').innerHTML = summary([[uiText("每次消耗"),`${uiText("1 枚币 + {0} 金币",fmt(coin.gold))}`],[uiText("所需魔方等级"),`${uiText("{0} 级",fmt(coin.level))}`],
        [uiText("可出装备等级"),levels.join(' / ')+uiText(" 级")],
        [uiText("出装备"),probability(rates.GEAR)],[uiText("出材料"),probability(rates.MATERIAL)]]);
    };
    controls.forEach(id=>$(id).addEventListener('change',drawSummary));
    drawSummary();
    listPage('coin-list',[...controls,'coin-query','coin-kind','coin-grade'],()=>getResults().filter(([id])=>{
      const item = d.items[id];
      return matches($('coin-query').value,id,item[0],item[1],localizedNames(id)) && (!$('coin-kind').value || item[4] === $('coin-kind').value) &&
        (!$('coin-grade').value || item[2] === $('coin-grade').value);
    }),([id,rate])=>{
      const item = d.items[id];
      return `<tr><td>${entity(id,item[0],itemHref(id),item[4] === 'GEAR' ? 'shield' : 'gem')}</td><td>${grade(item[2])}</td><td>${item[3] ? `${uiText("{0} 级",item[3])}` : uiText("材料")}</td>${rateCell(rate)}</tr>`;
    },[uiText("供奉结果"),uiText("稀有度"),uiText("等级／类型"),uiText("每次供奉出率")]);
  }

  const offeringGroups = {
    anniversary:uiText("王国／帝国纪念币"),
    guild:uiText("公会纪念币"),
  };
  const offeringKinds = {WEAPON:uiText("武器"),ARMOR:uiText("防具"),ACCESSORY:uiText("饰品"),MATERIAL:uiText("材料")};
  const offeringOptions = [...anniversaryCoins.map(coin=>({...coin,group:'anniversary'})),
    ...d.coins.offerings.map(coin=>({
      ...coin,group:'guild',grade:d.items[coin.id][2],variants:[[coin.id,coin.gold]],
    }))];
  const defaultOfferingBand = 'LV80_999';
  const offeringFlags = ['hunter','slayer'];

  function offeringRows(coin, band, scenario) {
    if (coin.group === 'guild') return [...coin.outcomes[band][scenario]];
    return coin.outcomes[band].flatMap(row=>row[scenario+1] ? [[row[0],row[scenario+1]]] : []);
  }

  function coinBreakdown(rows) {
    const grades = new Map();
    const levels = new Set();
    const rates = {GEAR:0,MATERIAL:0};
    for (const [id,rate] of rows) {
      const item = d.items[id];
      rates[item[4]] += rate;
      grades.set(item[2],(grades.get(item[2]) || 0) + rate);
      if (item[4] === 'GEAR' && item[3]) levels.add(item[3]);
    }
    return {grades,levels:[...levels].sort((a,b)=>a-b),rates};
  }

  function offeringRewardKind(item) {
    if (item[4] === 'MATERIAL') return 'MATERIAL';
    if (item[6].endsWith('WEAPON')) return 'WEAPON';
    return ['AMULET','RING','EARING','EARRING','BRACER'].includes(item[6]) ? 'ACCESSORY' : 'ARMOR';
  }

  function offerContext(params) {
    const band = params.get('band');
    const context = new URLSearchParams();
    if (Object.hasOwn(d.coins.bands,band) && band !== defaultOfferingBand) context.set('band',band);
    for (const key of offeringFlags) {
      if (params.get(key) === '1') context.set(key,'1');
    }
    return context;
  }

  function offeringPage(id, params) {
    const coin = id ? offeringOptions.find(entry=>entry.variants.some(([key])=>key===id)) : null;
    const initial = offerContext(params);
    const path = coin ? offeringHref(coin.id) : offeringHref();
    const settings = `<div class="offering-controls">
        <div class="filters">${select('offering-band',uiText("装备等级档位"),Object.entries(d.coins.bands))}</div>
        <fieldset class="config"><legend>${uiText("额外职业")}</legend>
          <label><input id="offering-hunter" type="checkbox">${uiText("已拥有猎手")}</label>
          <label><input id="offering-slayer" type="checkbox">${uiText("已拥有屠戮者")}</label></fieldset>
      </div>`;
    const otherOfferings = a('#relics/offer',uiText("圣物与圣物匣供奉"),'heading-action');
    content.innerHTML = coin
      ? `${a(offeringHref('',initial),uiText("返回硬币一览"),'back')}
        <div class="box-head">${sprite(coin.id,'gem','large')}<div><h1>${esc(offeringCoinName(coin))}</h1><div class="meta-line">${grade(coin.grade)}</div></div></div>
        <div class="filters">${select('offering-coin',uiText("选择供奉硬币"),offeringOptions.map(entry=>[entry.id,d.grades[entry.grade]+' · '+offeringCoinName(entry)]))}</div>
        ${settings}<div id="offering-breakdown"></div>
        <section class="section"><div class="heading"><h2>${uiText("每件物品的供奉出率")}</h2></div>
          <div class="filters">${field('offering-query',uiText("搜索供奉结果"),params.get('q') || '')}
            ${select('offering-kind',uiText("全部类别"),Object.entries(offeringKinds))}
            ${select('offering-grade',uiText("全部稀有度"),gradeOptions)}</div>
          <div id="offering-items" class="grid-wrap"></div></section>`
      : heading(uiText("供奉"),uiText("每次供奉 1 枚纪念币，获得 1 件装备或材料。点开硬币查看逐件出率。"),otherOfferings)
        + settings + '<div id="offering-overview"></div>';
    $('offering-band').value = initial.get('band') || defaultOfferingBand;
    for (const key of offeringFlags) $('offering-'+key).checked = initial.has(key);
    const sharedContext = () => offerContext(new URLSearchParams([
      ['band',$('offering-band').value],
      ...offeringFlags.map(key=>[key,$('offering-'+key).checked ? '1' : '0']),
    ]));
    const scenario = () => Number($('offering-hunter').checked) + 2 * Number($('offering-slayer').checked);
    const band = () => $('offering-band').value || defaultOfferingBand;
    const controls = ['offering-band','offering-hunter','offering-slayer'];

    if (!coin) {
      const draw = () => {
        const context = sharedContext();
        const highGrades = ['CELESTIAL','DIVINE','COSMIC'];
        const headers = [uiText("纪念币"),uiText("稀有度"),uiText("出装备"),uiText("出材料"),...highGrades.map(key=>d.grades[key])];
        $('offering-overview').innerHTML = Object.entries(offeringGroups).map(([group,title])=>{
          const rows = offeringOptions.filter(entry=>entry.group === group).map(entry=>{
            const {grades,rates} = coinBreakdown(offeringRows(entry,band(),scenario()));
            return `<tr><td>${entity(entry.id,offeringCoinName(entry),offeringHref(entry.id,context),'gem',true)}</td>
              <td>${grade(entry.grade)}</td>${rateCell(rates.GEAR)}${rateCell(rates.MATERIAL)}
              ${highGrades.map(key=>rateCell(grades.get(key) || 0)).join('')}</tr>`;
          });
          return cardTable(title,headers,rows);
        }).join('');
        history.replaceState(null,'',offeringHref('',context));
      };
      controls.forEach(key=>$(key).addEventListener('change',draw));
      draw();
      return;
    }

    $('offering-coin').value = coin.id;
    $('offering-kind').value = Object.hasOwn(offeringKinds,params.get('kind')) ? params.get('kind') : '';
    $('offering-grade').value = Object.hasOwn(d.grades,params.get('grade')) ? params.get('grade') : '';
    const itemControls = ['offering-query','offering-kind','offering-grade'];
    const detailContext = () => {
      const context = sharedContext();
      for (const [name,control] of [['q','offering-query'],['kind','offering-kind'],['grade','offering-grade']]) {
        const value = $(control).value.trim();
        if (value) context.set(name,value);
      }
      return context;
    };
    const updateLocation = () => {
      content.querySelector('.back').href = offeringHref('',sharedContext());
      const context = detailContext().toString();
      history.replaceState(null,'',path+(context ? '?'+context : ''));
    };
    $('offering-coin').addEventListener('change',event=>{
      if (event.target.value) location.hash = offeringHref(event.target.value,detailContext());
    });
    let rewards = [];
    const drawBreakdown = () => {
      rewards = offeringRows(coin,band(),scenario()).sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0]));
      const {grades,levels,rates} = coinBreakdown(rewards);
      const costs = coin.variants.map(([key,gold])=>`<tr><td>${esc(key)}</td><td class="num">${fmt(gold)}</td></tr>`);
      const gradeRows = gradeOptions.filter(([key])=>grades.has(key)).map(([key])=>`<tr><td>${grade(key)}</td>${rateCell(grades.get(key))}</tr>`);
      $('offering-breakdown').innerHTML = summary([
        [uiText("所需魔方等级"),fmt(coin.level)],
        [uiText("可出装备等级"),levels.join(' / ')],
        [uiText("出装备"),probability(rates.GEAR)],
        [uiText("出材料"),probability(rates.MATERIAL)],
      ]) + `<div class="offering-breakdown">
        ${cardTable(uiText("金币费用"),[uiText("硬币 ID"),uiText("每次金币")],costs)}
        ${cardTable(uiText("按稀有度看出率"),[uiText("稀有度"),uiText("每次供奉出率")],gradeRows)}
        </div>`;
    };
    drawBreakdown();
    const redrawItems = listPage('offering-items',itemControls,()=>rewards.filter(([key])=>{
      const item = d.items[key];
      return matches($('offering-query').value,key,item[0],item[1],localizedNames(key))
        && (!$('offering-kind').value || offeringRewardKind(item)===$('offering-kind').value)
        && (!$('offering-grade').value || item[2]===$('offering-grade').value);
    }),([key,rate])=>{
      const item = d.items[key];
      const kind = offeringKinds[offeringRewardKind(item)];
      return `<tr><td>${entity(key,item[0],itemHref(key),item[4] === 'GEAR' ? 'shield' : 'gem')}</td>
        <td>${grade(item[2])}</td><td>${esc(kind)}</td><td class="num">${item[3] || '—'}</td>${rateCell(rate)}</tr>`;
    },[uiText("供奉结果"),uiText("稀有度"),uiText("类型"),uiText("装备等级"),uiText("每次供奉出率")]);
    controls.forEach(key=>$(key).addEventListener('change',()=>{
      drawBreakdown();
      redrawItems();
      updateLocation();
    }));
    itemControls.forEach(key=>$(key).addEventListener(key==='offering-query' ? 'input' : 'change',updateLocation));
    updateLocation();
  }

  function affixes(initial='') {
    const usable = d.mods.filter(m=>m.uses.length);
    content.innerHTML = heading(uiText("装备与材料")) + sectionTabs(itemTabs,'#items/ranges') +
      `<div class="filters">${field('affix-query',uiText("搜索词条或材料"),initial)}${select('tier',uiText("全部 T 级"),Array.from({length:10},(_,i)=>[i+1,`T${i+1}`]))}${select('method',uiText("全部用途"),Object.entries(recipe))}</div><div id="affix-list" class="grid-wrap"></div>`;
    listPage('affix-list',['affix-query','tier','method'],() => usable.filter(m=>{
      const method = $('method').value;
      return matches($('affix-query').value,m.id,m.values[0],m.uses.map(u=>label(u[0])).join(' ')) &&
        (!$('tier').value || m.tier === Number($('tier').value)) && (!method || m.uses.some(x=>x[2]===method));
    }),m=>{
      const uses = m.uses.filter(u=>!$('method').value || u[2] === $('method').value);
      const materials = [...new Set(uses.map(([id])=>id))];
      const slots = [...new Set(uses.map(([,group])=>d.groups[group] || uiText("通用")))];
      return `<tr><td>${esc(m.values[0])}</td><td>T${m.tier}</td><td class="num number-accent">${esc(displayRange(m.values))}</td><td class="wrap material-cell"><div class="material-links">${materials.map(id=>entity(id,label(id),itemHref(id),'gem',true)).join('')}</div></td><td class="slot-cell">${slots.map(esc).join('、')}</td></tr>`;
    },[uiText("词条"),uiText("等级"),uiText("最低–最高"),uiText("可用材料"),uiText("装备部位")]);
  }

  const gearGroups = [['',uiText("全部装备")],['MAIN_WEAPON',uiText("主武器")],['SUB_WEAPON',uiText("副武器")],['ARMOR',uiText("防具")],['ACCESSORY',uiText("饰品")]];
  const gearSorts = [['level-desc',uiText("等级从高到低")],['level-asc',uiText("等级从低到高")],['grade-desc',uiText("稀有度从高到低")],['grade-asc',uiText("稀有度从低到高")],['name',uiText("按名称")]];
  const gradeRank = new Map(gradeOptions.map(([key],i)=>[key,i]));
  const levelLabel = level => level ? `${uiText("{0} 级",level)}` : '—';
  const gearGroup = part => ['HELMET','ARMOR','GLOVES','BOOTS'].includes(part) ? 'ARMOR' : part.endsWith('WEAPON') ? part : 'ACCESSORY';
  const lostGear = item => /^lost\b/i.test(item[1]) || /^失[落去]/.test(item[0]);
  const isGear = (key,item) => !item[5] && item[4] === 'GEAR' && !relicById.has(key) && !reliquaryById.has(key);
  const searchableGear = itemRows.filter(([key,item])=>isGear(key,item)).map(([key,item])=>{
    const [name,en,rarity,level,,,part,type,stats,pool,unique] = item;
    const typeName = gearNames[type] || slotName(part);
    const statList = [...stats,...(poolsById.get(pool) || [])].map(a=>statName(a[0]));
    const effect = d.unique[unique] || '';
    const searchText = normalize([key,name,en,localizedNames(key),d.grades[rarity],`${uiText("{0}级",level)}`,levelLabel(level),slotName(part),typeName,
      ...statList,effect,lostGear(item)?uiText("失落装备 裂隙"):'',statList.includes(uiText("生命偷取"))?uiText("吸血"):''].join(' '));
    return {key,item,typeName,group:gearGroup(part),searchText,lost:lostGear(item),effect};
  });
  const gearLevels = [...new Set(searchableGear.map(({item})=>item[3]).filter(Boolean))].sort((a,b)=>a-b).map(n=>[n,levelLabel(n)]);
  const knownGearTypes = [...new Map(searchableGear.map(({item,typeName})=>[item[7],[item[7],typeName,gearGroup(item[6])]])).values()];
  const byName = new Intl.Collator(lang,{numeric:true,sensitivity:'base'});
  const gearFields = [['q','query'],['type','gear-type'],['rarity','item-grade'],['min','gear-min'],['max','gear-max'],['series','gear-series'],['sort','gear-sort']];
  let gearBack = '#items';

  function gearPage(params) {
    let group = gearGroups.some(([value])=>value === params.get('part')) ? params.get('part') : '';
    const options = titles => titles.map(([key,title])=>`<option value="${esc(key)}">${esc(title)}</option>`).join('');
    const control = (id,title,placeholder,choices) => `<label class="gear-control"><span>${title}</span><select id="${id}"><option value="">${placeholder}</option>${options(choices)}</select></label>`;
    content.innerHTML = heading(uiText("装备与材料")) + sectionTabs(itemTabs,'#items') +
      `<div class="gear-finder"><div class="gear-search">${field('query',uiText("名称、英文名、编号或属性"))}${button('#items',uiText("清空筛选"),'',false)}</div>
      <div class="gear-groups" role="group" aria-label="${esc(uiText("装备类别"))}">${gearGroups.map(([key,title])=>`<button type="button" class="button" data-gear-group="${key}">${title}</button>`).join('')}</div>
      <div class="gear-filters">
      ${control('gear-type',uiText("装备类型"),uiText("全部类型"),[])}
      ${control('item-grade',uiText("稀有度"),uiText("全部稀有度"),gradeOptions)}
      <fieldset class="gear-levels"><legend>${uiText("装备等级")}</legend><select id="gear-min" aria-label="${esc(uiText("最低装备等级"))}"><option value="">${uiText("不限最低")}</option>${options(gearLevels)}</select><span aria-hidden="true">–</span><select id="gear-max" aria-label="${esc(uiText("最高装备等级"))}"><option value="">${uiText("不限最高")}</option>${options(gearLevels)}</select></fieldset>
      ${control('gear-series',uiText("装备系列"),uiText("全部系列"),[['normal',uiText("常规装备")],['lost',uiText("失落装备")]])}
      ${control('gear-sort',uiText("排序"),uiText("推荐顺序"),gearSorts)}</div></div><p id="gear-count" class="gear-count" role="status"></p><div id="list" class="grid-wrap gear-results"></div>`;
    const min = $('gear-min');
    const max = $('gear-max');
    const groups = content.querySelectorAll('[data-gear-group]');
    const type = $('gear-type');
    const refreshTypes = selected=>{
      type.innerHTML = `<option value="">${uiText("全部类型")}</option>` + options(knownGearTypes.filter(([, ,category])=>!group || group === category));
      if ([...type.options].some(o=>o.value === selected)) type.value = selected;
      groups.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gearGroup === group)));
    };
    refreshTypes('');
    for (const [key,id] of gearFields) {
      const field = $(id);
      const value = params.get(key) || '';
      if (field.tagName === 'INPUT' || [...field.options].some(o=>o.value === value)) field.value = value;
    }
    const correctRange = changed=>{
      if (min.value && max.value && Number(min.value)>Number(max.value)) {
        if (changed === max) min.value = max.value;
        else max.value = min.value;
      }
    };
    correctRange();
    for (const field of [min,max]) field.addEventListener('change',()=>correctRange(field));
    const rows = ()=>{
      const query = $('query').value;
      const terms = queryTerms(query);
      const term = normalize(query);
      const rarity = $('item-grade').value;
      const series = $('gear-series').value;
      const sort = $('gear-sort').value;
      const from = Number(min.value || 0);
      const to = Number(max.value || Infinity);
      return searchableGear.filter(({group:category,item,lost,searchText})=>
        (!group || group === category) && (!type.value || type.value === item[7]) && (!rarity || rarity === item[2]) &&
        item[3]>=from && item[3]<=to && (!series || (series === 'lost') === lost) && terms.every(t=>searchText.includes(t)))
        .sort((a,b)=>{
          const [left,en,rank,level] = a.item;
          const [right,otherEn,otherRank,otherLevel] = b.item;
          const orderByLevel = otherLevel-level;
          const orderByGrade = gradeRank.get(otherRank)-gradeRank.get(rank);
          if (sort === 'level-desc' || sort === 'level-asc') return (sort === 'level-desc' ? orderByLevel : -orderByLevel) || orderByGrade;
          if (sort === 'grade-desc' || sort === 'grade-asc') return (sort === 'grade-desc' ? orderByGrade : -orderByGrade) || orderByLevel;
          if (sort === 'name') return byName.compare(left,right) || orderByLevel || orderByGrade;
          return (term ? nameRank(term,a.key,left,en)-nameRank(term,b.key,right,otherEn) : 0) || orderByLevel || orderByGrade;
        });
    };
    const draw = listPage('list',gearFields.map(([,id])=>id),rows,({key,item,typeName,lost,effect})=>{
      const random = poolsById.has(item[9]);
      const stats = item[8].filter(attr=>!random || attr[6] === uiText("基础属性")).map(([name,,,,value,unit,kind])=>`<span class="gear-stat${kind === uiText("固有属性") ? ' inherent' : ''}">${esc(statName(name))} <b>${fmt(value)}${esc(unit)}</b></span>`);
      if (random) stats.push(a(itemHref(key),uiText("固有属性随机"),'gear-stat inherent'));
      const detailHint = lost || effect ? `<span class="gear-flags">${lost ? `<span>${uiText("失落装备")}</span>` : ''}${effect ? `<span>${uiText("特殊效果")}</span>` : ''}</span>` : '';
      return `<tr><td>${entity(key,item[0],itemHref(key),'shield')}${detailHint}</td><td>${grade(item[2])}</td><td>${esc(typeName)}</td><td class="num">${levelLabel(item[3])}</td><td class="gear-stat-cell"><div class="gear-stats">${stats.join('') || '—'}</div></td></tr>`;
    },[uiText("装备"),uiText("稀有度"),uiText("类型"),uiText("等级"),uiText("基础与固有属性")],18,{
      initialPage:Number(params.get('page')),
      afterDraw(page,count) {
        const state = new URLSearchParams();
        if (group) state.set('part',group);
        for (const [key,id] of gearFields) if ($(id).value.trim()) state.set(key,$(id).value.trim());
        if (page > 1) state.set('page',page);
        gearBack = '#items' + (state.size ? '?'+state : '');
        if (location.hash !== gearBack) history.replaceState(history.state,'',gearBack);
        $('gear-count').textContent = count ? `${uiText("找到 {0} 件装备",fmt(count))}` : uiText("没有符合条件的装备，可调整筛选或清空。");
      },
    });
    groups.forEach(b=>b.addEventListener('click',()=>{
      group = b.dataset.gearGroup;
      refreshTypes(type.value);
      draw();
    }));
  }

  function materials() {
    const rows = itemRows.filter(([,i])=>!i[5] && i[4] === 'MATERIAL');
    const materialEffects = new Map();
    for (const m of d.mods) {
      for (const [id,,action] of m.uses) {
        if (!materialEffects.has(id)) materialEffects.set(id,{action,names:new Set()});
        materialEffects.get(id).names.add(statName(m.values[0]));
      }
    }
    content.innerHTML = heading(uiText("装备与材料")) + sectionTabs(itemTabs,'#items/materials') +
      `<div class="filters">${field('query',uiText("搜索材料名称、编号或可洗词条"))}${select('item-kind',uiText("全部用途"),Object.entries(recipe))}${select('item-grade',uiText("全部稀有度"),gradeOptions)}</div><div id="list" class="grid-wrap"></div>`;
    listPage('list',['query','item-kind','item-grade'],() => rows.filter(([key,i])=>{
      const entry = materialEffects.get(key);
      return matches($('query').value,key,i[0],i[1],localizedNames(key),recipe[entry?.action],...(entry?.names || [])) &&
        (!$('item-kind').value || entry?.action === $('item-kind').value) && (!$('item-grade').value || i[2] === $('item-grade').value);
    }),([key,i])=>`<tr><td>${entity(key,i[0],itemHref(key),'gem')}</td><td>${grade(i[2])}</td><td>${esc(recipe[materialEffects.get(key)?.action] || uiText("其他"))}</td></tr>`,[uiText("材料"),uiText("稀有度"),uiText("用途")]);
  }

  function itemDetail(key,item) {
    const [name,en,g,lv,type,deleted,slot,weapon,stats,pool,unique,description] = item;
    const material = type === 'MATERIAL';
    const effects = d.mods.filter(m=>m.uses.some(([id])=>id===key));
    const more = d.boxes.filter(b=>b.loot.some(row=>row[4].includes(key))).map(b=>`<tr><td>${entity(b.id,b.name,boxHref(b.id))}</td><td>${esc(b.kind)}</td><td>${grade(b.grade)}</td></tr>`);
    const rolls = d.pools.filter(entry=>entry.id === pool).map(({values,weight})=>
      `<tr><td>${esc(statName(values[0]))}</td><td class="num number-accent">${esc(displayRange(values))}</td><td class="num">${fmt(weight)}</td></tr>`);
    const preset = d.lostEquipment.presets[d.lostEquipment.itemPresets[key]];
    const presetRows = preset?.map(([method,index,odds])=>
      `<tr><td>${esc(recipe[method])}</td><td class="num">${fmt(index)}</td><td class="wrap">${Object.entries(odds).map(([rank,rate])=>`${grade(rank)} ${esc(probability(rate))}`).join(' · ')}</td></tr>`);
    const ticketCooldown = d.rifts.ticketCooldowns[key];
    const attrs = stats.filter(attr=>!rolls.length || attr[6] === uiText("基础属性"))
      .map(([stat,,,,value,unit,kind])=>`<tr><td>${esc(statName(stat))}</td><td class="num number-accent">${fmt(value)}${esc(unit)}</td><td>${esc(kind)}</td></tr>`);
    const effectRows = effects.map(m=>{
      const slots = [...new Set(m.uses.filter(([id])=>id===key).map(([,group])=>d.groups[group] || uiText("通用")))];
      return `<tr><td>${esc(m.values[0])}</td><td>T${m.tier}</td><td class="num number-accent">${esc(displayRange(m.values))}</td><td>${slots.map(esc).join('、')}</td></tr>`;
    });
    const statInfo = [grade(g),slot ? esc(slotName(slot)) : '',gearNames[weapon] && gearNames[weapon] !== slotName(slot) ? gearNames[weapon] : '',lv ? `${uiText("等级 {0}",fmt(lv))}` : '',deleted ? `<span class="pill">${uiText("旧物品")}</span>` : ''];
    content.innerHTML = a(material?'#items/materials':gearBack,material?uiText("返回材料列表"):uiText("返回装备列表"),'back') +
      `<div class="box-head">${sprite(key,material?'gem':'shield','large')}<div><h1>${esc(name)}</h1><div class="meta-line">${statInfo.filter(Boolean).join('<span>·</span>')}${originalName(en)}</div></div></div>` +
      (description ? `<p class="effect-copy">${esc(description)}</p>` : '') +
      (attrs.length ? cardTable(uiText("装备属性"),[uiText("属性"),uiText("数值"),uiText("类型")],attrs) : '') +
      (ticketCooldown ? `<p class="short-note">${uiText("掉落冷却 {0}",esc(timeIn(ticketCooldown / 3600,uiText("小时"))))}</p>` : '') +
      (rolls.length ? cardTable(uiText("固有属性随机范围"),[uiText("属性"),uiText("最低–最高"),uiText("抽取权重")],rolls) : '') +
      (presetRows ? cardTable(uiText("掉落预装词条"),[uiText("类型"),uiText("槽位"),uiText("抽取品质与概率")],presetRows) +
        `<p class="short-note">${uiText("预装概率适用于 v1.4.1 热修后新获得的失落装备。")}</p>` : '') +
      (d.unique[unique] ? `<section class="section"><div class="heading"><h2>${uiText("特殊效果")}</h2></div><p class="effect-copy">${esc(d.unique[unique])}</p></section>` : '') +
      (effectRows.length ? cardTable(uiText("这件材料能洗出的词条"),[uiText("属性"),uiText("等级"),uiText("最低–最高"),uiText("装备部位")],effectRows) : '') +
      (offeringById.has(key) ? `<div class="actions">${button('#relics/offer/'+key,uiText("查看供奉出率"),'gem',true)}${button('#relics/drops/'+key,uiText("查看掉率"),'chest')}</div>` : '') +
      (Object.hasOwn(d.guild.stones,key) ? `<div class="actions">${button('#guild/stones/'+key,uiText("查看公会灵魂石掉率"),'guild',true)}</div>` : '') +
      (more.length && !offeringById.has(key) ? cardTable(uiText("可开出的宝箱"),[uiText("宝箱"),uiText("获取方式"),uiText("稀有度")],more) : '');
  }

  function relicCatalog(isBox) {
    const rows = isBox ? d.reliquaries : d.relics;
    const colors = [...new Set(d.relics.map(r=>r.color))];
    content.innerHTML = heading(uiText("圣物与圣物匣")) + sectionTabs(relicTabs,isBox ? '#relics/reliquaries' : '#relics') +
      `<div class="filters">${field('query',isBox?uiText("搜索圣物匣或共鸣效果"):uiText("搜索圣物名称或属性"))}${select('relic-grade',uiText("全部稀有度"),gradeOptions)}${isBox ? '' : select('relic-color',uiText("全部颜色"),colors)}</div><div id="list" class="grid-wrap"></div>`;
    const filters = isBox ? ['query','relic-grade'] : ['query','relic-grade','relic-color'];
    const headers = isBox ? [uiText("圣物匣"),uiText("稀有度"),uiText("镶嵌槽"),uiText("共鸣效果")] : [uiText("圣物"),uiText("稀有度"),uiText("颜色"),uiText("属性"),uiText("最低–最高")];
    listPage('list',filters,() => rows.filter(r=>{
      const item = d.items[r.id];
      const details = isBox ? r.effects.map(id=>d.resonances[id]?.description).join(' ') : r.effect[0];
      return matches($('query').value,r.id,item[0],item[1],localizedNames(r.id),details) &&
        (!$('relic-grade').value || item[2] === $('relic-grade').value) &&
        (isBox || !$('relic-color').value || r.color === $('relic-color').value);
    }),r=>`<tr><td>${entity(r.id,label(r.id),itemHref(r.id),'gem')}</td><td>${grade(d.items[r.id][2])}</td>${isBox ?
      `<td class="num">${r.slots}</td><td>${r.effects.length ? `${uiText("{0} 种",r.effects.length)}` : '—'}</td>` :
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
      const needs = r.colors.map(([color,count])=>`${uiText("{0} 个{1}圣物",count,color)}`).join(' + ');
      return `<tr><td>${esc(needs)}</td><td class="wrap resonance-effect">${esc(r.description || '—')}</td></tr>`;
    }) || [];
    content.innerHTML = sectionTabs(relicTabs,group) + a(group,box?uiText("返回圣物匣列表"):uiText("返回圣物列表"),'back') +
      `<div class="box-head">${sprite(key,'gem','large')}<div><h1>${esc(label(key))}</h1><div class="meta-line">${grade(d.items[key][2])}<span>${box?`${uiText("{0} 个镶嵌槽",box.slots)}`:`${uiText("{0}圣物",esc(relic.color))}`}</span>${originalName(d.items[key][1])}</div></div></div>` +
      (relic?.added ? `<p class="effect-copy">${esc(relic.added)}</p>` : '') +
      (attrs.length ? cardTable(box?`${uiText("固有属性 · 随机获得 {0} 条",box.count)}`:uiText("圣物属性"),[uiText("属性"),uiText("最低–最高")],attrs) : '') +
      (resonanceRows.length ? cardTable(uiText("共鸣效果"),[uiText("激活条件"),uiText("队伍效果")],resonanceRows) : '') +
      (offers.length ? cardTable(uiText("供奉后获得"),[uiText("供奉材料"),uiText("每次供奉获得率")],offers.map(o=>`<tr><td>${entity(o.id,materialName(o.id),'#relics/offer/'+o.id,'gem')}</td>${rateCell(o.results[key])}</tr>`)) : '') +
      (directDrops.length ? cardTable(uiText("开箱获得"),dropHeaders,directDrops.map(entry=>dropRow(entry))) : '');
  }

  function relicAcquisition(isOffering,initial) {
    const page = isOffering ? '#relics/offer' : '#relics/drops';
    const material = offeringById.get(initial) || offeringById.get(isOffering ? '162001' : '162002');
    const variants = d.offerings.filter(o=>o.kind === material.kind);
    const options = variants.sort((a,b)=>a.id.localeCompare(b.id)).map(o=>[o.id,`${materialName(o.id)}${/^16[12]1/.test(o.id) ? uiText(" · 不可交易") : ''}`]);
    content.innerHTML = heading(isOffering?uiText("供奉出率"):uiText("污染物掉率")) + sectionTabs(relicTabs,page) +
      `<div class="filters">${select('acq-kind',uiText("选择类型"),[['relic',uiText("被污染的圣物")],['reliquary',uiText("被污染的圣物匣")]])}${select('acq-material',uiText("选择材料"),options)}<div class="chosen-material">${entity(material.id,materialName(material.id),itemHref(material.id),'gem',true)}</div></div>`;
    $('acq-kind').value = material.kind;
    $('acq-material').value = material.id;
    $('acq-kind').addEventListener('change',()=>{ location.hash = page + '/' + ($('acq-kind').value === 'reliquary' ? '161001' : '162001'); });
    $('acq-material').addEventListener('change',()=>{ if ($('acq-material').value) location.hash = page + '/' + $('acq-material').value; });
    if (!isOffering) {
      content.insertAdjacentHTML('beforeend','<div id="relic-drops" class="grid-wrap"></div>');
      const altarSources = d.guild.altars.flatMap(altar=>altar.loot.filter(([id])=>id === material.id).map(([,rate])=>
        `<tr><td>${a('#guild',`${uiText("公会祭坛 · {0} 阶",altar.tier)}`)}</td>${rateCell(rate)}</tr>`));
      if (altarSources.length) content.insertAdjacentHTML('beforeend',cardTable(uiText("祭坛奖励"),[uiText("来源"),uiText("每份掉率")],altarSources));
      listPage('relic-drops',[],()=>d.relicChests[material.id] || [],entry=>dropRow(entry),dropHeaders);
      return;
    }
    content.insertAdjacentHTML('beforeend',
      summary([[uiText("每次消耗"),uiText("1 件材料")],[uiText("金币费用"),fmt(material.gold)],[uiText("所需魔方等级"),fmt(material.level)]]) +
      cardTable(uiText("按稀有度看出率"),[uiText("供奉后得到的稀有度"),uiText("每次供奉出率")],gradeOptions.filter(([g])=>material.grades[g] > 0).map(([g])=>`<tr><td>${grade(g)}</td>${rateCell(material.grades[g])}</tr>`)) +
      `<section class="section"><div class="heading"><h2>${uiText("每件物品的供奉出率")}</h2></div><div class="filters">${field('offer-query',uiText("搜索供奉结果"))}${select('offer-grade',uiText("全部稀有度"),gradeOptions)}</div><div id="offer-list" class="grid-wrap"></div></section>`);
    const outcomes = Object.entries(material.results).sort((a,b)=>b[1]-a[1]);
    listPage('offer-list',['offer-query','offer-grade'],() => outcomes.filter(([id])=>matches($('offer-query').value,id,label(id),d.items[id]?.[1],localizedNames(id)) &&
      (!$('offer-grade').value || d.items[id]?.[2] === $('offer-grade').value)),([id,rate])=>`<tr><td>${entity(id,label(id),itemHref(id),'gem')}</td><td>${grade(d.items[id]?.[2])}</td>${rateCell(rate)}</tr>`,[uiText("供奉结果"),uiText("稀有度"),uiText("每次供奉出率")]);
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
    const term = normalize(q);
    const results = [];
    let allGear = '';
    if (q) {
      for (const b of d.boxes.filter(b=>matches(q,b.name,b.en,b.id,localizedNames(b.id,'boxes')))) results.push([boxHref(b.id),b.name,uiText("宝箱"),b.id,nameRank(term,b.id,b.name,b.en)]);
      for (const coin of anniversaryCoins) {
        const name = offeringCoinName(coin);
        const english = coin.names.en;
        const ids = coin.variants.map(([key])=>key);
        if (matches(q,...ids,...Object.values(coin.names))) {
          const key = ids.includes(term) ? term : coin.id;
          results.push([offeringHref(coin.id),name,d.grades[coin.grade],key,nameRank(term,key,name,english)]);
        }
      }
      for (const [key,item] of itemRows.filter(([key,i])=>!i[5] && !boxesById.has(key) && !anniversaryById.has(key) && matches(q,key,i[0],i[1],localizedNames(key)))) {
        const type = coinsById.has(key) ? d.grades[item[2]] : relicById.has(key) ? uiText("圣物") : reliquaryById.has(key) ? uiText("圣物匣") : types[item[4]] || uiText("道具");
        const kind = isGear(key,item) ? `${uiText("{0} · {1} 级",d.grades[item[2]],item[3])}` : type;
        results.push([itemHref(key),item[0],kind,key,nameRank(term,key,item[0],item[1])]);
      }
      const mods = new Map();
      for (const m of d.mods.filter(m=>m.uses.length && matches(q,statName(m.values[0]),m.id))) if (!mods.has(m.id)) mods.set(m.id,m);
      for (const m of mods.values()) {
        const stat = statName(m.values[0]);
        results.push([`#items/ranges/${m.id}`,stat,uiText("词条"),m.uses[0]?.[0],nameRank(term,m.id,stat,'')]);
      }
      const terms = queryTerms(q);
      if (terms.length && searchableGear.some(row=>terms.every(t=>row.searchText.includes(t)))) {
        allGear = `<a class="search-all-gear" href="${esc('#items?'+new URLSearchParams({q}))}">${uiText("{0}在装备图鉴中查看全部匹配",icon('shield'))}</a>`;
      }
    }
    const links = results.sort((a,b)=>a[4]-b[4]).slice(0,10).map(([link,title,kind,key])=>`<a href="${esc(link)}">${sprite(key,'gem')}<strong>${esc(title)}</strong><span class="search-type">${esc(kind)}</span></a>`).join('');
    $('search-results').innerHTML = links || allGear ? links + allGear : `<div class="empty">${q ? uiText("未找到结果。") : uiText("输入装备、宝箱、词条或道具名称。")}</div>`;
  }
  function openSearch() { searchDialog.showModal(); $('global-search').focus(); updateSearch(); }
  $('open-search').addEventListener('click',openSearch);
  $('global-search').addEventListener('input',updateSearch);
  $('search-results').addEventListener('click',e=>{ if(e.target.closest('a')) searchDialog.close(); });
  searchDialog.addEventListener('keydown',event=>{
    if (event.isComposing) return;
    const links = [...$('search-results').querySelectorAll('a')];
    if (!links.length) return;
    const current = links.indexOf(document.activeElement);
    if (event.key === 'Enter' && event.target === $('global-search')) {
      event.preventDefault();
      links[0].click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? Math.min(current+1,links.length-1) : current-1;
      (links[next] || $('global-search')).focus();
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='/'&&!searchDialog.open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')) { event.preventDefault(); openSearch(); }
    if(event.key==='Escape'&&$('sidebar').classList.contains('open')) showNav(false);
  });

  function route() {
    const [path,query] = location.hash.slice(1).split('?');
    const [section,key,extra] = path.split('/');
    if (section === 'affixes') { location.replace('#items/ranges' + (/^\d+$/.test(key) ? '/' + key : '')); return; }
    const page = Object.hasOwn(names,section) ? section : 'home';
    document.querySelectorAll('[data-nav]').forEach(a=>{
      if(a.dataset.nav===page) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
    $('crumb').textContent = names[page];
    showNav(false);
    switch (page) {
      case 'boxes':
        if (key === 'rifts') rifts();
        else if (boxesById.has(key)) boxDetail(boxesById.get(key),extra);
        else boxes();
        break;
      case 'guild':
        if (key === 'coins') coinOffering(extra);
        else guild(key,extra);
        break;
      case 'offering': offeringPage(key,new URLSearchParams(query)); break;
      case 'items':
        if (key === 'ranges') affixes(/^\d+$/.test(extra) ? extra : '');
        else if (coinsById.has(key) || anniversaryById.has(key)) { location.replace(itemHref(key)); return; }
        else if (Object.hasOwn(d.items,key)) itemDetail(key,d.items[key]);
        else if (key === 'materials') materials();
        else gearPage(new URLSearchParams(query));
        break;
      case 'relics':
        if (key === 'offer' || key === 'drops') relicAcquisition(key === 'offer',extra);
        else if (relicById.has(key) || reliquaryById.has(key)) relicDetail(key);
        else relicCatalog(key === 'reliquaries');
        break;
      case 'fun': {
        const topic = funData(key);
        if (topic) {
          topic.scrollIntoView({block:'start',behavior:'instant'});
          return;
        }
        break;
      }
      default: home();
    }
    window.scrollTo({top:0,behavior:'instant'});
  }
  window.addEventListener('hashchange',route);
  route();
})();
