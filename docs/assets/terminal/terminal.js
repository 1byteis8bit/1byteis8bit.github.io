'use strict';

const form = document.querySelector('form');
const input = document.querySelector('#cmd');
const promptEntry = input.parentElement;
const log = document.querySelector('#log');
const ps1 = form.querySelector('.ps1');
const main = document.querySelector('main');
const intro = main.querySelector(':scope > header');
const routes = main.dataset;
const canonical = document.querySelector('link[rel="canonical"]');
const notes = new Map();
const index = document.querySelector('#notes')?.content || log;
for (const row of index.querySelectorAll('.listing li')) {
  const link = row.querySelector('a');
  notes.set(row.querySelector('.filename').textContent, {
    url: link.getAttribute('href'), title: link.textContent,
    date: row.querySelector('time').textContent, size: Number(row.dataset.size)
  });
  link.replaceWith(el('span', link.textContent));
}
const commands = ['ls', 'cd', 'pwd', 'cat', 'whoami', 'share', 'help', 'clear'];
const home = '/home/you';
const blog = home + '/blog';
const promptPath = ps1.querySelector('.path');
let cwd = promptPath.textContent === '~/blog' ? blog : home;
const recall = [];
let cursor = 0;
let draft = '';

function el(tag, content, style) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (style) node.className = style;
  return node;
}

function setDirectory(dir) {
  cwd = dir;
  promptPath.textContent = dir === blog ? '~/blog' : '~';
}

