const A4 = { w: 794, h: 1123 };

const INK = '#1b1b1b';
const CREAM = '#fff8e6';
const PAPER = '#fffdf7';
const YELLOW = '#fdcf32';
const GOLD = '#ddaf4d';
const GOLD_DEEP = '#8a6418';
const GOLD_LIGHT = '#f3d99b';
const MUTED = '#6b665c';
const BODY = '#3a352c';

function tTxt(html, o) { return makeEl('text', Object.assign({ html }, o)); }
function tRect(o) { return makeEl('shape', Object.assign({ shape: 'rect' }, o)); }
function tEllipse(o) { return makeEl('shape', Object.assign({ shape: 'ellipse' }, o)); }
function tShape(shape, o) { return makeEl('shape', Object.assign({ shape }, o)); }
function tIcon(name, o) { return makeEl('icon', Object.assign({ icon: name }, o)); }
function tImg(o) { return makeEl('image', o); }

const TEMPLATES = [
  {
    id: 'brief',
    name: 'Brief',
    meta: 'A4 · briefpapier',
    size: 'A4 staand',
    category: 'print',
    build() {
      return {
        title: 'Brief op briefpapier',
        page: { preset: 'a4p', w: 794, h: 1123, bg: PAPER, pattern: false },
        elements: [
          tRect({ x: 0, y: 0, w: 794, h: 12, fill: YELLOW, name: 'Gele rand' }),
          tImg({ x: 60, y: 52, w: 220, h: 57, src: LOGO_DATA, name: 'Logo', fit: 'contain' }),
          tTxt('Utrecht, 12 maart 2026', { x: 450, y: 64, w: 284, size: 12, color: MUTED, align: 'right' }),
          tTxt('PROOST@BROUWERIJNOOITGEDACHT.NL  ·  BROUWERIJNOOITGEDACHT.NL', { x: 60, y: 140, w: 674, size: 8.5, weight: 700, color: GOLD_DEEP, letterSpacing: 1.3 }),
          tTxt('Een biertje voor\njouw moment', { x: 58, y: 190, w: 620, font: 'ITC Avant Garde', size: 52, lineHeight: 1.0, color: INK }),
          tRect({ x: 60, y: 330, w: 76, h: 8, fill: GOLD, name: 'Accentlijn' }),
          tTxt('Beste bierliefhebber,\n\nWij zijn Brouwerij Nooitgedacht: een Utrechtse vriendenclub die sinds 2017 brouwt, proeft en experimenteert. Van een robijnrode bock tot een zomerse tripel — elk bier begint bij een goed idee en een volle ketel.\n\nHeb je een plan, een feest of gewoon dorst? Mail ons en we kijken wat we samen kunnen brouwen.\n\nProost,\nde brouwers', { x: 60, y: 376, w: 600, size: 15, lineHeight: 1.65, color: BODY }),
          tTxt('Brouwerij Nooitgedacht · Utrecht · sinds 2017', { x: 60, y: 1030, w: 500, size: 9, weight: 700, color: MUTED, letterSpacing: 1.2 }),
          tEllipse({ x: 654, y: 118, w: 84, h: 84, fill: 'none', stroke: GOLD, strokeWidth: 1.5, opacity: 0.75 }),
          tEllipse({ x: 702, y: 196, w: 34, h: 34, fill: 'none', stroke: GOLD, strokeWidth: 1.2, opacity: 0.55 }),
          tEllipse({ x: 612, y: 224, w: 18, h: 18, fill: GOLD, opacity: 0.35 })
        ]
      };
    }
  },

  {
    id: 'poster-proefavond',
    name: 'Poster proefavond',
    meta: 'A4 · poster',
    size: 'A4 staand',
    category: 'print',
    build() {
      return {
        title: 'Poster proefavond',
        page: { preset: 'a4p', w: 794, h: 1123, bg: INK, pattern: false },
        elements: [
          tTxt('BROUWERIJ NOOITGEDACHT · UTRECHT', { x: 60, y: 58, w: 640, size: 10.5, weight: 700, color: GOLD, letterSpacing: 2.2 }),
          tTxt('PROEF', { x: 48, y: 118, w: 730, font: 'ITC Avant Garde', size: 190, lineHeight: 0.88, color: YELLOW }),
          tTxt('AVOND', { x: 48, y: 294, w: 730, font: 'ITC Avant Garde', size: 190, lineHeight: 0.88, color: CREAM }),
          tEllipse({ x: 646, y: 112, w: 92, h: 92, fill: 'none', stroke: YELLOW, strokeWidth: 1.8, opacity: 0.85 }),
          tEllipse({ x: 702, y: 216, w: 42, h: 42, fill: 'none', stroke: GOLD, strokeWidth: 1.4, opacity: 0.7 }),
          tEllipse({ x: 614, y: 252, w: 20, h: 20, fill: YELLOW, opacity: 0.45 }),
          tRect({ x: 60, y: 528, w: 674, h: 188, fill: CREAM, radius: 14, name: 'Datumkaart' }),
          tTxt('KOM PROEVEN', { x: 88, y: 556, w: 400, size: 10.5, weight: 700, color: GOLD_DEEP, letterSpacing: 2 }),
          tTxt('VRIJ 12 DEC', { x: 84, y: 580, w: 620, font: 'ITC Avant Garde', size: 64, color: INK }),
          tTxt('Vanaf 19:00 · De Ketel, Utrecht', { x: 88, y: 662, w: 600, size: 13, color: BODY }),
          tRect({ x: 60, y: 764, w: 432, h: 78, fill: YELLOW, radius: 39, name: 'Knop' }),
          tTxt('MELD JE AAN', { x: 94, y: 785, w: 320, font: 'ITC Avant Garde', size: 29, color: INK }),
          tIcon('pijl', { x: 428, y: 790, w: 30, h: 30, color: INK }),
          tTxt('proost@brouwerijnooitgedacht.nl', { x: 60, y: 880, w: 500, size: 11, color: '#a89a83' }),
          tImg({ x: 60, y: 928, w: 200, h: 112, src: LOGO_LIGHT, name: 'Logo', fit: 'contain' }),
          tTxt('Proost!', { x: 560, y: 960, w: 180, font: 'Caveat', size: 56, color: YELLOW, align: 'right' }),
          tTxt('NOOIT TE VEEL', { x: 560, y: 1030, w: 180, size: 9, weight: 700, color: GOLD, letterSpacing: 2, align: 'right' })
        ]
      };
    }
  },

  {
    id: 'flyer-brouwsessie',
    name: 'Flyer brouwsessie',
    meta: 'A4 · oproep',
    size: 'A4 staand',
    category: 'print',
    build() {
      return {
        title: 'Flyer brouwsessie',
        page: { preset: 'a4p', w: 794, h: 1123, bg: CREAM, pattern: false },
        elements: [
          tImg({ x: 56, y: 48, w: 180, h: 46, src: LOGO_DATA, name: 'Logo', fit: 'contain' }),
          tTxt('BROUW', { x: 52, y: 148, w: 700, font: 'ITC Avant Garde', size: 118, lineHeight: 0.9, color: INK }),
          tTxt('MEE', { x: 52, y: 254, w: 700, font: 'ITC Avant Garde', size: 118, lineHeight: 0.9, color: GOLD_DEEP }),
          tRect({ x: 58, y: 400, w: 84, h: 9, fill: GOLD, name: 'Accentlijn' }),
          tTxt('Eén ketel, een middag, een club mensen die te veel van bier houdt. Wij brouwen, jij proeft en denkt mee over het volgende recept.', { x: 56, y: 444, w: 600, size: 16, lineHeight: 1.6, color: BODY }),
          tRect({ x: 56, y: 572, w: 682, h: 86, fill: PAPER, stroke: GOLD_LIGHT, strokeWidth: 1.5, radius: 10, name: 'Info 1' }),
          tTxt('WANNEER', { x: 78, y: 590, w: 160, size: 9, weight: 700, color: GOLD_DEEP, letterSpacing: 1.6 }),
          tTxt('Zaterdag 14 maart · 13:00', { x: 78, y: 610, w: 420, size: 15, weight: 700, color: INK }),
          tRect({ x: 56, y: 674, w: 682, h: 86, fill: PAPER, stroke: GOLD_LIGHT, strokeWidth: 1.5, radius: 10, name: 'Info 2' }),
          tTxt('WAAR', { x: 78, y: 692, w: 160, size: 9, weight: 700, color: GOLD_DEEP, letterSpacing: 1.6 }),
          tTxt('De Ketel · Utrecht', { x: 78, y: 712, w: 420, size: 15, weight: 700, color: INK }),
          tRect({ x: 56, y: 776, w: 682, h: 86, fill: PAPER, stroke: GOLD_LIGHT, strokeWidth: 1.5, radius: 10, name: 'Info 3' }),
          tTxt('MEENEMEN', { x: 78, y: 794, w: 160, size: 9, weight: 700, color: GOLD_DEEP, letterSpacing: 1.6 }),
          tTxt('Nieuwsgierigheid (en een leeg glas)', { x: 78, y: 814, w: 560, size: 15, weight: 700, color: INK }),
          tRect({ x: 56, y: 910, w: 386, h: 74, fill: YELLOW, radius: 37, name: 'Knop' }),
          tTxt('MAIL VOOR EEN PLEKJE', { x: 86, y: 930, w: 330, font: 'ITC Avant Garde', size: 24, color: INK }),
          tTxt('proost@brouwerijnooitgedacht.nl', { x: 56, y: 1028, w: 500, size: 10, weight: 700, color: MUTED, letterSpacing: 0.6 }),
          tEllipse({ x: 620, y: 190, w: 76, h: 76, fill: 'none', stroke: GOLD, strokeWidth: 1.6, opacity: 0.8 }),
          tEllipse({ x: 680, y: 286, w: 38, h: 38, fill: 'none', stroke: GOLD, strokeWidth: 1.3, opacity: 0.55 }),
          tEllipse({ x: 606, y: 338, w: 18, h: 18, fill: YELLOW, opacity: 0.6 })
        ]
      };
    }
  },

  {
    id: 'uitnodiging',
    name: 'Uitnodiging',
    meta: 'A5 · kaart',
    size: 'A5 staand',
    category: 'print',
    build() {
      return {
        title: 'Uitnodiging proeverij',
        page: { preset: 'a5p', w: 559, h: 794, bg: PAPER, pattern: false },
        elements: [
          tShape('arch', { x: 80, y: 42, w: 400, h: 330, fill: YELLOW, name: 'Boog' }),
          tTxt('KOM', { x: 110, y: 118, w: 340, font: 'ITC Avant Garde', size: 58, color: INK, align: 'center' }),
          tTxt('PROEVEN', { x: 100, y: 186, w: 360, font: 'ITC Avant Garde', size: 58, color: INK, align: 'center' }),
          tTxt('Zondag 21 december · 14:00', { x: 60, y: 424, w: 439, size: 16, weight: 700, color: INK, align: 'center' }),
          tTxt('Brouwerij Nooitgedacht · Utrecht', { x: 60, y: 458, w: 439, size: 12, color: MUTED, align: 'center' }),
          tRect({ x: 240, y: 506, w: 80, h: 6, fill: GOLD, name: 'Accentlijn' }),
          tTxt('Proef onze bock, tripel en het nieuwste experiment. Meld je aan via proost@brouwerijnooitgedacht.nl.', { x: 80, y: 544, w: 399, size: 12, lineHeight: 1.6, color: BODY, align: 'center' }),
          tImg({ x: 160, y: 648, w: 240, h: 62, src: LOGO_DATA, name: 'Logo', fit: 'contain' }),
          tTxt('Proost!', { x: 380, y: 700, w: 120, font: 'Caveat', size: 38, color: GOLD_DEEP, align: 'right' }),
          tEllipse({ x: 36, y: 580, w: 44, h: 44, fill: 'none', stroke: GOLD, strokeWidth: 1.4, opacity: 0.7 }),
          tEllipse({ x: 470, y: 600, w: 22, h: 22, fill: YELLOW, opacity: 0.65 })
        ]
      };
    }
  },

  {
    id: 'bierkaart',
    name: 'Bierkaart',
    meta: 'A4 · menukaart',
    size: 'A4 staand',
    category: 'print',
    build() {
      return {
        title: 'Bierkaart',
        page: { preset: 'a4p', w: 794, h: 1123, bg: PAPER, pattern: false },
        elements: [
          tTxt('BIERKAART', { x: 58, y: 64, w: 520, font: 'ITC Avant Garde', size: 62, color: INK }),
          tImg({ x: 604, y: 52, w: 110, h: 62, src: LOGO_STACK, name: 'Logo', fit: 'contain' }),
          tTxt('WAT ER IN DE KETEL ZIT', { x: 60, y: 132, w: 400, size: 9, weight: 700, color: GOLD_DEEP, letterSpacing: 2 }),
          tRect({ x: 60, y: 162, w: 674, h: 2, fill: INK, name: 'Lijn' }),
          tTxt('Nooit Genoeg', { x: 60, y: 206, w: 420, font: 'ITC Avant Garde', size: 36, color: INK }),
          tTxt('BOCK · 6,5%', { x: 520, y: 208, w: 214, size: 10, weight: 700, color: GOLD_DEEP, letterSpacing: 1.6, align: 'right' }),
          tTxt('Robijnrood, karamel, donker fruit en een verrassend droge afdronk. Voor bij het vuur, de barbecue of een goede kaas.', { x: 60, y: 260, w: 674, size: 15, lineHeight: 1.6, color: BODY }),
          tRect({ x: 60, y: 372, w: 674, h: 1, fill: GOLD_LIGHT, name: 'Lijn' }),
          tTxt('Nooit Op', { x: 60, y: 406, w: 420, font: 'ITC Avant Garde', size: 36, color: INK }),
          tTxt('TRIPEL · 7,5%', { x: 520, y: 420, w: 214, size: 10, weight: 700, color: GOLD_DEEP, letterSpacing: 1.6, align: 'right' }),
          tTxt('Zacht en fris, vol mout, licht-kruidige hop en een vleugje bloemenhoning. Een zomerse tripel die blijft doorgaan.', { x: 60, y: 460, w: 674, size: 15, lineHeight: 1.6, color: BODY }),
          tRect({ x: 60, y: 572, w: 674, h: 1, fill: GOLD_LIGHT, name: 'Lijn' }),
          tTxt('Tinkerbock', { x: 60, y: 606, w: 420, font: 'ITC Avant Garde', size: 36, color: INK }),
          tTxt('BOCK · EENMALIG', { x: 520, y: 620, w: 214, size: 10, weight: 700, color: GOLD_DEEP, letterSpacing: 1.6, align: 'right' }),
          tTxt('Gebrouwen op verzoek van De Alliantie. 1000 liter experiment bij de Sallandse Brouwerij. Op is op.', { x: 60, y: 660, w: 674, size: 15, lineHeight: 1.6, color: BODY }),
          tRect({ x: 60, y: 772, w: 674, h: 1, fill: GOLD_LIGHT, name: 'Lijn' }),
          tTxt('Proost!', { x: 58, y: 850, w: 300, font: 'Caveat', size: 68, color: GOLD_DEEP }),
          tTxt('Brouwerij Nooitgedacht · Utrecht\nproost@brouwerijnooitgedacht.nl', { x: 60, y: 1000, w: 500, size: 10, lineHeight: 1.6, color: MUTED }),
          tEllipse({ x: 640, y: 740, w: 86, h: 86, fill: 'none', stroke: GOLD, strokeWidth: 1.6, opacity: 0.8 }),
          tEllipse({ x: 600, y: 830, w: 30, h: 30, fill: YELLOW, opacity: 0.6 })
        ]
      };
    }
  },

  {
    id: 'post-vierkant',
    name: 'Instagram vierkant',
    meta: '1080 × 1080 · 1:1',
    size: 'Vierkant 1080',
    category: 'social',
    build() {
      return {
        title: 'Instagram vierkant',
        page: { preset: 'ig-square', w: 1080, h: 1080, bg: INK, pattern: false },
        elements: [
          tImg({ x: 70, y: 60, w: 260, h: 146, src: LOGO_LIGHT, name: 'Logo', fit: 'contain' }),
          tTxt('NOOIT', { x: 62, y: 280, w: 960, font: 'ITC Avant Garde', size: 190, lineHeight: 0.9, color: CREAM }),
          tTxt('GENOEG', { x: 62, y: 440, w: 960, font: 'ITC Avant Garde', size: 190, lineHeight: 0.9, color: YELLOW }),
          tTxt('ONZE BOCK IS TERUG', { x: 66, y: 660, w: 800, size: 22, weight: 700, color: GOLD, letterSpacing: 3 }),
          tTxt('Robijnrood · karamel · donker fruit · droge afdronk', { x: 66, y: 706, w: 820, size: 20, color: '#d8cfbd' }),
          tRect({ x: 66, y: 840, w: 320, h: 76, fill: YELLOW, radius: 38, name: 'Knop' }),
          tTxt('PROEF BIJ ONS', { x: 96, y: 860, w: 260, font: 'ITC Avant Garde', size: 24, color: INK }),
          tTxt('BROUWERIJNOOITGEDACHT.NL', { x: 66, y: 980, w: 600, size: 16, weight: 700, color: GOLD_LIGHT, letterSpacing: 2 }),
          tEllipse({ x: 830, y: 160, w: 160, h: 160, fill: 'none', stroke: YELLOW, strokeWidth: 2.5, opacity: 0.85 }),
          tEllipse({ x: 900, y: 360, w: 70, h: 70, fill: 'none', stroke: GOLD, strokeWidth: 2, opacity: 0.6 }),
          tEllipse({ x: 790, y: 470, w: 34, h: 34, fill: YELLOW, opacity: 0.4 })
        ]
      };
    }
  },

  {
    id: 'story',
    name: 'Instagram story',
    meta: '1080 × 1920 · 9:16',
    size: 'Story 1080×1920',
    category: 'social',
    build() {
      return {
        title: 'Instagram story',
        page: { preset: 'ig-story', w: 1080, h: 1920, bg: INK, pattern: false },
        elements: [
          tShape('arch', { x: 290, y: 100, w: 500, h: 360, fill: YELLOW, name: 'Boog' }),
          tImg({ x: 400, y: 150, w: 280, h: 158, src: LOGO_STACK, name: 'Logo', fit: 'contain' }),
          tTxt('PROOST', { x: 50, y: 560, w: 980, font: 'ITC Avant Garde', size: 224, lineHeight: 0.9, color: CREAM, align: 'center' }),
          tTxt('MET ONS', { x: 50, y: 780, w: 980, font: 'ITC Avant Garde', size: 104, color: GOLD, align: 'center' }),
          tRect({ x: 80, y: 1020, w: 920, h: 250, fill: CREAM, radius: 22, name: 'Datumkaart' }),
          tTxt('VRIJ 12 DEC', { x: 120, y: 1050, w: 840, font: 'ITC Avant Garde', size: 82, color: INK, align: 'center' }),
          tTxt('19:00 · DE KETEL, UTRECHT', { x: 120, y: 1160, w: 840, size: 22, weight: 700, color: BODY, letterSpacing: 2, align: 'center' }),
          tRect({ x: 240, y: 1350, w: 600, h: 110, fill: YELLOW, radius: 55, name: 'Knop' }),
          tTxt('MELD JE AAN', { x: 300, y: 1382, w: 480, font: 'ITC Avant Garde', size: 38, color: INK, align: 'center' }),
          tTxt('proost@brouwerijnooitgedacht.nl', { x: 80, y: 1540, w: 920, size: 20, color: GOLD_LIGHT, align: 'center' }),
          tImg({ x: 380, y: 1620, w: 320, h: 180, src: LOGO_LIGHT, name: 'Logo', fit: 'contain' }),
          tEllipse({ x: 60, y: 300, w: 120, h: 120, fill: 'none', stroke: GOLD, strokeWidth: 2, opacity: 0.7 }),
          tEllipse({ x: 900, y: 780, w: 90, h: 90, fill: 'none', stroke: YELLOW, strokeWidth: 2, opacity: 0.65 }),
          tEllipse({ x: 120, y: 860, w: 36, h: 36, fill: YELLOW, opacity: 0.5 })
        ]
      };
    }
  },

  {
    id: 'li-banner',
    name: 'LinkedIn banner',
    meta: '1584 × 396 · banner',
    size: 'Banner 1584×396',
    category: 'social',
    build() {
      return {
        title: 'LinkedIn banner',
        page: { preset: 'li-banner', w: 1584, h: 396, bg: CREAM, pattern: false },
        elements: [
          tTxt('BIER OP MAAT', { x: 72, y: 96, w: 900, font: 'ITC Avant Garde', size: 96, color: INK }),
          tTxt('Voor festivals, zaken en clubs met een goed idee. Wij denken mee over de receptuur en brouwen het samen.', { x: 76, y: 214, w: 760, size: 18, lineHeight: 1.5, color: BODY }),
          tRect({ x: 76, y: 316, w: 240, h: 8, fill: YELLOW, name: 'Accentlijn' }),
          tImg({ x: 1140, y: 96, w: 300, h: 169, src: LOGO_STACK, name: 'Logo', fit: 'contain' }),
          tTxt('PROOST@BROUWERIJNOOITGEDACHT.NL', { x: 76, y: 340, w: 700, size: 11, weight: 700, color: GOLD_DEEP, letterSpacing: 1.6 }),
          tEllipse({ x: 990, y: 260, w: 80, h: 80, fill: 'none', stroke: GOLD, strokeWidth: 2, opacity: 0.75 }),
          tEllipse({ x: 1060, y: 310, w: 34, h: 34, fill: YELLOW, opacity: 0.65 })
        ]
      };
    }
  },

  {
    id: 'ig-post',
    name: 'Instagram post',
    meta: '1080 × 1350 · 4:5',
    size: 'Staand 1080×1350',
    category: 'social',
    build() {
      return {
        title: 'Instagram post',
        page: { preset: 'ig-portrait', w: 1080, h: 1350, bg: YELLOW, pattern: false },
        elements: [
          tTxt('BROUW', { x: 60, y: 150, w: 960, font: 'ITC Avant Garde', size: 232, lineHeight: 0.9, color: INK }),
          tTxt('MEE', { x: 60, y: 360, w: 960, font: 'ITC Avant Garde', size: 232, lineHeight: 0.9, color: INK }),
          tTxt('MET ONS', { x: 66, y: 620, w: 700, font: 'Caveat', size: 96, color: GOLD_DEEP }),
          tTxt('Zaterdag 14 maart · 13:00\nDe Ketel · Utrecht', { x: 66, y: 780, w: 700, size: 26, weight: 700, lineHeight: 1.4, color: INK }),
          tTxt('Een middag brouwen, proeven en meedenken over het volgende recept.', { x: 66, y: 900, w: 760, size: 20, lineHeight: 1.5, color: BODY }),
          tRect({ x: 66, y: 1040, w: 340, h: 80, fill: INK, radius: 40, name: 'Knop' }),
          tTxt('MAIL ONS', { x: 100, y: 1062, w: 260, font: 'ITC Avant Garde', size: 26, color: CREAM }),
          tImg({ x: 70, y: 1210, w: 250, h: 64, src: LOGO_DATA, name: 'Logo', fit: 'contain' }),
          tEllipse({ x: 840, y: 180, w: 140, h: 140, fill: 'none', stroke: INK, strokeWidth: 2, opacity: 0.35 }),
          tEllipse({ x: 900, y: 360, w: 50, h: 50, fill: 'none', stroke: INK, strokeWidth: 2, opacity: 0.25 })
        ]
      };
    }
  },

  {
    id: 'fb-post',
    name: 'Facebook post',
    meta: '1200 × 630 · 1,9:1',
    size: 'Link 1200×630',
    category: 'social',
    build() {
      return {
        title: 'Facebook post',
        page: { preset: 'fb-link', w: 1200, h: 630, bg: INK, pattern: false },
        elements: [
          tImg({ x: 60, y: 48, w: 220, h: 124, src: LOGO_LIGHT, name: 'Logo', fit: 'contain' }),
          tTxt('PROOST', { x: 56, y: 196, w: 1080, font: 'ITC Avant Garde', size: 132, color: CREAM }),
          tTxt('OP NOOITGEDACHT', { x: 60, y: 330, w: 900, font: 'ITC Avant Garde', size: 48, color: YELLOW }),
          tTxt('Bier, bubbels en een club die te veel van brouwen houdt.', { x: 62, y: 410, w: 780, size: 20, color: '#d8cfbd' }),
          tTxt('BROUWERIJNOOITGEDACHT.NL', { x: 62, y: 548, w: 600, size: 13, weight: 700, color: GOLD, letterSpacing: 2 }),
          tEllipse({ x: 920, y: 110, w: 140, h: 140, fill: 'none', stroke: YELLOW, strokeWidth: 2.4, opacity: 0.8 }),
          tEllipse({ x: 1000, y: 300, w: 60, h: 60, fill: 'none', stroke: GOLD, strokeWidth: 2, opacity: 0.6 }),
          tEllipse({ x: 900, y: 390, w: 26, h: 26, fill: YELLOW, opacity: 0.45 })
        ]
      };
    }
  },

  {
    id: 'carousel',
    name: 'Carousel slide',
    meta: '1080 × 1350 · 4:5',
    size: 'Staand 1080×1350',
    category: 'social',
    build() {
      return {
        title: 'Carousel slide',
        page: { preset: 'ig-portrait', w: 1080, h: 1350, bg: CREAM, pattern: false },
        elements: [
          tTxt('3 BIEREN', { x: 60, y: 170, w: 960, font: 'ITC Avant Garde', size: 140, lineHeight: 0.9, color: INK }),
          tTxt('1 VERHAAL', { x: 60, y: 320, w: 960, font: 'ITC Avant Garde', size: 140, lineHeight: 0.9, color: GOLD_DEEP }),
          tRect({ x: 64, y: 500, w: 84, h: 8, fill: YELLOW, name: 'Accentlijn' }),
          tTxt('Nooit Genoeg', { x: 64, y: 570, w: 600, font: 'ITC Avant Garde', size: 40, color: INK }),
          tTxt('BOCK · 6,5%', { x: 64, y: 620, w: 300, size: 14, weight: 700, color: GOLD_DEEP, letterSpacing: 2 }),
          tTxt('Nooit Op', { x: 64, y: 720, w: 600, font: 'ITC Avant Garde', size: 40, color: INK }),
          tTxt('TRIPEL · 7,5%', { x: 64, y: 770, w: 300, size: 14, weight: 700, color: GOLD_DEEP, letterSpacing: 2 }),
          tTxt('Tinkerbock', { x: 64, y: 870, w: 600, font: 'ITC Avant Garde', size: 40, color: INK }),
          tTxt('BOCK · EENMALIG', { x: 64, y: 920, w: 300, size: 14, weight: 700, color: GOLD_DEEP, letterSpacing: 2 }),
          tTxt('Proef ze alle drie bij ons in Utrecht.', { x: 64, y: 1040, w: 700, size: 22, color: BODY }),
          tImg({ x: 64, y: 1160, w: 250, h: 64, src: LOGO_DATA, name: 'Logo', fit: 'contain' }),
          tEllipse({ x: 840, y: 180, w: 150, h: 150, fill: 'none', stroke: GOLD, strokeWidth: 2.2, opacity: 0.75 }),
          tEllipse({ x: 920, y: 400, w: 50, h: 50, fill: YELLOW, opacity: 0.55 })
        ]
      };
    }
  },

  {
    id: 'leeg-a4',
    name: 'Leeg A4',
    meta: 'A4 · leeg',
    size: 'A4 staand',
    category: 'print',
    build() {
      return { title: 'Leeg A4', page: { preset: 'a4p', w: 794, h: 1123, bg: PAPER, pattern: false }, elements: [] };
    }
  },

  {
    id: 'leeg-post',
    name: 'Leeg social',
    meta: '1080 × 1080 · 1:1',
    size: 'Vierkant 1080',
    category: 'social',
    build() {
      return { title: 'Leeg vierkant', page: { preset: 'ig-square', w: 1080, h: 1080, bg: CREAM, pattern: false }, elements: [] };
    }
  }
];
