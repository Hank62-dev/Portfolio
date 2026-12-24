import * as THREE from 'three';

// What is drawn on canvases for the screening room: a title card for every work that has no picture of its own, the words
// beside each screen, and the room's title painted at the entrance.

const DISPLAY = (size, weight = 500) => `${weight} ${size}px "Oswald Variable", "Oswald", "Arial Narrow", sans-serif`;
const BODY = (size, weight = 300) => `${weight} ${size}px "Be Vietnam Pro", system-ui, sans-serif`;

/** Loads the faces the canvases use, Vietnamese letters included, so the words are not drawn in a fallback. */
export const loadPrintFonts = () =>
  Promise.all([DISPLAY(64), BODY(32), BODY(32, 400)].map((f) => document.fonts?.load(f, 'Chạm Ý phòng chiếu Aa'))).catch(() => undefined);

const canvasOf = (w, h) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext('2d')];
};

const toTexture = (canvas) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

/** Lines of `text` no wider than `width` in the context's current font. */
const lines = (ctx, text, width) => {
  const out = [];
  let line = '';
  for (const word of String(text).split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
};

const spaced = (ctx, value) => {
  ctx.letterSpacing = value; // ignored where a browser has no canvas letter spacing
};

/** A title card for a work with no picture: a double hairline frame round its name (16:10, like the screens). */
export const makePrint = ({ name, year, kind }, number) => {
  const W = 1280;
  const H = 800;
  const [canvas, ctx] = canvasOf(W, H);
  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#8d8a83';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.lineWidth = 1;
  ctx.strokeRect(66, 66, W - 132, H - 132);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2efe8';
  ctx.font = DISPLAY(150);
  const title = lines(ctx, name.toUpperCase(), W - 220).slice(0, 2);
  title.forEach((line, i) => ctx.fillText(line, W / 2, H / 2 + 46 - (title.length - 1) * 88 + i * 176));
  ctx.fillStyle = '#a19d95';
  ctx.font = BODY(34);
  spaced(ctx, '8px');
  ctx.fillText(`${String(number).padStart(2, '0')}  ·  ${year}`, W / 2, 150);
  ctx.fillText(String(kind).toUpperCase().slice(0, 40), W / 2, H - 126);
  return toTexture(canvas);
};

/** The words beside a screen: number and year, the name, what it is, a line about it, what it was made with and the way in. */
export const makeWallText = ({ name, kind, year, tagline, tech = [] }, number, total, { no = 'No.', open = 'Open the case study' } = {}) => {
  const W = 1000;
  const H = 1400;
  const X = 20;
  const [canvas, ctx] = canvasOf(W, H);
  let y = 90;
  const write = (text, font, color, step, max) => {
    ctx.font = font;
    ctx.fillStyle = color;
    const all = lines(ctx, String(text), W - X * 2);
    all.slice(0, max).forEach((line, i) => {
      ctx.fillText(i === max - 1 && all.length > max ? `${line} …` : line, X, y);
      y += step;
    });
  };
  spaced(ctx, '8px');
  write(`${no} ${String(number).padStart(2, '0')} / ${String(total).padStart(2, '0')}  ·  ${year}`.toUpperCase(), BODY(34), '#8d8a83', 150, 1);
  spaced(ctx, '0px');
  write(name.toUpperCase(), DISPLAY(name.length > 14 ? 112 : 140), '#f5f2eb', 150, 2);
  y -= 70;
  write(kind, BODY(40), '#a19d95', 56, 2);
  y += 70;
  write(tagline ?? '', BODY(52), '#dedad2', 76, 5);
  y += 40;
  if (tech.length) write(tech.join('  ·  '), BODY(34), '#8d8a83', 52, 2);
  ctx.font = DISPLAY(46);
  ctx.fillStyle = '#f5f2eb';
  spaced(ctx, '6px');
  const label = open.toUpperCase();
  const at = Math.min(y + 90, H - 60);
  ctx.fillText(label, X, at);
  ctx.fillRect(X, at + 24, ctx.measureText(label).width, 3);
  return toTexture(canvas);
};

/** The words painted on the wall at the entrance. */
export const makeWallTitle = ({ kicker, title, line }) => {
  const W = 2400;
  const H = 900;
  const [canvas, ctx] = canvasOf(W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a19d95';
  ctx.font = BODY(58);
  spaced(ctx, '18px');
  ctx.fillText(kicker.toUpperCase(), W / 2, 170);
  ctx.fillText(line, W / 2, 780);
  spaced(ctx, '0px');
  ctx.fillStyle = '#f5f2eb';
  ctx.font = DISPLAY(360, 600);
  ctx.fillText(title.toUpperCase(), W / 2, 580, W - 80);
  return toTexture(canvas);
};

/** The sign over the first screen of a room: its name between two rules, and how many works hang in it. */
export const makeSign = (title, count) => {
  const W = 1280;
  const H = 240;
  const [canvas, ctx] = canvasOf(W, H);
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, W - 16, H - 16);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = DISPLAY(104, 600);
  ctx.fillText(title.toUpperCase(), W / 2, 132, W - 80);
  ctx.fillStyle = '#c9b27f';
  ctx.font = BODY(40);
  spaced(ctx, '10px');
  ctx.fillText(String(count), W / 2, 200);
  return toTexture(canvas);
};
