'use strict';

// The line breaks and spaces are part of the artwork. Keep the source printable.
const artpack = new Map([
  ['carrier.ans', {
    date: '1996-08-11', title: 'A / No Carrier', tag: 'dead air crew',
    lines: String.raw` ░▒▓█▀▀▀   M/J    ·    NO CARRIER    ·    9 6    ▀▀▀▀▀▀▀█▓▒░

      ▄▄  ▄▄   ▄▄▄▄  ▄▄▄▄▄  ▄▄▄▄▄  ▄▄  ▄▄   ▄▄▄▄  ▄▄▄▄  ▄▄  ▄▄ ▄▄▄▄▄▄
    ███▄███▀ ██▀▀██ ██▀▀██ ██▀▀██ ██  ██    ██  ██▀▀██ ██▄ ██ ██▀▀▀▀
   ██ ▀ ██  ██▄▄██ ██▄▄█▀ ██▄▄█▀ ▀█▄▄█▀    ██  ██▄▄██ ██████ ████▀
  ██   ██  ██▀▀██ ██▀██▄ ██▀██▄   ██   █▄ ██  ██▀▀██ ██ ▀██ ██▄▄▄▄
 ▀▀   ▀█▄ ▀▀  ▀█ ▀▀  ▀█ ▀▀  ▀█   ▀█   ▀███▀  ▀▀  ▀█ ▀▀  ▀█ ▀▀▀▀▀▀
  ▄   ▀▀▓▄▄                     ░      ▄▓▀                  ▄
  ▀▀▀▄▄▄▄ ▀▀▀▀▀▀▀▀▀ ▀  ·       ░▒░  ▀▀▀   [dead air crew] ▀▀▀`
  }],
  ['cutline.ans', {
    date: '1996-11-09', title: 'B / Cut the Line', tag: 'mj!',
    lines: String.raw`        .                                        /
     __/___   ___   ___  ___ __  __   _____   _ /______
    /  |/  / / _ | / _ \/ _ \\ \/ /  / / _ | / |/ / __/
   / /|_/ / / __ |/ , _/ , _/ \  /__/ / __ |/    / _/
  /_/  /_/ /_/ |_/_/|_/_/|_|  /_/____/_/ |_/_/|_/___/
  /                 /     /       /             /
 /____  _   .      /     /__  ___/  .   _  ____/___
                  /              /             /  mj!
          c u t   t h e   l i n e             .`
  }],
  ['side-b.ans', {
    date: '1997-02-22', title: 'C / Side B', tag: 'pirate pressing',
    lines: String.raw`       ▄                              ▄
    ▄█▀     S I D E  / /  B            ▀█▄
   ▐█                                    █▌
       ▄▄  ▄▄   ▄▄▄▄  ▄▄▄▄▄  ▄▄▄▄▄  ▄▄  ▄▄
     ███▄███▀ ██▀▀██ ██▀▀██ ██▀▀██ ██  ██
    ██ ▀ ██  ██▄▄██ ██▄▄█▀ ██▄▄█▀ ▀█▄▄█▀
   ██   ██  ██▀▀██ ██▀██▄ ██▀██▄   ██
  ▀▀   ▀█▄ ▀▀  ▀█ ▀▀  ▀█ ▀▀  ▀█   ▀█
          ▄▄▄▄  ▄▄▄▄  ▄▄  ▄▄ ▄▄▄▄▄▄
           ██  ██▀▀██ ██▄ ██ ██▀▀▀▀
          ██  ██▄▄██ ██████ ████▀
      █▄ ██  ██▀▀██ ██ ▀██ ██▄▄▄▄
      ▀███▀  ▀▀  ▀█ ▀▀  ▀█ ▀▀▀▀▀▀
  ▐█      ▀▀▄▄▄                       █▌
   ▀█▄      [ pirate pressing ]     ▄█▀
      ▀                            ▀`
  }],
  ['overprint.ans', {
    date: '1996-12-31', title: 'D / Overprint', tag: 'd/a',
    lines: String.raw`       ▄                  ▄█▀                     ▄
  ▄  ▄██▌     ▄█▄     ▄▄██▓▌    ▄▒           ▄ ▄▄██▌       ▄█▀
 ▐████▓██▄ ▄███▓█▌ ▄█▀▀ ▐██▄▄▄████▀▀██▄▄▄████▀▀▓██▄▄    ▄█▓▌  ▄
  ▀▓█▌ ▀████▀ ▐███▐██▌ ▄██▓▀ ▐██▓▌ ▄██▓▀ ██▓▌ ▄██▓▌▀██▄ ▐██▌▐█▀
   ▐██  ▐█▀  ▄██▓▀ ▀▄▄██▀██  ██▄▄█▀▀▀    █▓▄▄█▀▀▀    ▀██▄██▓▀
   █▓▌   ▀  ▐██▀ ▄██▓▀  ▐██▐██▓▄██▄   ▄███▀██▄        ▐██▀
  ▐██ ▄▀  ▄███▌ ▐█▓▀   ▄██▀▀█▓▌  ▀▓██▄ ▀█▌  ▀██▓▄▄  ▄██▀ ▄▄█▀
 ▄█▀   ▄██▀ ▀██▄▀▌ ▄▄██▀    ▀ ▄█▄   ▀▀██▄▄ ▄    ▀▀███▓▀▀▀
▀  ▄▄█▓▀   ▄  ▀█▀▀▀▀  ▄▄▄▄███▀▀▀██▌   ▀ ▀█▀▐██▄  ▄▓█▌  ▀▀▄▄▄
  ▐█▀  ▄▄███████▓▀  ▄██▀▀  ▐▓█▄  ▀█   ▄█▄   ▀▓█▐███▀   ▄█▀▀▀███▄
  ▀  ▄██▀▀    ██▌ ▐██▓▌   ▄███▌ ▄██▄  ▐▓██▄  ▐██▓▀  ▄███▌ ▄██▀▀
         ▄   ▐▓█   ▀▀ ▄▄██▀▐▓█ ▐██▀█▓▄██▀ ▀█▄██▌ ▄▄▓██▀▀▀▀ ▄
     ▄▄███   ███  ▄▄██▓▀   ▄██ ██▌  ▀████  ▐██▓▌  ▐█▓▌  ▄▄██▀
  ▄█▀ ▐█▓▌ ▄██▀  ▐██▀  ▄▄██▀  ▀█▌     ▀█▌  ▀█▓▄▄ ▀████▀▀▀
 ▐▀    ▀███▓▀ ▄▄  ▀▀▀▀▀▀     ▄ ▀       ▀    ▐█ ▀▀▀ ▄▄▄▄██▓▀▀ ▀
 ▀ ▄▄█▀▀▀▀  ▄▓▀▀▀▀████▄▄▄██▀▀                 ▀ ▄█▀▀   ▀█▌
  ▀▀           d/a  ▀▀▀▀  9 6      ·            ▀       ▀`
  }],
  ['deadhand.ans', {
    date: '1997-11-14', title: 'F / Dead Hand', tag: 'dead air',
    lines: String.raw`     ▄          ╓            ▄▄            ╖        ▄
  ░ ▄█▀   ▄  ╓─╜     ▄▄█▓▄ ██▀  ▄    ▄     ╙─╖    ▀█▄ ░
   ▐▓▌ ▄█▀██▄    ▄█▀█▓█▀▀ ▐▓▌ ▄█▀█▄ ▐█▓▄  ▄█▀█▄    ▐▓▌
  ▀▄██▓▀  ▐▓██▄▄██▌ ▐█▌ ▄▀▐█▄█▀ ▄▓▌ ▐█▀███▀  ▐█▌ ▄▓██▄▀
 ▄██▀▓▄   ▐█▌▀█▀██▌ ██▄▀  ███▄██▀▀ ▄▓█  ▀    █▓██▀ ▄▓▀
▐▓▌  ▐▓█  █▓▌ ▐ ▐▓█▐█▀  ▄▓██▀▄ ▀█▄ ██▌  ▄▀ ▄██▀   ▐▓▌
 ▀▀▄  ██ ▐█▀  ▀ ▀█▓▀ ▄▄██▀▐█ ▐█▄ ▀██▀ ▄▀  ▐▓▌  ▄ ▄██▀
    ▀▄█▓▄▀  ▄█▓▄ ▀ ▄█▀ ██  ▀▄ ▀▓█ ▐▌ █▓▄   ▀█▄ ▐██▓▄
   ▄█▀ ▀█▄█▀ ▐██▄█▀  ▄██▀ ▀▄ ▀ ▐█▌ ▀▄▐███▄ ▄██▀ ▀  ▀█▄
  ▐▓▌  ▄██  ▄█▓▀ ▄▄██▓▀ ▄▄▄▄▀▄ ▀█▓▄▄ ▀█▀▀███▌      ▐▓▌
   ▀█▄  ▀▓███▀ ▄█▀▀ ▐█▄█▀  ▐▓██▄ ▀▀▀█▄▐▓▌  ▀   ▄▄▄▄█▀
     ▀▀█▄ ▀▀ ▄█▓▌  ▄██▀  ▀▄██▀ ▀██▄  ▐███▄▄▄█▓▀▀  ▀
      ░ ▐▓▌  ▀▀██▄█▀ ▀█▄▄█▀▀  ░   ▀▀█▄█▓▀ ▀██▌  ░
     ▀▄▄█▀    ░ ▀▀      ▀   ╨        ▀▀    ▀█▄▄▀
           ───╫──  m j  /  dead air  ──╫───`
  }]
]);

