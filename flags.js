/* Flaggor ritade som SVG – fungerar likadant på alla enheter och offline. */
'use strict';

const FLAG_NAMES = {
  td: 'Tchad', ro: 'Rumänien', pl: 'Polen', ci: 'Elfenbenskusten', ie: 'Irland', it: 'Italien',
  ng: 'Nigeria', fr: 'Frankrike', pe: 'Peru', lu: 'Luxemburg', ru: 'Ryssland', ml: 'Mali',
  bg: 'Bulgarien', hu: 'Ungern', ee: 'Estland', lt: 'Litauen', ye: 'Jemen', am: 'Armenien',
  ga: 'Gabon', sl: 'Sierra Leone', co: 'Colombia', ve: 'Venezuela', bo: 'Bolivia', ua: 'Ukraina',
  at: 'Österrike', lv: 'Lettland', th: 'Thailand', la: 'Laos', bd: 'Bangladesh', pw: 'Palau',
  jp: 'Japan', bj: 'Benin', mg: 'Madagaskar', is: 'Island', dk: 'Danmark', se: 'Sverige',
  tr: 'Turkiet', cu: 'Kuba', pr: 'Puerto Rico', cz: 'Tjeckien'
};

(function () {
  const r3 = n => Math.round(n * 1000) / 1000;

  // Liggande ränder (med valfria vikter)
  const hs = (c, w) => {
    w = w || c.map(() => 1);
    const tot = w.reduce((a, b) => a + b, 0);
    let y = 0;
    return c.map((col, i) => {
      const h = 20 * w[i] / tot;
      const s = `<rect x="0" y="${r3(y)}" width="30" height="${r3(h + 0.05)}" fill="${col}"/>`;
      y += h;
      return s;
    }).join('');
  };
  // Stående ränder
  const vs = c => c.map((col, i) =>
    `<rect x="${r3(i * 30 / c.length)}" y="0" width="${r3(30 / c.length + 0.05)}" height="20" fill="${col}"/>`).join('');
  // Femuddig stjärna; rot = vinkel (grader) för första spetsen
  const star = (cx, cy, r, fill, rot = -90) => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.382 : r;
      const a = (rot + i * 36) * Math.PI / 180;
      p.push(r3(cx + rr * Math.cos(a)) + ',' + r3(cy + rr * Math.sin(a)));
    }
    return `<polygon points="${p.join(' ')}" fill="${fill}"/>`;
  };
  const bg = c => `<rect width="30" height="20" fill="${c}"/>`;
  const circ = (cx, cy, r, f) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/>`;
  const tri = (fill, tip) => `<polygon points="0,0 ${tip},10 0,20" fill="${fill}"/>`;

  const F = {
    td: vs(['#002664', '#FECB00', '#C60C30']),
    ro: vs(['#002B7F', '#FCD116', '#CE1126']),
    pl: hs(['#FFFFFF', '#DC143C']),
    ci: vs(['#F77F00', '#FFFFFF', '#009E60']),
    ie: vs(['#169B62', '#FFFFFF', '#FF883E']),
    it: vs(['#009246', '#FFFFFF', '#CE2B37']),
    ng: vs(['#008751', '#FFFFFF', '#008751']),
    fr: vs(['#0055A4', '#FFFFFF', '#EF4135']),
    pe: vs(['#D91023', '#FFFFFF', '#D91023']),
    lu: hs(['#ED2939', '#FFFFFF', '#00A1DE']),
    ru: hs(['#FFFFFF', '#0039A6', '#D52B1E']),
    ml: vs(['#14B53A', '#FCD116', '#CE1126']),
    bg: hs(['#FFFFFF', '#00966E', '#D62612']),
    hu: hs(['#CE2939', '#FFFFFF', '#477050']),
    ee: hs(['#0072CE', '#000000', '#FFFFFF']),
    lt: hs(['#FDB913', '#006A44', '#C1272D']),
    ye: hs(['#CE1126', '#FFFFFF', '#000000']),
    am: hs(['#D90012', '#0033A0', '#F2A800']),
    ga: hs(['#009E60', '#FCD116', '#3A75C4']),
    sl: hs(['#1EB53A', '#FFFFFF', '#0072C6']),
    co: hs(['#FCD116', '#003893', '#CE1126'], [2, 1, 1]),
    bo: hs(['#D52B1E', '#F9E300', '#007934']),
    ua: hs(['#0057B7', '#FFD700']),
    at: hs(['#ED2939', '#FFFFFF', '#ED2939']),
    lv: hs(['#9E3039', '#FFFFFF', '#9E3039'], [2, 1, 2]),
    th: hs(['#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'], [1, 1, 2, 1, 1]),
    la: hs(['#CE1126', '#002868', '#CE1126'], [1, 2, 1]) + circ(15, 10, 4, '#FFFFFF'),
    bd: bg('#006A4E') + circ(13.5, 10, 6, '#F42A41'),
    pw: bg('#4AADD6') + circ(13.2, 10, 6, '#FFDE00'),
    jp: bg('#FFFFFF') + circ(15, 10, 6, '#BC002D'),
    bj: bg('#FCD116') + '<rect x="12" y="10" width="18" height="10" fill="#E8112D"/><rect width="12" height="20" fill="#008751"/>',
    mg: bg('#FC3D32') + '<rect x="10" y="10" width="20" height="10" fill="#007E3A"/><rect width="10" height="20" fill="#FFFFFF"/>',
    is: bg('#02529C') + '<rect x="8" y="0" width="5" height="20" fill="#FFFFFF"/><rect x="0" y="7.5" width="30" height="5" fill="#FFFFFF"/>' +
        '<rect x="9.25" y="0" width="2.5" height="20" fill="#DC1E35"/><rect x="0" y="8.75" width="30" height="2.5" fill="#DC1E35"/>',
    dk: bg('#C8102E') + '<rect x="9" y="0" width="3" height="20" fill="#FFFFFF"/><rect x="0" y="8.5" width="30" height="3" fill="#FFFFFF"/>',
    se: bg('#006AA7') + '<rect x="9" y="0" width="3.2" height="20" fill="#FECC00"/><rect x="0" y="8.4" width="30" height="3.2" fill="#FECC00"/>',
    tr: bg('#E30A17') + circ(11, 10, 5, '#FFFFFF') + circ(12.25, 10, 4, '#E30A17') + star(17.3, 10, 2.5, '#FFFFFF', 180),
    cu: hs(['#002A8F', '#FFFFFF', '#002A8F', '#FFFFFF', '#002A8F']) + tri('#CF142B', 17.3) + star(5.8, 10, 3, '#FFFFFF'),
    pr: hs(['#ED0000', '#FFFFFF', '#ED0000', '#FFFFFF', '#ED0000']) + tri('#0050F0', 17.3) + star(5.8, 10, 3, '#FFFFFF'),
    cz: hs(['#FFFFFF', '#D7141A']) + tri('#11457E', 15),
    ve: (function () {
      let s = hs(['#FFCC00', '#00247D', '#CF142B']);
      for (let i = 0; i < 8; i++) {
        const a = (160 - i * (140 / 7)) * Math.PI / 180;
        s += star(15 + 4.6 * Math.cos(a), 12.6 - 4.6 * Math.sin(a), 0.75, '#FFFFFF');
      }
      return s;
    })()
  };

  window.flagSVG = function (code, cls) {
    const inner = F[code] || bg('#888');
    return `<svg class="${cls || 'flag'}" viewBox="0 0 30 20" preserveAspectRatio="none" role="img" aria-label="Flagga">` +
      inner + `<rect width="30" height="20" fill="none" stroke="rgba(0,0,0,.25)" stroke-width=".3"/></svg>`;
  };
  window.FLAG_CODES = Object.keys(F);
})();
