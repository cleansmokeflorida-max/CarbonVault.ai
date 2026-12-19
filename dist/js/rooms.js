// Vault Sesh rooms, Vault Levels, and the tall "scroll recording" page drawn for each room.

export const LEVELS = ['Carbon', 'Coal', 'Black Diamond', 'Baguette', 'Clarity', 'VVS', 'Iced Out', 'Flawless', 'Impenetrable', 'AFTERLIFE Vault'];

export const ROOMS = [
  { name: 'Vault Sesh Lobby', tag: 'vaultsesh.com/', imgs: ['hub','prized', 'strand'],
    line: 'The main lobby. A DNA strand at the center holds 3D versions of your physical cards.',
    feats: ['One prized card, framed before the vault', 'Statues and collectibles along the hall', 'A wall of live-feed screens'],
    quote: 'Your collection. Your world.' },
  { name: 'Smoke Sesh', tag: 'smokesesh.ai', imgs: ['smokesesh', 'portals'],
    line: 'The lounge connects to the sports, motor, museum and terrace rooms.',
    feats: ['Friends and their posts', 'Chat rooms and streams', 'Red and blue portals back to the games'],
    quote: 'Pull up a chair.' },
  { name: 'SMOKED\u2122 7v7', tag: 'smokedstreetz.ai', imgs: ['stadium'],
    line: 'The video game. Follow the field boundary into the indoor 7v7 stadium.',
    feats: ['Indoor 7v7 stadium', 'Lobby before every match', 'Your SMOKED cards on the roster'],
    quote: 'Seven a side.' },
  { name: 'SMOKED\u2122 Card Game', tag: 'smokedstreetz.ai', imgs: ['collections'],
    line: 'Curated cards on the field, with Dbot stationed in every room.',
    feats: ['Curated collections under glass', 'Dbot, the concierge', 'Ten Vault Levels, Carbon to AFTERLIFE'],
    quote: 'Know what your cards are worth.' },
  { name: 'Tech Sesh', tag: 'techsesh.ai', imgs: ['techsesh'], cyan: true,
    line: 'The founder’s studio for AI, creator classes, MEGOSHOW, SoClean Social and 3D printing.',
    feats: ['AI and tech news', 'Classes and creator content', '3D printing on display'],
    quote: 'The founder\u2019s studio.' },
  { name: 'Liquid Glass', tag: 'Room 06', imgs: ['entry','glasses', 'desk'],
    line: 'Put the glasses on. The same room shows friends, creator video and a card ticker.',
    feats: ['Liquid-chrome glasses on the desk', 'Friend presence in the room', 'Sample feeds only, no live data yet'],
    quote: 'Same room, more to see.' },
  { name: 'Motor Hall', tag: 'Room 07', imgs: ['circuit', 'dirt'],
    line: 'An indoor race circuit loops the plaza. The dirt loop waits behind it.',
    feats: ['F1-style circuit around the plaza', 'ATV and BMX dirt loop', 'Sports cars on the turntables'],
    quote: 'Everything with an engine.' },
  { name: 'Fossil Gallery', tag: 'Room 08', imgs: ['fossils', 'hangar'],
    line: 'T. rex and velociraptor at the back of the plaza, then the hangar arcade.',
    feats: ['Fossil gallery', 'Light-up targets and foam obstacles', 'Dbot on patrol'],
    quote: 'Older than the vault.' },
  { name: 'Galaxy Terrace', tag: 'Room 09', imgs: ['terrace', 'galaxy', 'estate'],
    line: 'Step outside past the pool. Jet skis below, planets and the galaxy above.',
    feats: ['Infinity pool and jet skis', 'The galaxy view', 'The full strand over the estate'],
    quote: 'Look outward.' },
];

export const IMAGE_NAMES = [...new Set(ROOMS.flatMap(r => r.imgs))];

export function loadImages() {
  return Promise.all(IMAGE_NAMES.map(n => new Promise(res => {
    const im = new Image();
    im.onload = () => res([n, im]);
    im.onerror = () => res([n, null]);
    im.src=asset('img/'+n+(n==='hub'||n==='entry'?'.webp':'.jpg'));
  }))).then(pairs => Object.fromEntries(pairs));
}

const BONE = '#f2ede4', INK = '#0a0908', GOLD = '#c8a25a', CYAN = '#7fd6e6';
const DISPLAY = '"Bodoni Moda", Didot, "Times New Roman", serif';
const BODY = 'Jost, "Century Gothic", Futura, sans-serif';

function cover(g, im, x, y, w, h, zoom = 1, fx = 0.5, fy = 0.5) {
  if (!im) { g.fillStyle = '#15130f'; g.fillRect(x, y, w, h); return; }
  const s = Math.max(w / im.width, h / im.height) * zoom;
  const sw = w / s, sh = h / s;
  g.drawImage(im, (im.width - sw) * fx, (im.height - sh) * fy, sw, sh, x, y, w, h);
}

