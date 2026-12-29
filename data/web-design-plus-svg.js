/* Webデザイン・アニメーション辞典 — あとから足した項目：SVGで描く（WD は data/web-design-core.js） */
TABS.splice(TABS.findIndex((t) => t.id === 'loading'), 0, { id:'svg', label:'SVG・Canvas', icon:'✒',
  intro:'写真や普通のCSSだけでは作れない絵を、コードで描くタブです。<b>SVG</b>は、線や形を1つずつ持っている絵で、拡大してもぼけず、色や形を後から変えられます。<b>Canvas</b>は、JavaScriptで1こまずつ塗る紙で、数が多い絵や、指の動きに合わせて変わる絵に向いています。',
  sections:[] });