// Every block occupies exactly one 8 x 14 cell, even on devices without DOS glyphs.
function graffiti(file) {
  const {title, tag, lines} = artpack.get(file);
  const rows = lines.split('\n');
  const width = Math.max(...rows.map(row => row.length)) * 8;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `-2 -2 ${width + 4} ${rows.length * 14 + 4}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', title + ' — marryjane textmode art');
  svg.style.maxWidth = width * 1.45 + 'px';
  const block = {
    '█': 'h8v14h-8z', '▄': 'm0 7h8v7h-8z', '▀': 'h8v7h-8z',
    '▌': 'h4v14h-4z', '▐': 'm4 0h4v14h-4z'
  };
  const slash = {'/':'m0 14l8 -14', '\\':'l8 14', '_':'m0 14h8', '|':'m4 0v14'};
  let ink = '', cuts = '';
  rows.forEach((row, y) => {
    const sign = row.indexOf(tag);
    [...row].forEach((ch, x) => {
      if (ch === ' ') return;
      const at = 'M' + x*8 + ' ' + y*14;
      if (block[ch]) {
        ink += at + block[ch];
      } else if ('░▒▓'.includes(ch)) {
        const density = '░▒▓'.indexOf(ch) + 1;
        for (let v = 0; v < 14; v += 2) {
          for (let u = 0; u < 8; u += 2) {
            if ((u/2 + (v%4 ? 2 : 0))%4 < density) ink += at + `m${u} ${v}h2v2h-2z`;
          }
        }
      } else if (slash[ch] && y !== rows.length - 1) {
        cuts += at + slash[ch];
      } else {
        const glyph = document.createElementNS(svg.namespaceURI, 'text');
        glyph.setAttribute('x', x*8);
        glyph.setAttribute('y', y*14 + 12);
        glyph.textContent = ch;
        if (sign >= 0 && x >= sign && x < sign + tag.length) glyph.setAttribute('fill', 'red');
        svg.append(glyph);
      }
    });
  });
  for (const [path, style] of [[ink, 'blocks'], [cuts, 'cuts']]) {
    if (!path) continue;
    const strokes = document.createElementNS(svg.namespaceURI, 'path');
    strokes.setAttribute('d', path);
    strokes.setAttribute('class', style);
    svg.append(strokes);
  }
  const figure = el('figure', null, 'graffiti');
  figure.append(svg);
  return figure;
}

// A visitor sees a stray file every few listings. Discovered files remain completable.
let listingsUntilArt = 1 + Math.floor(Math.random() * 3);
const discovered = new Set();
function strayFile() {
  if (--listingsUntilArt > 0) return;
  listingsUntilArt = 2 + Math.floor(Math.random() * 3);
  const pool = ['overprint', 'overprint', 'overprint', 'overprint', 'overprint',
    'carrier', 'carrier', 'cutline', 'cutline', 'side-b', 'side-b', 'deadhand'];
  const name = pool[Math.floor(Math.random() * pool.length)] + '.ans';
  discovered.add(name);
  return name;
}
