import { db } from '../db/database';

export type ShareCardFormat = 'square' | 'story';
export type ShareCardTheme = 'sage' | 'slate' | 'peach';

export interface ShareCardOptions {
  format: ShareCardFormat;
  theme: ShareCardTheme;
  childName: string;
  badgeText: string;
  subtitle?: string;
  caption?: string;
  showMetrics: boolean;
  weightText?: string;
  heightText?: string;
  dateText?: string;
  photoId?: string;
}

export interface RenderedShareCard {
  blob: Blob;
  dataUrl: string;
  fileName: string;
}

const THEME_PALETTES: Record<
  ShareCardTheme,
  {
    bg: string;
    bgGlow: string;
    frameOuter: string;
    frameInner: string;
    accent: string;
    accentSoft: string;
    star: string;
    ink: string;
    inkMuted: string;
  }
> = {
  sage: {
    bg: '#FAF8F5',
    bgGlow: '#EBF2EE',
    frameOuter: '#C8D6CE',
    frameInner: '#E4ECE7',
    accent: '#5A7D6E',
    accentSoft: '#EBF2EE',
    star: '#E0A890',
    ink: '#2E3436',
    inkMuted: '#6A7577',
  },
  slate: {
    bg: '#F7F9FB',
    bgGlow: '#E6EEF5',
    frameOuter: '#C3D2DF',
    frameInner: '#DEE8F0',
    accent: '#4C7390',
    accentSoft: '#E6EEF5',
    star: '#D4A857',
    ink: '#2A333B',
    inkMuted: '#64727E',
  },
  peach: {
    bg: '#FCF7F3',
    bgGlow: '#F8EAE1',
    frameOuter: '#E7C8B9',
    frameInner: '#F3DFD5',
    accent: '#A9664C',
    accentSoft: '#F8EAE1',
    star: '#D4A857',
    ink: '#352E2B',
    inkMuted: '#786962',
  },
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number,
  fill: string
): void {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i += 1) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        // Fill remaining words and truncate with ellipsis if needed
        const rest = [current, ...words.slice(i + 1)].join(' ');
        let clipped = rest;
        while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
          clipped = clipped.slice(0, -1).trimEnd();
        }
        lines.push(clipped === rest ? rest : `${clipped}…`);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

