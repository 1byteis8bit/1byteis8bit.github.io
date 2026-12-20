'use strict';

// A fictional typescript. Its times and identities never come from the visitor.
function sessions() {
  const output = el('div', null, 'sessions');
  output.append(el('p', '02:17:44 up 19 days, 3:06, 18 users'));
  const rows = [
    ['USER', 'TTY', 'LOGIN@', 'IDLE', 'WHAT'],
    ['you', 'tty0', '02:17', '0.00s', 'being fucking nosy'],
    ['operator', 'tty1', '01:48', '3:11', 'vi motd'],
    ['radio', 'pts/0', '00:32', '11:08', 'monitor'],
    ['spool', 'pts/1', '23:08', '1:22', 'lpq'],
    ['guest', 'pts/2', 'Mon21', '2days', '-sh'],
    ['repeater', 'ttyS0', 'Mon19', '1day', 'relay'],
    ['night', 'pts/3', 'Sun03', '12:41', 'less calls.log'],
    ['tape', 'pts/4', 'Sat14', '4days', 'rewind'],
    ['operator', 'tty1', 'Fri08', '6days', 'vi motd'],
    ['guest', 'pts/6', '31Feb', '0.00s', '-sh'],
    ['nobody', 'pts/7', '03:71', '0.00s', 'mail'],
    ['you', 'pts/8', '14Nov97', '28years', 'write tty0'],
    ['you', 'pts/9', '14Nov97', '28years', 'write tty0'],
    ['you', 'pts/10', '14Nov97', '28years', 'write tty0'],
    ['', 'ttyS1', '00:00', '-', 'listening'],
    ['operator', 'tty1', '02:18', '-1:00', 'vi motd'],
    ['you', 'tty0', '02:19', '-2:00', 'w'],
    ['you', 'tty0', '02:20', '-3:00', 'exit']
  ];
  const table = el('table');
  for (const [i, cells] of rows.entries()) {
    const row = el('tr');
    for (const cell of cells) row.append(el(i ? 'td' : 'th', cell));
    table.append(row);
  }
  output.append(table);
  return output;
}

const postsRead = new Set();
let requests = 0;
const lines = {
  private: [
    'the fuck are you doing in there?',
    () => 'posts read .............. ' + postsRead.size + '\nsystem files requested .. ' + requests,
    "go on. try it again. i'll turn around.",
    "there's a whole blog out front.",
    'you went straight for the underwear drawer.',
    'the last person who asked is still logged in.',
    'i changed it after the divorce.',
    "we took your name off it."
  ],
  privilege: [
    "i don't even trust you with a comment box.",
    'request forwarded to /dev/null',
    'you used to have a key.',
    'your application has been shredded in the order it was received.',
    'even the guy who owns this place has to knock.',
    'nice of you to promote yourself.'
  ],
  connection: [
    'who the fuck are you calling?',
    'outgoing calls are disabled after visiting hours.',
    "don't pick up. i'm already here.",
    'the line is dead. something is breathing on it.',
    'put the phone down. mum needs the internet.',
    'the other end hung up in 1997.'
  ],
  repeat: [
    "it's still not there, dickhead.",
    'file missing since 1997. last checked: just now.',
    'we took your name off it.',
    'the original is gone. all 30,000 screenshots survived.',
    'you can stop digging. that was the bottom.'
  ],
  erase: [
    'the last backup is a printout.',
    'i just got this shit working.',
    "you already did that. this is the photocopy.",
    'deletion requires written consent from the deceased.'
  ],
  snoop: [
    'do you go through medicine cabinets at parties?',
    'observation booth occupied.',
    'the guy in the next booth just asked about you.',
    'you get one peephole and you make it weird.',
    'there used to be a mirror here.'
  ],
  leave: [
    'you signed out at 02:20. check again.',
    'the other you is still typing.',
    'nobody has the keys to the front door.',
    'the exit is on the other side of the glass.'
  ]
};

// Draw without replacement, with ordinary Unix replies between interruptions.
const bags = new Map();
function interruption(kind) {
  if (!bags.has(kind)) bags.set(kind, {left: [], skip: Math.floor(Math.random()*2)});
  const bag = bags.get(kind);
  if (bag.skip-- > 0) return '';
  bag.skip = 1 + Math.floor(Math.random()*3);
  if (!bag.left.length) bag.left = [...lines[kind]];
  const options = bag.left.filter(line => line !== bag.previous);
  const pick = options[Math.floor(Math.random()*options.length)];
  bag.left.splice(bag.left.indexOf(pick), 1);
  bag.previous = pick;
  return typeof pick === 'function' ? pick() : pick;
}

// Only select canned copy. No input is passed to a shell or sent anywhere.
function specialReply(text, name) {
  if (name === 'w' || name === 'who') return sessions();
  if (name === 'uptime') return el('p', '02:17:44 up 19 days, 3:06, 18 users');
  if (name === 'pwd') return el('p', '/home/you');
  if (name === 'date') return el('p', 'Fri Nov 14 02:17:44 UTC 1997');
  const protectedFile = text.match(/\/etc\/(?:passwd|shadow)\b/i);
  if (protectedFile) {
    requests++;
    return error(name + ': ' + protectedFile[0] + ': Permission denied', interruption('private'));
  }
  if (['sudo','su','doas'].includes(name)) return error(name + ': Permission denied', interruption('privilege'));
  if (['exit','logout'].includes(name)) return error(name + ': not a login shell', interruption('leave'));
  if (['rm','mv','chmod','touch','shutdown','reboot'].includes(name)) {
    return error(name + ': Read-only file system', interruption('erase'));
  }
  if (['ssh','telnet','nc','ncat','netcat','curl','wget','socat','ping','ftp'].includes(name)
      || /reverse[ _-]?shell|socket|connect\b|\/dev\/(tcp|udp)\b/i.test(text)) {
    return error('connect: Network is unreachable', interruption('connection'));
  }
  if (['id','last','ps','env','printenv','finger','users','history'].includes(name)
      || /\/(root|proc|etc)(\/|$)/.test(text)) {
    return error(name + ': Permission denied', interruption('snoop'));
  }
  if (['sh','bash','zsh','dash','python','python3','perl'].includes(name)) {
    return error(name + ': cannot execute', interruption('connection'));
  }
  if (name === 'cd' && text !== 'cd') return error('cd: no such directory');
}
