import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const textureDirectory = fileURLToPath(new URL('../public/textures/', import.meta.url));

const textures = {
  diamant: {
    palette: { b: '#145477', B: '#176a9b', c: '#2caecb', C: '#43d7e8', W: '#d9ffff' },
    raster: [
      '0000 0000 0000 0000',
      '0000 0000 bBBB 0000',
      '0000 00BB CCCC BB00',
      '0000 0BWW CCCC WWB0',
      '000B WWCC CCCC WWB0',
      '00BW WWCC CCCC WWWB',
      '0BWW CCWW CCCC WWWB',
      '0BWW CCWW CCCC WWWB',
      '0BWW CCWW CCCC WWWB',
      '00BW WWCC CCCC WWWB',
      '000B WWCC CCCC WWB0',
      '0000 BWWC CCCC WB00',
      '0000 0BCC CCCC B000',
      '0000 00BB CCCC 0000',
      '0000 0000 bBB0 0000',
      '0000 0000 0000 0000',
    ],
  },
  smaragd: {
    palette: { e: '#075333', E: '#087443', g: '#18a653', G: '#24c66a', w: '#a5ff9b' },
    raster: [
      '0000 0000 0000 0000',
      '0000 0000 EEEE 0000',
      '0000 00EE GGGG EE00',
      '0000 0EGG GGGG GG E0',
      '000E GGww GGGG GGE0',
      '00EG GwwG GGGG GGGE',
      '0EGG GwwG GGGG GGGE',
      '0EGG GGwG GGGG GGGE',
      '0EGG GGGG wGGG GGGE',
      '00EG GGGG GGGG GGE0',
      '000E GGGG GGGG GE00',
      '0000 EGGG GGGG E000',
      '0000 0EGG GGGG E000',
      '0000 00EE GGGG 0000',
      '0000 0000 eEE0 0000',
      '0000 0000 0000 0000',
    ],
  },
  gold: {
    palette: { g: '#80500f', G: '#9b6513', y: '#d99a25', Y: '#f2c348', W: '#ffe58b' },
    raster: [
      '0000 0000 0000 0000',
      '0000 0000 0000 0000',
      '0000 GGGG GGGG 0000',
      '000G Gyyy yyyy G000',
      '00Gg yYYy yYYy gG00',
      '0Ggy YWWy yyYY ygG0',
      '0Gyy YYYy yYyY yyG0',
      '0Gyy YYYy yYyY yyG0',
      '0Gyy YYYy yYyY yyG0',
      '00Gg yYYy YYYy gG00',
      '000G Gyyy yyyy G000',
      '0000 GGGG GGGG 0000',
      '0000 0000 0000 0000',
      '0000 0000 0000 0000',
      '0000 0000 0000 0000',
      '0000 0000 0000 0000',
    ],
  },
  dirt: {
    palette: { d: '#754622', D: '#936039', b: '#65401f' },
    raster: [
      'dDdD ddbD dDdD bddD',
      'DdbD DdDd ddbD DdDd',
      'ddDd ddDd DdDd ddDd',
      'dDdD dDdD bDdD dDdD',
      'dddD DdDd ddDd DdDd',
      'Dddd Dddd DdDd dddd',
      'ddDd ddDd DdDd ddDd',
      'dDbD bdDd DdDd dDbD',
      'dDdD ddbD dDdD bddD',
      'DdbD DdDd ddbD DdDd',
      'ddDd ddDd DdDd ddDd',
      'dDdD dDdD bDdD dDdD',
      'dddD DdDd ddDd DdDd',
      'Dddd Dddd DdDd dddd',
      'ddDd ddDd DdDd ddDd',
      'dDbD bdDd DdDd dDbD',
    ],
  },
  'grass-top': {
    palette: { G: '#67a936', g: '#3f7f2a' },
    raster: [
      'GGGG GGGG gGGG GGGG',
      'GgGG GGGG GGGG GGgG',
      'GGGG gGGG GGGG GGGG',
      'GGGG GGGG GgGG GGGG',
      'gGGG GGGG GGGG GGGg',
      'GGGG GgGG GGGG gGGG',
      'GGGG GGGG GGGG GGGG',
      'GGgG GGGG gGGG GGGG',
      'GGGG GGGG GGGG gGGG',
      'GGGG gGGG GGGG GGGG',
      'GgGG GGGG GGGG GGgG',
      'GGGG GGGG gGGG GGGG',
      'gGGG GGGG GGGG GGGg',
      'GGGG GgGG GGGG GGGG',
      'GGGG GGGG GGGG gGGG',
      'GGGG gGGG GGGG GGGG',
    ],
  },
  'grass-side': {
    palette: { G: '#67a936', g: '#3f7f2a' },
    raster: [
      'GGGG GGGG GGGG GGGG',
      'GGgG GGGG GGGG gGGG',
      'GGGG GGGG gGGG GGGG',
      'gGGG GGGG GGGG GGGg',
      'ggGG GGGG GGGG GGgg',
      '0ggG GGGG GGGG Ggg0',
      '00gG GGGG GGgG gg00',
      '000g GGGG GGGg 0000',
      '0000 gGGG GGg0 0000',
      '0000 0ggG Gg00 0000',
      '0000 00gG g000 0000',
      '0000 000g 0000 0000',
      '0000 0000 0000 0000',
      '0000 0000 0000 0000',
      '0000 0000 0000 0000',
      '0000 0000 0000 0000',
    ],
  },
  'grass-block': {
    palette: {
      G: '#78a947',
      g: '#63963d',
      B: '#76533d',
      b: '#654936',
      D: '#9b7052',
      d: '#ad7e5d',
      T: '#c9936c',
      S: '#81999a',
    },
    raster: [
      'GGGG GgGG GGGg GGGG',
      'GgGG GGGG GGGG GGgG',
      'GGGG GGGG gGGG GGGG',
      'GGGG gGGG GGGG GGGG',
      'GGGG GGGG GGGG BBBB',
      'GGGG BBBB BBBB bBBB',
      'BBBB BBBB DDDD bBBB',
      'DDbD BBBB DDDD DDDD',
      'dDDD DDDD bDDD DDDD',
      'DDBD dDDD DDDD TDDD',
      'DDDD DDDD SDdd DDDD',
      'bDDD DDDD DDDD dDDD',
      'DDDD SDTD DDDD BBBB',
      'dDDD DDDD bDDD TDDD',
      'DDDD DDDD TDDD bDDD',
      'DDBD DDDD DDDD SDdD',
    ],
  },
};

function renderTexture({ palette, raster }, name) {
  const pixels = raster.map((row) => row.replaceAll(' ', ''));
  const invalidRow = pixels.findIndex((row) => row.length !== 16);
  if (pixels.length !== 16 || invalidRow !== -1) {
    throw new Error(`Das Raster "${name}" muss genau 16 mal 16 Pixel haben${invalidRow === -1 ? '' : `; Zeile ${invalidRow + 1} hat ${pixels[invalidRow].length} Pixel`}.`);
  }

  const rectangles = pixels.flatMap((row, y) =>
    [...row].flatMap((color, x) => {
      if (color === '0') return [];
      if (!palette[color]) throw new Error(`Unbekannte Farbe im Raster: ${color}`);
      return [`<rect x="${x}" y="${y}" width="1" height="1" fill="${palette[color]}"/>`];
    }),
  );

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges">',
    ...rectangles,
    '</svg>',
    '',
  ].join('\n');
}

mkdirSync(textureDirectory, { recursive: true });
for (const [name, texture] of Object.entries(textures)) {
  writeFileSync(`${textureDirectory}/${name}.svg`, renderTexture(texture, name), 'utf8');
}