async function loadPhotoElement(photoId?: string): Promise<HTMLImageElement | null> {
  if (!photoId) return null;
  const record = await db.photos.get(photoId);
  if (!record?.blob) return null;
  const objectUrl = URL.createObjectURL(record.blob);
  try {
    return await loadImage(objectUrl);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function renderShareCardToBlob(
  options: ShareCardOptions
): Promise<RenderedShareCard> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness issues
    }
  }

  const isStory = options.format === 'story';
  const width = 1080;
  const height = isStory ? 1920 : 1080;
  const palette = THEME_PALETTES[options.theme];

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponible');

  // 1. Background + soft radial paper glow
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);

  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * (isStory ? 0.34 : 0.36),
    40,
    width * 0.5,
    height * (isStory ? 0.34 : 0.36),
    width * 0.72
  );
  grad.addColorStop(0, palette.bgGlow);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // 2. Delicate double stationery frame
  const outerPad = isStory ? 62 : 46;
  drawRoundRect(
    ctx,
    outerPad,
    outerPad,
    width - outerPad * 2,
    height - outerPad * 2,
    46
  );
  ctx.strokeStyle = palette.frameOuter;
  ctx.lineWidth = 3;
  ctx.stroke();

  const innerPad = outerPad + 16;
  drawRoundRect(
    ctx,
    innerPad,
    innerPad,
    width - innerPad * 2,
    height - innerPad * 2,
    34
  );
  ctx.strokeStyle = palette.frameInner;
  ctx.lineWidth = 2;
  ctx.stroke();

  const cx = width / 2;

  // 3. Top star & subtle eyebrow
  const starY = isStory ? 190 : 112;
  drawStar(ctx, cx, starY, 5, 16, 7, palette.star);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.accent;
  ctx.font = '600 22px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('SOUVENIR PRÉCIEUX', cx, starY + 46);

  // 4. Centered circular photo or monogram
  const photoRadius = isStory ? 265 : 178;
  const photoCy = isStory ? 590 : 390;

  // Soft outer halo ring
  ctx.beginPath();
  ctx.arc(cx, photoCy, photoRadius + 22, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = palette.frameOuter;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const img = await loadPhotoElement(options.photoId);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, photoCy, photoRadius, 0, Math.PI * 2);
  ctx.clip();

  if (img) {
    // Cover crop centered
    const imgRatio = img.width / img.height;
    let drawW = photoRadius * 2;
    let drawH = photoRadius * 2;
    if (imgRatio > 1) {
      drawW = drawH * imgRatio;
    } else {
      drawH = drawW / imgRatio;
    }
    ctx.drawImage(img, cx - drawW / 2, photoCy - drawH / 2, drawW, drawH);
  } else {
    ctx.fillStyle = palette.accentSoft;
    ctx.fillRect(
      cx - photoRadius,
      photoCy - photoRadius,
      photoRadius * 2,
      photoRadius * 2
    );
    const initial = (options.childName || 'M').trim().slice(0, 1).toUpperCase();
    ctx.fillStyle = palette.accent;
    ctx.font = `500 ${Math.round(photoRadius * 0.95)}px "Fraunces", Georgia, serif`;
    ctx.fillText(initial, cx, photoCy + 10);
  }
  ctx.restore();

  // 5. Name + badge pill
  let cursorY = photoCy + photoRadius + (isStory ? 110 : 78);
  const childName = (options.childName || 'Marius').trim();

  ctx.fillStyle = palette.ink;
  ctx.font = `500 ${isStory ? 112 : 82}px "Fraunces", Georgia, serif`;
  ctx.fillText(childName, cx, cursorY);

  cursorY += isStory ? 96 : 70;
  const badgeText = (options.badgeText || '1 mois aujourd’hui').trim();
  ctx.font = '600 30px "Plus Jakarta Sans", -apple-system, sans-serif';
  const badgeW = Math.min(width - 220, ctx.measureText(badgeText).width + 80);
  const badgeH = 66;
  drawRoundRect(ctx, cx - badgeW / 2, cursorY - badgeH / 2, badgeW, badgeH, 33);
  ctx.fillStyle = palette.accentSoft;
  ctx.fill();
  ctx.strokeStyle = palette.frameOuter;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = palette.accent;
  ctx.fillText(badgeText, cx, cursorY + 1);

  if (options.subtitle?.trim()) {
    cursorY += 64;
    ctx.fillStyle = palette.inkMuted;
    ctx.font = '500 28px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(options.subtitle.trim(), cx, cursorY);
  }

  // 6. Optional metrics pills
  if (options.showMetrics) {
    const pills = [
      options.weightText,
      options.heightText,
      options.dateText,
    ].filter((v): v is string => Boolean(v && v.trim() && v.trim() !== '—'));

    if (pills.length > 0) {
      cursorY += isStory ? 96 : 74;
      ctx.font = '600 26px "Plus Jakarta Sans", -apple-system, sans-serif';
      const gap = 18;
      const pillPadding = 44;
      const widths = pills.map((p) => ctx.measureText(p).width + pillPadding);
      const totalW = widths.reduce((sum, w) => sum + w, 0) + gap * (pills.length - 1);
      let startX = cx - totalW / 2;

      for (let i = 0; i < pills.length; i += 1) {
        const pw = widths[i];
        drawRoundRect(ctx, startX, cursorY - 29, pw, 58, 29);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = palette.frameInner;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = palette.ink;
        ctx.fillText(pills[i], startX + pw / 2, cursorY + 1);
        startX += pw + gap;
      }
    }
  }

  // 7. Optional caption quote
  if (options.caption?.trim()) {
    cursorY += isStory ? 112 : 76;
    ctx.fillStyle = palette.inkMuted;
    ctx.font = `italic 400 ${isStory ? 34 : 26}px "Fraunces", Georgia, serif`;
    const lines = wrapText(ctx, `« ${options.caption.trim()} »`, width - 210, isStory ? 5 : 3);
    const lineHeight = isStory ? 50 : 38;
    for (const line of lines) {
      ctx.fillText(line, cx, cursorY);
      cursorY += lineHeight;
    }
  }

  // 8. Footer signature
  const footerY = height - (isStory ? 150 : 94);
  ctx.beginPath();
  ctx.moveTo(cx - 56, footerY - 34);
  ctx.lineTo(cx + 56, footerY - 34);
  ctx.strokeStyle = palette.frameOuter;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = palette.accent;
  ctx.font = '600 22px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(`Le Carnet de ${childName}`, cx, footerY);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error('Impossible de générer la carte PNG.'));
      },
      'image/png',
      0.95
    );
  });

  const dataUrl = canvas.toDataURL('image/png');
  const slug = badgeText
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const fileName = `carte-${childName.toLowerCase()}-${slug || 'souvenir'}-${options.format}.png`;

  return { blob, dataUrl, fileName };
}
