(() => {
  'use strict';
  const languages = {'zh-Hans':'简体中文',ja:'日本語',ko:'한국어',en:'English'};
  const variants = {en:0,ja:1,ko:2};
  const choices = window.TBH_CLIENT_TEXT?.languages || {};
  const ui = window.TBH_UI || {};
  const url = new URL(location.href);
  const requested = url.searchParams.get('lang');
  let saved;
  try { saved = localStorage.getItem('tbh-atlas-language'); } catch { /* Storage may be disabled. */ }
  const lang = [requested,saved,'zh-Hans'].find(key=>Object.hasOwn(languages,key));
  const pack = choices[lang];
  const escapedName = (term) => pack?.tech[term] || '';
  const switchers = document.querySelectorAll('[data-language-option]');

  function t(key, ...args) {
    let value = pack?.terms[key] || (key === '多重打击' ? pack?.stats['Multistrike:FLAT'] : '');
    if (!value) {
      const classId = key === '已拥有猎手' ? '501' : key === '已拥有屠戮者' ? '601' : '';
      if (classId && pack) {
        const name = pack.tech['HeroName_'+classId];
        value = lang === 'zh-Hans' ? '已拥有'+name
          : lang === 'ja' ? name+'を所持'
          : lang === 'ko' ? name+' 보유' : 'Own '+name;
      }
    }
    const pattern = value || ui[key]?.[variants[lang]] || key;
    return args.length ? pattern.replace(/\{(\d+)\}/g,(match,index)=>args[index] ?? match) : pattern;
  }

  function updateLanguageLinks() {
    for (const link of switchers) {
      const target = new URL(location.href);
      target.searchParams.set('lang',link.dataset.languageOption);
      link.href = target;
      if (link.dataset.languageOption === lang) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
  }

  function localizedUnit(unit) {
    return unit === '/秒' ? '/'+t('秒') : unit;
  }

  function apply(catalog) {
    if (!pack || !catalog || window.TBH_CLIENT_TEXT.build !== catalog.build) return;
    const english = choices.en;
    for (const [key,item] of Object.entries(catalog.items)) {
      [item[0],item[11]] = pack.items[key];
      item[1] = english.items[key][0];
      for (const stat of item[8]) {
        stat[0] = pack.stats[stat[3]+':'+stat[2]];
        stat[5] = localizedUnit(stat[5]);
        stat[6] = t(stat[6]);
      }
    }
    for (const [key,stage] of Object.entries(catalog.stages)) {
      [stage[0],stage[3]] = pack.stages[key];
    }
    for (const box of catalog.boxes) {
      box.name = pack.boxes[box.id];
      box.kind = t(box.kind);
      for (const source of box.sources) source[1] = t(source[1]);
    }
    for (const [key,value] of Object.entries(catalog.groups)) catalog.groups[key] = t(value);
    for (const key of Object.keys(catalog.grades)) catalog.grades[key] = pack.tech['Grade_'+key];
    const localizeRange = (values) => {
      values[0] = pack.stats[values[6]+':'+values[5]];
      values[4] = localizedUnit(values[4]);
    };
    for (const entry of [...catalog.mods,...catalog.pools]) localizeRange(entry.values);
    for (const relic of catalog.relics) {
      localizeRange(relic.effect);
      relic.color = t(relic.color);
      relic.added = pack.relicNotes[relic.id] || '';
    }
    for (const [key,relic] of Object.entries(catalog.resonances)) {
      relic.description = pack.resonances[key];
      for (const color of relic.colors) color[0] = t(color[0]);
    }
    catalog.unique = pack.unique;
    for (const note of catalog.latestPatch.notes) {
      note.label = t(note.label);
      note.text = t(note.text);
    }
    for (const band of Object.keys(catalog.coins.bands)) {
      const parts = band.match(/^LV(\d+)_(\d+)$/);
      if (parts) catalog.coins.bands[band] = t('{0} 级',parts[2] === '999' ? '80 / 90' : parts[1]+'–'+parts[2]);
    }
  }

  function aliases(key, family = 'items') {
    return Object.values(choices).map(data=>family === 'items' ? data.items[key]?.[0] : data.boxes[key]).filter(Boolean).join(' ');
  }

  document.documentElement.lang = lang;
  document.title = t('塔斯克巴英雄图鉴') + ' · Task Bar Hero';
  document.querySelectorAll('[data-ui]').forEach(node=>{ node.textContent = t(node.dataset.ui); });
  for (const [attribute,name] of [['aria-label','uiLabel'],['placeholder','uiPlaceholder'],['content','uiDescription']]) {
    document.querySelectorAll('['+attribute+'][data-'+name.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+']')
      .forEach(node=>node.setAttribute(attribute,t(node.dataset[name])));
  }
  document.getElementById('active-language').textContent = languages[lang];
  if (requested === lang) {
    try { localStorage.setItem('tbh-atlas-language',lang); } catch { /* Optional preference. */ }
  }
  for (const link of switchers) {
    link.addEventListener('click',updateLanguageLinks);
    link.addEventListener('focus',updateLanguageLinks);
  }
  window.addEventListener('hashchange',updateLanguageLinks);
  updateLanguageLinks();
  window.TBH_LOCALE = {lang,t,apply,aliases,term:escapedName};
})();