// Resolve paths inside the two virtual directories, never against a network URL.
function resolvePath(path) {
  const absolute = path.replace(/^~(?=\/|$)/, home);
  const parts = absolute.startsWith('/') ? [] : cwd.slice(1).split('/');
  for (const part of absolute.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return '/' + parts.join('/');
}

function fileName(path) {
  const full = resolvePath(path);
  const split = full.lastIndexOf('/');
  const dir = full.slice(0, split);
  const name = full.slice(split + 1);
  if (path.endsWith('/')) return;
  if (dir === home && (name === 'specialthx.txt' || name === 'portfolio.en' || artpack.has(name))) return name;
  // Preserve the original short commands for previously published posts.
  if (notes.has(name) && (dir === blog || path === name || path === './' + name)) return name;
}

function pathOptions(prefix, command) {
  const base = prefix.slice(0, prefix.lastIndexOf('/') + 1);
  const dir = resolvePath(base);
  const dirsOnly = command === 'cd';
  let names = [];
  if (dir === home) {
    names.push('blog/');
    if (!dirsOnly) {
      names.push('specialthx.txt', 'portfolio.en', ...discovered);
      if ((!base && prefix) || base === './') names.push(...notes.keys());
    }
  } else if (dir === blog) {
    names = dirsOnly ? ['../'] : [...notes.keys()];
  }
  return names.map(name => base + name);
}

function changeDirectory(path = '~') {
  const dir = resolvePath(path);
  if (dir !== home && dir !== blog) {
    return error('bash: cd: ' + path + (fileName(path) ? ': Not a directory' : ': No such file or directory'));
  }
  if (dir === blog) navigate(routes.blog, 'Posts · marryjane');
  else navigate(routes.home, 'marryjane');
  setDirectory(dir);
}

// Keep the last stray artwork visible when the next command asks for more detail.
let visibleArt;

function listing(args) {
  const flags = args.filter(arg => /^-[al]+$/.test(arg));
  const paths = args.filter(arg => !flags.includes(arg));
  if (paths.length > 1 || paths[0]?.startsWith('-')) return error('usage: ls [-al] [dir]');
  const all = flags.some(flag => flag.includes('a'));
  const long = flags.some(flag => flag.includes('l'));
  const path = paths[0] || '.';
  const artOnly = path === '*.ans' || path.endsWith('/*.ans');
  const single = fileName(path);
  const dir = single ? (notes.has(single) ? blog : home) : resolvePath(artOnly ? path.slice(0, -5) : path);
  if ((dir !== home && dir !== blog) || (artOnly && dir !== home)) {
    return error('ls: cannot access ' + path + ': No such file or directory');
  }
  const files = [];
  if (!artOnly) {
    if (all && !single) {
      files.push(
        {name:'.', owner:'you', stamp:'Nov 14 02:17', links:dir === home ? 3 : 2},
        {name:'..', owner:dir === home ? 'root' : 'you', stamp:'Oct 26 23:11', links:3}
      );
    }
    if (dir === home) {
      files.push({name:'blog', stamp:'Nov 14 02:17', links:2},
        {name:'specialthx.txt', stamp:'Nov 14 02:17', size:Number(routes.thanksSize)});
      if (!single && !flags.length) visibleArt = strayFile();
    } else {
      for (const [name, note] of notes) files.push({name, ...note});
    }
  }
  for (const [name, art] of artpack) {
    if (dir === home && (artOnly || name === visibleArt || name === single)) {
      discovered.add(name);
      files.push({name, date:art.date, title:art.title, text:art.lines});
    }
  }
  if (!files.length) return null;

  const entries = single ? files.filter(file => file.name === single) : files;
  const result = long ? longListing(entries, artOnly || single) : el('div');
  result.dataset.prefix = dir === cwd ? '' : dir === home ? '../' : 'blog/';
  if (long) return result;
  if (!artOnly && dir === home) {
    for (const file of entries) {
      if (result.childNodes.length) result.append('  ');
      result.append(el('span', file.name === 'blog' ? 'blog/' : file.name, file.links ? 'directory' : 'filename'));
    }
    result.className = 'names';
    return result;
  }
  if (artOnly) result.append(el('p', 'Textmode archive  /  ' + files.length + ' files', 'caption'));
  const list = el('ul', null, 'listing');
  for (const file of entries) {
    const item = el('li');
    item.append(el('time', file.date), el('span', file.name, file.links ? 'directory' : 'filename'), el('span', file.title));
    list.append(item);
  }
  result.append(list);
  return result;
}

function longListing(files, omitTotal) {
  const result = el('div', null, 'long-list');
  const encoder = new TextEncoder();
  let blocks = 0;
  for (const file of files) {
    const size = file.links ? 4096 : file.size ?? encoder.encode(file.text).length;
    blocks += Math.ceil(size / 4096) * 4;
    const user = (file.owner || 'you').padEnd(4);
    const mode = file.links ? 'drwxr-xr-x' : '-rw-r--r--';
    const date = file.stamp || new Date(file.date).toLocaleDateString('en-US', {
      timeZone:'UTC', month:'short', day:'2-digit', year:'numeric'
    }).replace(', ', '  ');
    const row = el('div');
    row.append(el('span', mode + ' ' + (file.links || 1) + ' ' + user + ' ' + user + ' '),
      el('span', String(size).padStart(4) + ' ' + date + ' '),
      el('span', file.name, file.links ? 'directory' : 'filename'));
    result.append(row);
  }
  if (!omitTotal) result.prepend(el('div', 'total ' + blocks));
  return result;
}

// Only published paths and known artwork names can be opened or shared.
function filePath(file) {
  if (file === 'specialthx.txt') return routes.thanks;
  if (file === 'portfolio.en') return routes.portfolio;
  if (artpack.has(file)) return routes.home + '?art=' + encodeURIComponent(file);
  return notes.get(file)?.url;
}

// Only public paths go in the address bar. Scrollback stays in this tab.
const screens = [];
let position = 0;
let pending;
let currentPath = new URL(canonical.href).pathname;
history.replaceState({position}, '');

function rememberScreen() {
  screens[position] = {path: currentPath, cwd, title: document.title, intro: !intro.hidden, lines: [...log.children]};
}

function setPage(path, title) {
  currentPath = path;
  document.title = title;
  canonical.href = new URL(path, canonical.href).href;
  document.querySelector('meta[property="og:url"]').content = canonical.href;
}

function navigate(path, title) {
  if (currentPath === path) return;
  rememberScreen();
  position++;
  screens.length = position;
  history.pushState({position}, '', path);
  setPage(path, title);
}

window.addEventListener('popstate', event => {
  const next = event.state?.position;
  const screen = screens[next];
  if (!screen) return location.reload();
  pending?.abort();
  rememberScreen();
  position = next;
  intro.hidden = !screen.intro;
  setDirectory(screen.cwd);
  setPage(screen.path, screen.title);
  dismissMatches();
  setInput('');
  log.replaceChildren(...screen.lines);
});

// Keep credit links interactive. Other links remain selectable terminal text.
const articles = new Map();
function cacheArticle(path, page) {
  const article = page.querySelector('#log > section > article');
  if (!article) throw new Error('Missing document');
  for (const link of article.querySelectorAll('a[href]:not(.credit)')) {
    const href = link.getAttribute('href').replace(/^mailto:/, '');
    link.replaceWith(link.closest('.profile') ? href : link.textContent + ' (' + href + ')');
  }
  articles.set(path, {article, title:page.title});
}

const initial = log.querySelector('article');
if (initial) {
  cacheArticle(currentPath, document);
  if (notes.has(initial.dataset.file)) postsRead.add(initial.dataset.file);
}

async function read(file) {
  const path = filePath(file);
  if (artpack.has(file)) {
    discovered.add(file);
    navigate(path, artpack.get(file).title + ' · marryjane');
    return graffiti(file);
  }

  if (!articles.has(path)) {
    pending = new AbortController();
    form.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(path, {signal:pending.signal});
      if (!response.ok) throw new Error('Unavailable');
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      cacheArticle(path, page);
    } catch (err) {
      if (err.name === 'AbortError') return false;
      return error('Could not load ' + file, new URL(path, location.origin).href);
    } finally {
      pending = null;
      form.removeAttribute('aria-busy');
    }
  }
  const source = articles.get(path);
  navigate(path, source.title);
  if (notes.has(file)) postsRead.add(file);
  const article = source.article.cloneNode(true);
  for (const node of article.querySelectorAll('[id], [aria-labelledby]')) {
    node.removeAttribute('id');
    node.removeAttribute('aria-labelledby');
  }
  return article;
}

