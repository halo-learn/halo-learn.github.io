/**
 * The learner's progress as a picture to share (1080×1350, the 4:5 shape chat apps show whole): the
 * streak, words, lessons and badges, with Halo's address, so a friend who sees it can start too.
 * Drawn on a canvas in the app's own font, right to left for the Hebrew interface.
 */

export interface ProgressCardText {
  dir: 'rtl' | 'ltr';
  /** The course, e.g. "Polish from Zero". */
  course: string;
  streak: number;
  streakLabel: string;
  stats: { value: number; label: string }[];
  tagline: string;
  address: string;
}

const W = 1080;
const H = 1350;
const FONT = "'IBM Plex Sans Hebrew', system-ui, 'Segoe UI', Arial, sans-serif";
const BRAND = '#2d56e0';
const BRAND_DARK = '#1e3fae';
const INK = '#141a26';
const MUTED = '#5f6779';

/** Halo's logo: a rounded square with a speech bubble and three dots (public/logo.svg). */
function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const s = size / 512;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(0, 0, 512, 512, 112);
  ctx.fill();
  ctx.strokeStyle = BRAND;
  ctx.lineWidth = 40;
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D('M170 392a150 150 0 1 0-64-64l-22 86z'));
  ctx.fillStyle = BRAND;
  for (const cx of [196, 256, 316]) {
    ctx.beginPath();
    ctx.arc(cx, 262, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A flame for the streak, drawn from two curves. */
function drawFlame(ctx: CanvasRenderingContext2D, cx: number, top: number, h: number) {
  const w = h * 0.72;
  ctx.save();
  ctx.translate(cx - w / 2, top);
  const flame = (scale: number, color: string) => {
    ctx.save();
    ctx.translate((w * (1 - scale)) / 2, h * (1 - scale));
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 0);
    ctx.bezierCurveTo(w * 0.78, h * 0.28, w, h * 0.45, w, h * 0.66);
    ctx.bezierCurveTo(w, h * 0.86, w * 0.78, h, w * 0.5, h);
    ctx.bezierCurveTo(w * 0.22, h, 0, h * 0.86, 0, h * 0.66);
    ctx.bezierCurveTo(0, h * 0.46, w * 0.18, h * 0.36, w * 0.3, h * 0.22);
    ctx.bezierCurveTo(w * 0.34, h * 0.38, w * 0.42, h * 0.44, w * 0.46, h * 0.44);
    ctx.bezierCurveTo(w * 0.46, h * 0.28, w * 0.44, h * 0.14, w * 0.5, 0);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  };
  flame(1, '#ff8a1f');
  flame(0.55, '#ffd23f');
  ctx.restore();
}

export async function progressPicture(t: ProgressCardText): Promise<Blob> {
  await Promise.all(['400', '700'].map((w) => document.fonts?.load(`${w} 40px 'IBM Plex Sans Hebrew'`).catch(() => undefined)));
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No canvas');
  ctx.direction = t.dir;
  ctx.textAlign = 'center';

  // Blue band with the logo, the course and the streak.
  const band = ctx.createLinearGradient(0, 0, W, 860);
  band.addColorStop(0, BRAND);
  band.addColorStop(1, BRAND_DARK);
  ctx.fillStyle = '#f5f6f8';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = band;
  ctx.beginPath();
  ctx.roundRect(0, 0, W, 860, [0, 0, 64, 64]);
  ctx.fill();

  drawLogo(ctx, W / 2 - 170, 70, 96);
  ctx.font = `700 64px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.direction = 'ltr';
  ctx.fillText('Halo', W / 2 - 52, 142);
  ctx.textAlign = 'center';
  ctx.direction = t.dir;
  ctx.font = `400 40px ${FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText(t.course, W / 2, 240);

  drawFlame(ctx, W / 2, 300, 210);
  ctx.font = `700 190px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.direction = 'ltr';
  ctx.fillText(String(t.streak), W / 2, 700);
  ctx.direction = t.dir;
  ctx.font = `700 52px ${FONT}`;
  ctx.fillText(t.streakLabel, W / 2, 790);

  // Three numbers on white tiles, overlapping the band's edge; drawn left to right, so in a
  // right-to-left interface the first one is on the right.
  const stats = t.dir === 'rtl' ? [...t.stats].reverse() : t.stats;
  const tileW = 290;
  const gap = 30;
  let x = (W - stats.length * tileW - (stats.length - 1) * gap) / 2;
  for (const s of stats) {
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(20, 26, 38, 0.12)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    ctx.beginPath();
    ctx.roundRect(x, 900, tileW, 220, 36);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = INK;
    ctx.font = `700 84px ${FONT}`;
    ctx.direction = 'ltr';
    ctx.fillText(String(s.value), x + tileW / 2, 1010);
    ctx.direction = t.dir;
    ctx.font = `400 32px ${FONT}`;
    ctx.fillStyle = MUTED;
    ctx.fillText(s.label, x + tileW / 2, 1070, tileW - 30);
    x += tileW + gap;
  }

  ctx.font = `700 38px ${FONT}`;
  ctx.fillStyle = INK;
  ctx.fillText(t.tagline, W / 2, 1210, W - 120);
  ctx.font = `400 34px ${FONT}`;
  ctx.fillStyle = BRAND;
  ctx.direction = 'ltr';
  ctx.fillText(t.address, W / 2, 1270);

  // A photo-like JPEG keeps the picture light for chat apps (the canvas has no transparency).
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/jpeg', 0.9));
}
