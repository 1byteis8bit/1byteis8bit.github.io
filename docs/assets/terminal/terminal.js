'use strict';

const form = document.querySelector('form');
const input = document.querySelector('#cmd');
const promptEntry = input.parentElement;
const log = document.querySelector('#log');
const ps1 = form.querySelector('.ps1');
const notes = new Map([...document.querySelector('#notes').content.children]
  .map(article => [article.dataset.file, article]));
const files = [...notes.keys(), 'portfolio.en'];
const commands = ['ls', 'cat', 'whoami', 'help', 'clear'];
const recall = [];
let cursor = 0;
let draft = '';

function el(tag, content, style) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (style) node.className = style;
  return node;
}

// Keep the last stray artwork visible when the next command asks for more detail.
let visibleArt;

function listing(args) {
  const flags = args.filter(arg => /^-[al]+$/.test(arg));
  const paths = args.filter(arg => !flags.includes(arg));
  if (paths.length > 1 || (paths.length && !['.', '*.ans'].includes(paths[0]))) {
    return error('usage: ls [-al] [.]');
  }
  const all = flags.some(flag => flag.includes('a'));
  const long = flags.some(flag => flag.includes('l'));
  const artOnly = paths[0] === '*.ans';
  const files = [];
  if (!artOnly) {
    if (all) {
      files.push(
        {name:'.', owner:'you', stamp:'Nov 14 02:17', links:2},
        {name:'..', owner:'root', stamp:'Oct 26 23:11', links:3}
      );
    }
    for (const [name, source] of notes) {
      files.push({name, date:source.dataset.date, title:source.querySelector('h2').textContent, text:source.textContent});
    }
    if (!flags.length) visibleArt = strayFile();
  }
  for (const [name, art] of artpack) {
    if (artOnly || name === visibleArt) {
      discovered.add(name);
      files.push({name, date:art.date, title:art.title, text:art.lines});
    }
  }
  if (long) return longListing(files, artOnly);
  if (!files.length) return null;

  const result = el('div');
  if (!artOnly && !notes.size) {
    for (const file of files) {
      if (result.childNodes.length) result.append('  ');
      result.append(el('span', file.name, file.links ? 'directory' : 'filename'));
    }
    result.className = 'names';
    return result;
  }
  if (artOnly) result.append(el('p', 'Textmode archive  /  ' + files.length + ' files', 'caption'));
  const list = el('ul', null, 'listing');
  for (const file of files) {
    const item = el('li');
    item.append(el('time', file.date), el('span', file.name, file.links ? 'directory' : 'filename'), el('span', file.title));
    list.append(item);
  }
  result.append(list);
  return result;
}

function longListing(files, artOnly) {
  const result = el('div', null, 'long-list');
  const encoder = new TextEncoder();
  let blocks = 0;
  for (const file of files) {
    const size = file.links ? 4096 : encoder.encode(file.text).length;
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
  if (!artOnly) result.prepend(el('div', 'total ' + blocks));
  return result;
}

// Adapt the shared Jekyll portfolio once, then clone it for each whoami.
const portfolio = document.querySelector('#portfolio').content;
const bio = portfolio.querySelector('.bio');
bio.querySelector('nav')?.remove();
portfolio.querySelector('header').append(...bio.querySelectorAll(':scope > :is(h1, p, a)'));
const awards = bio.querySelector('#awards');
if (awards) bio.prepend(awards);
for (const anchor of portfolio.querySelectorAll('a')) {
  const address = anchor.getAttribute('href').replace(/^mailto:/, '');
  anchor.replaceWith(el('span', address, anchor.className));
}
portfolio.querySelectorAll('[id], [aria-labelledby]').forEach(node => {
  node.removeAttribute('id');
  node.removeAttribute('aria-labelledby');
});

function read(file) {
  if (file === 'portfolio.en') {
    const article = el('article', null, 'profile');
    article.append(portfolio.cloneNode(true));
    return article;
  }
  if (artpack.has(file)) {
    discovered.add(file);
    return graffiti(file);
  }
  const source = notes.get(file);
  if (!source) return missing(file, true);
  postsRead.add(file);
  const article = source.cloneNode(true);
  // Repeated reads share the log. Keep heading ids and live links on the blog page only.
  article.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  article.querySelectorAll('a[href]').forEach(link => {
    link.replaceWith(link.textContent + ' (' + link.getAttribute('href') + ')');
  });
  article.prepend(el('p', source.dataset.date, 'caption'));
  return article;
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
function missing(word, file) {
  const lower = word.toLowerCase();
  const names = file ? [...files, ...discovered] : commands;
  const match = names.find(name => name === lower || (file && (name === lower + '.txt' || name === lower + '.md')))
    || names.find(name => nearby(lower, name));
  const label = file ? 'cat: ' + word + ': No such file or directory' : 'bash: ' + word + ': command not found';
  const node = error(label);
  if (match) {
    const suggestion = el('span', 'Did you mean ', 'aside');
    suggestion.append(el('span', (file ? 'cat ' : '') + match, 'correction'), '?');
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
  const response = specialReply(text, name);
  if (response) return response;
  if (!commands.includes(name)) return missing(name, false);
  if (name === 'ls') return listing(args);
  if (name === 'cat') {
    if (args.length !== 1) return error('usage: cat <filename>');
    return read(args[0].replace(/^\.\//, ''));
  }
  if (args.length) return error('usage: ' + name);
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
    const items = log.lastElementChild?.querySelectorAll('.filename, .correction');
    if (items?.length) {
      const base = items[0].classList.contains('filename') ? 'cat ' : '';
      return {source, base, items, index:-1};
    }
  }

  const file = source.match(/^\s*cat\s+(?:\.\/)?/);
  const base = file ? file[0] : source.match(/^\s*/)[0];
  const prefix = source.slice(base.length);
  const choices = file ? [...files, ...discovered] : commands;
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
  setInput(base + word + (word === 'cat' ? ' ' : ''));
  if (!matches.hidden) matches.scrollIntoView({block:'nearest'});
  if (items.length === 1 && word === 'cat') dismissMatches();
}

function appendOutput(line, output) {
  const entry = el('section');
  const echo = el('div', null, 'echo');
  echo.append(ps1.cloneNode(true), line ? ' ' + line : '');
  entry.append(echo);
  if (output) entry.append(output);
  log.append(entry);
  // Keep a short reply with its prompt and start long articles at the first line.
  const start = entry.getBoundingClientRect().top + scrollY - 32;
  const end = form.getBoundingClientRect().bottom + scrollY + 48;
  const height = window.visualViewport?.height || innerHeight;
  window.scrollTo(0, Math.min(start, Math.max(scrollY, end - height)));
}

function execute(raw) {
  const line = raw.trim();
  dismissMatches();
  if (line && recall.at(-1) !== line) recall.push(line);
  cursor = recall.length;
  draft = '';
  setInput('');
  if (matchMedia('(pointer:coarse)').matches) input.blur();
  if (line === 'clear') {
    log.replaceChildren();
    window.scrollTo(0, 0);
  } else {
    appendOutput(line, line ? run(line) : null);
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
  if (event.ctrlKey || event.metaKey || event.altKey) {
    if (event.altKey || event.metaKey || !event.ctrlKey || event.shiftKey) return;
    if (!inPrompt) return;
    if (key === 'c' && input.selectionStart === input.selectionEnd && !window.getSelection().toString()) {
      event.preventDefault();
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
window.addEventListener('pageshow', startTyping);
window.addEventListener('focus', startTyping);
startTyping();