function share(file) {
  let path = currentPath;
  if (file) {
    const dir = resolvePath(file);
    if (dir === home) path = routes.home;
    else if (dir === blog) path = routes.blog;
    else path = filePath(fileName(file));
  }
  if (!path) return missing(file, true, 'share');
  return el('div', new URL(path, location.origin).href, 'share-url');
}

function error(message, aside) {
  const node = el('p', message, 'error');
  if (aside) node.append(el('span', aside, 'aside'));
  return node;
}

// One insertion, deletion, substitution or swap of neighboring keys.
function nearby(a, b) {
  if (a.length < 2 || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) [a,b] = [b,a];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i+1);
  return a.slice(i+1) === b.slice(i+1) ||
    (a[i] === b[i+1] && a[i+1] === b[i] && a.slice(i+2) === b.slice(i+2));
}

let lastMissing;
function missing(word, file, command = 'cat') {
  const lower = word.toLowerCase();
  const names = file ? pathOptions(lower, command) : commands;
  const match = names.find(name => name === lower || (file && (name === lower + '.txt' || name === lower + '.md')))
    || names.find(name => nearby(lower, name));
  const label = file ? command + ': ' + word + ': No such file or directory' : 'bash: ' + word + ': command not found';
  const node = error(label);
  if (match) {
    const suggestion = el('span', 'Did you mean ', 'aside');
    suggestion.append(el('span', (file ? command + ' ' : '') + match, 'correction'), '?');
    node.append(suggestion);
  } else if (file) {
    if (lastMissing === word) return error(label, interruption('repeat'));
    lastMissing = word;
  }
  return node;
}

