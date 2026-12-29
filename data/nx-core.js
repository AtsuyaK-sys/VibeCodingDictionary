/* あとから足す項目の入れ口。data/nx-<ページ名>.js が使う。HTML では VD.render のすぐ前に読む
   NX.add('タブのid', { before:'この題名の節の前に入れる（無ければ最後）', title:'節の題名', note:'節の説明', layout:'cards'|'cards lg'|'rows', items:[ …ほかの項目と同じ形… ] })
   NX.into('タブのid', '前からある節の題名', [ …項目… ])       前からある節の、最後に足す
   NX.cite({ '項目の名前':{ source:[['名前', 'URL']], checked:'2026年12月29日' } })   項目に直接 source・checked を書いてもよい */
window.NX = (() => {
  const tab = (id) => TABS.find((x) => x.id === id) || console.error('nx: タブが無い：' + id), plain = (s) => String(s || '').replace(/<[^>]+>/g, '').trim();
  const mark = (items) => { items.forEach((it) => { it.nx = true; }); return items; };
  return {
    add(id, sec){ const t = tab(id); if (!t) return; mark(sec.items || []); const i = sec.before ? t.sections.findIndex((s) => plain(s.title) === plain(sec.before)) : -1; if (sec.before && i < 0) console.error('nx: 節が無い：' + sec.before); i < 0 ? t.sections.push(sec) : t.sections.splice(i, 0, sec); },
    into(id, title, items){ const t = tab(id), s = t && t.sections.find((x) => plain(x.title) === plain(title) && x.items); if (!s) return console.error('nx: 項目の節が無い：' + title); s.items.push(...mark(items)); },
    cite(map){ VD.annotate(TABS, map); },
  };
})();