function wrap(g, text, x, y, maxW, lh) {
  let line = '';
  for (const word of text.split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = word; }
    else line = t;
  }
  if (line) { g.fillText(line, x, y); y += lh; }
  return y;
}

function spaced(g, text, x, y, sp) {
  try { g.letterSpacing = sp + 'px'; g.fillText(text, x, y); g.letterSpacing = '0px'; }
  catch { g.fillText(text, x, y); }
}

// One room's page: 1 wide, 4 tall. `k` scales the 512 x 2048 design grid.
export function drawPage(room, index, images, k = 1) {
  const W = 512, H = 2048;
  const c = document.createElement('canvas');
  c.width = W * k; c.height = H * k;
  const g = c.getContext('2d');
  g.scale(k, k);
  const acc = room.cyan ? CYAN : GOLD;
  const no = String(index + 1).padStart(2, '0');
  const im = n => images[n] || null;
  const [a, b = a, d = b] = room.imgs;

  g.fillStyle = INK; g.fillRect(0, 0, W, H);

  // header bar
  g.fillStyle = BONE; g.font = `500 15px ${BODY}`; g.textBaseline = 'middle';
  spaced(g, 'VAULT SESH', 28, 36, 4);
  g.textAlign = 'right'; g.fillStyle = acc; spaced(g, `${no} / 09`, W - 28, 36, 2); g.textAlign = 'left';
  g.fillStyle = 'rgba(242,237,228,.16)'; g.fillRect(28, 66, W - 56, 1);

  // hero
  cover(g, im(a), 0, 84, W, 380);
  let grad = g.createLinearGradient(0, 264, 0, 464);
  grad.addColorStop(0, 'rgba(10,9,8,0)'); grad.addColorStop(1, 'rgba(10,9,8,.96)');
  g.fillStyle = grad; g.fillRect(0, 264, W, 201);
  g.textBaseline = 'alphabetic';
  g.fillStyle = acc; g.font = `500 14px ${BODY}`; spaced(g, room.tag.toUpperCase(), 28, 492, 3);
  g.fillStyle = BONE; g.font = `600 58px ${DISPLAY}`;
  let y = wrap(g, room.name, 26, 556, W - 52, 60);
  g.font = `400 23px ${BODY}`; g.fillStyle = 'rgba(242,237,228,.82)';
  y = wrap(g, room.line, 28, y + 2, W - 60, 33) + 26;

  // feature rows
  room.feats.forEach((f, i) => {
    g.fillStyle = 'rgba(242,237,228,.16)'; g.fillRect(28, y, W - 56, 1);
    g.fillStyle = acc; g.font = `500 14px ${BODY}`; spaced(g, '0' + (i + 1), 28, y + 40, 2);
    g.fillStyle = BONE; g.font = `400 21px ${BODY}`; g.fillText(f, 78, y + 41);
    y += 64;
  });
  g.fillStyle = 'rgba(242,237,228,.16)'; g.fillRect(28, y, W - 56, 1);

  // second image, inset
  y += 44;
  cover(g, im(b), 28, y, W - 56, 300, b === a ? 1.9 : 1, b === a ? 0.22 : 0.5, 0.5);
  g.strokeStyle = 'rgba(242,237,228,.22)'; g.strokeRect(28.5, y + 0.5, W - 57, 299);
  y += 300;

  // pull quote
  g.fillStyle = BONE; g.font = `italic 500 46px ${DISPLAY}`;
  y = wrap(g, room.quote, 28, y + 96, W - 56, 52) + 30;

  // third image, full bleed to just above the footer
  const fy = H - 150;
  cover(g, im(d), 0, y, W, fy - y - 24, d === a ? 1.5 : 1, d === a ? 0.8 : 0.5, 0.6);
  grad = g.createLinearGradient(0, y, 0, y + 90);
  grad.addColorStop(0, 'rgba(10,9,8,.9)'); grad.addColorStop(1, 'rgba(10,9,8,0)');
  g.fillStyle = grad; g.fillRect(0, y, W, 90);

  // footer (the loop seam)
  g.fillStyle = 'rgba(242,237,228,.16)'; g.fillRect(28, fy, W - 56, 1);
  g.fillStyle = 'rgba(242,237,228,.6)'; g.font = `400 15px ${BODY}`;
  g.fillText('Concept images from the Vault Sesh walkthrough', 28, fy + 40);
  g.fillStyle = acc; g.font = `500 14px ${BODY}`; spaced(g, 'BACK TO TOP', 28, fy + 96, 3);
  g.textAlign = 'right'; g.fillStyle = BONE; g.font = `italic 500 26px ${DISPLAY}`;
  g.fillText('Vault Sesh', W - 28, fy + 100); g.textAlign = 'left';
  return c;
}