function run(text) {
  const [name, ...args] = text.split(/\s+/);
  if (name === 'll') return el('div', 'this is not ubuntu...');
  const path = args[0];
  if (name === 'share') return args.length > 1 ? error('usage: share [file]') : share(path);
  if (name === 'cat' && args.length === 1) {
    const file = fileName(path);
    if (file) return read(file);
    if ([home, blog].includes(resolvePath(path))) return error('cat: ' + path + ': Is a directory');
  }
  const response = specialReply(text, name);
  if (response) return response;
  if (!commands.includes(name)) return missing(name, false);
  if (name === 'ls') return listing(args);
  if (name === 'cd') return args.length > 1 ? error('bash: cd: too many arguments') : changeDirectory(path);
  if (name === 'cat') {
    if (args.length !== 1) return error('usage: cat <filename>');
    return missing(path, true);
  }
  if (args.length) return error('usage: ' + name);
  if (name === 'pwd') return el('p', cwd);
  if (name === 'whoami') return read('portfolio.en');
  if (name === 'help') return document.querySelector('#help').content.cloneNode(true);
}

const matches = document.querySelector('#matches');
let completion = null;
let browsing = false;

// Use the browser caret for selection, horizontal scrolling and variable-width text.
function updateCaret() {
  const column = input.selectionStart;
  const block = column === input.selectionEnd && /^[ -~]+$/.test(input.value)
    && matchMedia('(pointer:fine)').matches && input.scrollWidth <= input.clientWidth;
  promptEntry.classList.toggle('block', block);
  if (block) promptEntry.style.setProperty('--column', column);
}

function sizePrompt() {
  form.style.setProperty('--chars', input.value.length);
  updateCaret();
}

function setInput(text, start = text.length) {
  input.value = text;
  input.setSelectionRange(start, start);
  sizePrompt();
}

function focusPrompt(reveal = false) {
  browsing = false;
  input.focus({preventScroll:true});
  if (reveal) form.scrollIntoView({block:'nearest'});
}

function dismissMatches() {
  completion?.items[completion.index]?.classList.remove('current');
  completion = null;
  matches.hidden = true;
  matches.replaceChildren();
}

// An empty line can act directly on the last listing or typo suggestion.
// Reuse the printed filenames so cycling never repeats the list below the prompt.
function beginCompletion() {
  const source = input.value;
  if (!source.trim()) {
    const items = log.lastElementChild?.querySelectorAll('.filename, .directory, .correction');
    if (items?.length) {
      const choices = [...items].filter(item => !['.', '..'].includes(item.textContent));
      if (choices.length) return {source, items:choices, index:-1, listing:true};
    }
  }

  const file = source.match(/^\s*(cat|share|cd|ls)\s+(?:-[al]+\s+)*/);
  const base = file ? file[0] : source.match(/^\s*/)[0];
  const prefix = source.slice(base.length);
  const choices = file ? pathOptions(prefix, file[1]) : commands;
  const options = choices.filter(word => word.startsWith(prefix));
  if (!options.length) return null;
  for (const word of options) matches.append(el('span', word));
  matches.hidden = options.length === 1;
  return {source, base, items:matches.children, index:-1};
}

function complete(reverse) {
  if (!completion) {
    completion = beginCompletion();
    if (!completion) return;
    if (!matches.hidden && !reverse) {
      matches.scrollIntoView({block:'nearest'});
      return;
    }
  }
  const {base, items, index} = completion;
  items[index]?.classList.remove('current');
  const start = index === -1 && reverse ? 0 : index;
  const next = (start + (reverse ? -1 : 1) + items.length) % items.length;
  completion.index = next;
  const selected = items[next];
  selected.classList.add('current');
  const word = selected.textContent;
  if (completion.listing) {
    const prefix = selected.closest('[data-prefix]')?.dataset.prefix || '';
    if (selected.classList.contains('directory')) setInput('cd ' + prefix + word);
    else if (selected.classList.contains('filename')) setInput('cat ' + prefix + word);
    else setInput(word);
  } else {
    setInput(base + word + (word === 'cat' ? ' ' : ''));
  }
  if (!matches.hidden) matches.scrollIntoView({block:'nearest'});
  if (items.length === 1 && (word === 'cat' || (!completion.listing && word.endsWith('/')))) dismissMatches();
}

function appendOutput(line, output, prompt = ps1.cloneNode(true)) {
  const entry = el('section');
  const echo = el('div', null, 'echo');
  echo.append(prompt, line ? ' ' + line : '');
  entry.append(echo);
  if (output) entry.append(output);
  log.append(entry);
  // Keep a short reply with its prompt and start long articles at the first line.
  const start = entry.getBoundingClientRect().top + scrollY - 32;
  const end = form.getBoundingClientRect().bottom + scrollY + 48;
  const height = window.visualViewport?.height || innerHeight;
  window.scrollTo(0, Math.min(start, Math.max(scrollY, end - height)));
}

async function execute(raw) {
  if (pending) return;
  const line = raw.trim();
  dismissMatches();
  if (line && recall.at(-1) !== line) recall.push(line);
  cursor = recall.length;
  draft = '';
  setInput('');
  if (matchMedia('(pointer:coarse)').matches) input.blur();
  if (line === 'clear') {
    changeDirectory(cwd);
    intro.hidden = false;
    log.replaceChildren();
    window.scrollTo(0, 0);
  } else {
    const prompt = ps1.cloneNode(true);
    const output = line ? await run(line) : null;
    if (output === false) return;
    appendOutput(line, output, prompt);
  }
  if (!matchMedia('(pointer:coarse)').matches) focusPrompt();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  execute(input.value);
});

input.addEventListener('focus', () => { browsing = false; });
input.addEventListener('selectionchange', updateCaret);
window.addEventListener('resize', updateCaret);
input.addEventListener('input', () => {
  dismissMatches();
  sizePrompt();
  form.scrollIntoView({block:'nearest'});
});

document.addEventListener('keydown', event => {
  if (event.isComposing || event.keyCode === 229 || event.key === 'Shift') return;
  const key = event.key;
  const inPrompt = event.target === input;
  if (event.target.closest('a.credit') && (key === 'Enter' || key === 'Tab')) return;
  if (event.ctrlKey || event.metaKey || event.altKey) {
    if (event.altKey || event.metaKey || !event.ctrlKey || event.shiftKey) return;
    if (!inPrompt) return;
    if (key === 'c' && input.selectionStart === input.selectionEnd && !window.getSelection().toString()) {
      event.preventDefault();
      pending?.abort();
      dismissMatches();
      appendOutput(input.value + '^C');
      cursor = recall.length;
      draft = '';
      setInput('');
    } else if (key === 'u') {
      event.preventDefault();
      dismissMatches();
      setInput(input.value.slice(input.selectionEnd), 0);
    }
    return;
  }
  if (key === 'Escape') {
    if (completion) {
      setInput(completion.source);
      dismissMatches();
    } else if (inPrompt) {
      browsing = true;
      input.blur();
    } else {
      focusPrompt(true);
    }
    return;
  }
  if (!inPrompt) {
    if (event.target.matches('textarea, input, [contenteditable]')) return;
    if (browsing && (key.length !== 1 || event.target !== document.body)) return;
    if (key === ' ') return;
    if (key.length !== 1 && !['Backspace','Enter','ArrowUp','ArrowDown','Tab'].includes(key)) return;
    focusPrompt(true);
  }
  if (key === 'Tab') {
    event.preventDefault();
    form.scrollIntoView({block:'nearest'});
    complete(event.shiftKey);
    return;
  }
  dismissMatches();
  if (key === 'ArrowUp' || key === 'ArrowDown') {
    event.preventDefault();
    if (cursor === recall.length) draft = input.value;
    cursor = Math.max(0, Math.min(recall.length, cursor + (key === 'ArrowUp' ? -1 : 1)));
    setInput(recall[cursor] ?? draft);
    form.scrollIntoView({block:'nearest'});
  }
});

function startTyping() {
  if (!browsing && document.activeElement === document.body) focusPrompt();
}
const artwork = new URLSearchParams(location.search).get('art');
if (currentPath === routes.home && artpack.has(artwork)) {
  intro.hidden = true;
  setPage(filePath(artwork), artpack.get(artwork).title + ' · marryjane');
  execute('cat ' + artwork);
}
window.addEventListener('pageshow', startTyping);
window.addEventListener('focus', startTyping);
startTyping();
