import * as THREE from 'three';
import QRCode from 'qrcode';
import {
  ApronStyleId,
  CapStyleId,
  PlayerRoleId,
  STAFF_SHIRT_ASSET_URL,
} from './types';
import {
  getCurrentDocumentGameBio,
  resolvePlayableBaseUrl,
} from './shareUrl';

let textureQualityScale = 1.0;

export function setTextureQualityScale(scale: number): void {
  textureQualityScale = Math.max(0.35, Math.min(1.0, scale));
}

function createScaledCanvasCopy(
  source: HTMLCanvasElement
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null; wasScaled: boolean } {
  if (textureQualityScale >= 0.99 || (source.width <= 128 && source.height <= 128)) {
    return { canvas: source, ctx: null, wasScaled: false };
  }
  const scaled = document.createElement('canvas');
  let targetW = Math.max(64, Math.round(source.width * textureQualityScale));
  let targetH = Math.max(64, Math.round(source.height * textureQualityScale));
  if (textureQualityScale <= 0.6) {
    const maxDim = 1024;
    if (targetW > maxDim || targetH > maxDim) {
      const ratio = Math.min(maxDim / targetW, maxDim / targetH);
      targetW = Math.max(64, Math.round(targetW * ratio));
      targetH = Math.max(64, Math.round(targetH * ratio));
    }
  }
  scaled.width = targetW;
  scaled.height = targetH;
  const ctx = scaled.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, scaled.width, scaled.height);
  }
  return { canvas: scaled, ctx, wasScaled: true };
}

function configureColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const { canvas: targetCanvas, ctx: scaledCtx, wasScaled } = createScaledCanvasCopy(canvas);
  const tex = new THREE.CanvasTexture(targetCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  if (wasScaled && scaledCtx && typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      queueMicrotask(() => {
        scaledCtx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
        scaledCtx.drawImage(canvas, 0, 0, targetCanvas.width, targetCanvas.height);
        tex.needsUpdate = true;
      });
    });
  }
  tex.needsUpdate = true;
  return tex;
}

export function createNeighborMenuBoardTexture(
  anisotropy: number,
  title: string,
  accentHex: string,
  items: Array<{ name: string; price: number }>
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#090b10';
    ctx.fillRect(0, 0, 768, 384);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 740, 356);

    ctx.fillStyle = accentHex;
    ctx.font = '800 36px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title.toUpperCase(), 384, 68);

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 92);
    ctx.lineTo(704, 92);
    ctx.stroke();

    items.slice(0, 3).forEach((item, idx) => {
      const y = 152 + idx * 74;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(54, y - 34, 660, 52);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.name, 78, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = accentHex;
      ctx.font = '800 28px "Outfit", sans-serif';
      ctx.fillText(`${item.price} SAR`, 690, y);
    });
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

function drawTrackedCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  trackingPx: number
) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * trackingPx;
  let cursorX = centerX - totalWidth / 2;
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cursorX, y);
    cursorX += widths[idx] + trackingPx;
  });
}

function drawArbishFasciaLogo(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isEmissive: boolean
) {
  if (isEmissive) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
  } else {
    // Matte-black architectural aluminum cladding across the storefront fascia (11.3m x 1.72m -> 2628x400)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#07080B');
    bgGrad.addColorStop(0.55, '#0C0D12');
    bgGrad.addColorStop(1, '#06070A');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle cladding panel seams matching physical aluminum panels
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 2;
    [133, 267].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    });
    [438, 876, 1314, 1752, 2190].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    });
  }

  // Subtle crimson + cool white ambient halo centered behind the signage lockup
  const redHalo = ctx.createRadialGradient(1250, 180, 28, 1250, 180, 480);
  redHalo.addColorStop(0, isEmissive ? 'rgba(220, 20, 20, 0.26)' : 'rgba(239, 24, 24, 0.36)');
  redHalo.addColorStop(0.6, 'rgba(180, 16, 16, 0.12)');
  redHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = redHalo;
  ctx.fillRect(0, 0, width, height);

  const whiteHalo = ctx.createRadialGradient(1500, 238, 18, 1500, 238, 380);
  whiteHalo.addColorStop(0, isEmissive ? 'rgba(190, 215, 255, 0.18)' : 'rgba(190, 215, 255, 0.2)');
  whiteHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = whiteHalo;
  ctx.fillRect(0, 0, width, height);

  // 1:1 Unstretched Centered Sign Lockup ("Arbish" + upper-right "Bites" + "BURGERS AND MORE")
  ctx.save();
  ctx.translate(1314, 202);
  ctx.scale(1.18, 1.16);
  ctx.translate(-1330, -188);

  // Tall sweeping glowing crimson cursive "A" + crisp "rbish"
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = '#FF1A1A';
  ctx.shadowBlur = isEmissive ? 18 : 22;

  // Sweeping calligraphic "A" (apex at y=36, teardrop base at y=262 — cleanly clear of edges)
  ctx.strokeStyle = '#FF2020';
  ctx.lineWidth = 11.5;
  ctx.beginPath();
  ctx.moveTo(990, 214);
  ctx.bezierCurveTo(950, 266, 1088, 276, 1126, 204);
  ctx.bezierCurveTo(1156, 146, 1166, 62, 1152, 36);
  ctx.bezierCurveTo(1144, 96, 1162, 190, 1196, 228);
  ctx.stroke();

  // Flowing crossbar swoosh
  ctx.lineWidth = 9.5;
  ctx.beginPath();
  ctx.moveTo(968, 218);
  ctx.bezierCurveTo(1048, 184, 1140, 174, 1216, 184);
  ctx.stroke();

  // Crisp glowing red cursive "rbish"
  ctx.fillStyle = '#FF2222';
  ctx.font = '400 176px "Sacramento", "Brush Script MT", cursive';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('rbish', 1208, 226);
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#FF3B3B';
  ctx.strokeText('rbish', 1208, 226);

  // Subtle hot inner tube highlight along the A
  ctx.shadowBlur = 6;
  ctx.strokeStyle = 'rgba(255, 196, 196, 0.72)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(990, 214);
  ctx.bezierCurveTo(950, 266, 1088, 276, 1126, 204);
  ctx.bezierCurveTo(1156, 146, 1166, 62, 1152, 36);
  ctx.stroke();
  ctx.restore();

  // Crisp white cursive "Bites" tucked to the upper-right of "Arbish" (matching Makkah sign)
  ctx.save();
  ctx.translate(1598, 96);
  ctx.rotate(-0.11);
  ctx.shadowColor = 'rgba(226, 238, 255, 0.95)';
  ctx.shadowBlur = isEmissive ? 14 : 16;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '400 84px "Sacramento", "Brush Script MT", cursive';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Bites', 0, 0);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#FFFFFF';
  ctx.strokeText('Bites', 0, 0);
  ctx.restore();

  // Bold glowing white "BURGERS AND MORE" centered cleanly underneath "Arbish"
  ctx.save();
  ctx.shadowColor = 'rgba(219, 234, 254, 0.95)';
  ctx.shadowBlur = isEmissive ? 14 : 16;
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 42px "Outfit", "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedCenteredText(ctx, 'BURGERS AND MORE', 1352, 316, 7);
  ctx.restore();
  ctx.restore();
}

/**
 * Recreates the exact Arbish Bites "BURGERS AND MORE" storefront fascia signboard
 * matched 1:1 to the 11.3m x 1.72m matte-black fascia box (2628x400, zero stretch).
 */
export function createArbishFacadeSignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2628;
  canvas.height = 400;
  const ctx = canvas.getContext('2d')!;

  drawArbishFasciaLogo(ctx, canvas.width, canvas.height, false);
  const tex = configureColorTexture(canvas, anisotropy);

  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      drawArbishFasciaLogo(ctx, canvas.width, canvas.height, false);
      tex.needsUpdate = true;
    });
  }

  return tex;
}

/**
 * Transparent glass door decal matching the real Arbish Bites Makkah entrance:
 * Frosted glowing-outline hours & burger emblem on dark glass
 */
export function createDoorDecalTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle smoked glass sheen
  ctx.fillStyle = 'rgba(180, 210, 235, 0.08)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Clean frosted-white outline burger + Arabic/English hours like photo
  ctx.fillStyle = 'rgba(245, 245, 245, 0.9)';
  ctx.textAlign = 'center';
  ctx.font = '700 30px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('ساعات العمل', 256, 215);
  ctx.font = '700 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('12:00pm - 3:00am', 256, 258);
  ctx.fillText('10:00pm - 1:00am', 256, 298);

  // Line-art frosted burger emblem centered below hours
  const cx = 256;
  const cy = 445;
  ctx.strokeStyle = 'rgba(245, 245, 245, 0.85)';
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Top bun dome
  ctx.beginPath();
  ctx.moveTo(cx - 95, cy - 26);
  ctx.bezierCurveTo(cx - 95, cy - 102, cx + 95, cy - 102, cx + 95, cy - 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sesame seeds
  ctx.fillStyle = '#141517';
  const seeds: [number, number, number][] = [
    [-46, -62, 0.3],
    [-12, -74, -0.2],
    [25, -70, 0.4],
    [54, -56, -0.35],
    [-25, -45, 0.15],
    [16, -44, -0.25],
    [-64, -40, 0.5],
  ];
  seeds.forEach(([sx, sy, rot]) => {
    ctx.save();
    ctx.translate(cx + sx, cy + sy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Wavy lettuce
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.beginPath();
  ctx.moveTo(cx - 102, cy - 14);
  for (let i = 0; i <= 6; i++) {
    const x = cx - 102 + (204 / 6) * i;
    const y = cy - 14 + (i % 2 === 0 ? -8 : 8);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(cx + 100, cy + 8);
  ctx.lineTo(cx - 100, cy + 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Patty + melted cheese triangle
  ctx.beginPath();
  ctx.roundRect(cx - 98, cy + 8, 196, 26, 12);
  ctx.fill();
  ctx.stroke();

  // Cheese drape
  ctx.beginPath();
  ctx.moveTo(cx - 50, cy + 8);
  ctx.lineTo(cx - 8, cy + 32);
  ctx.lineTo(cx + 35, cy + 8);
  ctx.stroke();

  // Bottom bun
  ctx.beginPath();
  ctx.roundRect(cx - 92, cy + 36, 184, 28, [6, 6, 16, 16]);
  ctx.fill();
  ctx.stroke();

  return configureColorTexture(canvas, anisotropy);
}

export function createMenuBoardTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = 864;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 1440, 864);

  const red = '#DC2626';
  const ink = '#18181B';
  const muted = '#52525B';
  const line = '#27272A';

  const drawSectionHeader = (
    x: number,
    y: number,
    w: number,
    enTitle: string,
    arTitle: string
  ) => {
    ctx.textAlign = 'right';
    ctx.fillStyle = red;
    ctx.font = '700 22px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(arTitle, x + w, y);
    const arWidth = ctx.measureText(arTitle).width;

    ctx.font = '600 18px "Outfit", sans-serif';
    ctx.fillText(enTitle, x + w - arWidth - 14, y - 1);
    const enWidth = ctx.measureText(enTitle).width;

    const lineEnd = x + w - arWidth - enWidth - 28;
    if (lineEnd > x + 16) {
      ctx.fillStyle = line;
      ctx.fillRect(x, y - 7, lineEnd - x, 2);
    }
    ctx.textAlign = 'left';
  };

  interface MenuRow {
    price: string;
    kcal?: string;
    en: string;
    ar: string;
    desc?: string;
    noteLeft?: string;
    noteRight?: string;
  }

  const drawMenuRow = (x: number, y: number, w: number, row: MenuRow) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = red;
    ctx.font = '700 20px "JetBrains Mono", "Outfit", sans-serif';
    ctx.fillText(row.price, x, y);

    if (row.kcal) {
      ctx.fillStyle = muted;
      ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(row.kcal, x + 78, y - 1);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = ink;
    ctx.font = '600 20px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(row.ar, x + w, y);
    const arW = ctx.measureText(row.ar).width;

    ctx.font = '500 18px "Outfit", sans-serif';
    ctx.fillText(row.en, x + w - Math.max(arW + 18, 128), y);

    if (row.desc) {
      ctx.fillStyle = muted;
      ctx.font = '400 13px "Cairo", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(row.desc, x + w, y + 20);
    }

    if (row.noteLeft || row.noteRight) {
      ctx.fillStyle = red;
      ctx.font = '600 11px "Cairo", "Plus Jakarta Sans", sans-serif';
      if (row.noteRight) {
        ctx.textAlign = 'right';
        ctx.fillText(row.noteRight, x + w - 138, y + 18);
      }
      if (row.noteLeft) {
        ctx.textAlign = 'left';
        ctx.fillText(row.noteLeft, x + 18, y + 34);
      }
    }
    ctx.textAlign = 'left';
  };

  // Left Column (X: 36..692)
  const leftX = 36;
  const colW = 656;

  drawSectionHeader(leftX, 42, colW, 'FRIES', 'البطاطس');
  const friesRows: MenuRow[] = [
    {
      price: '22 SAR',
      kcal: '550 kcal',
      en: 'BRISKET FRIES',
      ar: 'بريسكت فرايز',
      desc: 'بطاطس باللحم والصوص والجبن وحبات الرمان ودبس الرمان',
    },
    {
      price: '21 SAR',
      kcal: '500 kcal',
      en: 'NASHVILLE FRIES',
      ar: 'ناشفيل فرايز',
      desc: 'بطاطس مع قطع دجاج الناشفيل مع الصوص',
    },
    {
      price: '21 SAR',
      kcal: '702 kcal',
      en: 'ARBISH FRIES',
      ar: 'اربيش فرايز',
      desc: 'بطاطس مع قطع الدجاج والصوص والجبن وقطع الهالابينو',
    },
    {
      price: '6 SAR',
      kcal: '280 kcal',
      en: 'FRIES',
      ar: 'فرايز',
      desc: 'بطاطس مع البهارات',
    },
  ];
  friesRows.forEach((row, i) => drawMenuRow(leftX, 82 + i * 68, colW, row));

  drawSectionHeader(leftX, 376, colW, 'SIDE ORDERS', 'الطلبات الجانبية');
  const sideRows: MenuRow[] = [
    {
      price: '12 SAR',
      kcal: '404 kcal',
      en: 'JALAPEÑO BITES',
      ar: 'هالابينو بايتس',
      desc: '4 قطع من الجبن بالهالابينو',
    },
    {
      price: '10 SAR',
      kcal: '312 kcal',
      en: 'CHEESY BITES',
      ar: 'تشيزي بايتس',
      desc: '4 قطع من مكس الجبن',
    },
    {
      price: '9 SAR',
      kcal: '312 kcal',
      en: 'MOZERELLA STICKS',
      ar: 'اصابع الموزاريلا',
      desc: '4 قطع من اصابع جبن الموزاريلا',
    },
    {
      price: '9 SAR',
      kcal: '288 kcal',
      en: 'ONION RINGS',
      ar: 'حلقات البصل',
      desc: '6 قطع من حلقات البصل',
    },
  ];
  sideRows.forEach((row, i) => drawMenuRow(leftX, 416 + i * 66, colW, row));

  drawSectionHeader(leftX, 696, colW, 'SAUSES', 'الصوصات');
  const sauceCols = [
    {
      x: leftX,
      w: 295,
      items: [
        { price: '2 SAR', kcal: '101 kcal', en: 'CHEESE SAUSE', ar: 'صوص الجبن' },
        { price: '2 SAR', kcal: '40 kcal', en: 'SPICY SAUSE', ar: 'صوص سبايسي' },
      ],
    },
    {
      x: leftX + 345,
      w: 311,
      items: [
        { price: '2 SAR', kcal: '80 kcal', en: 'CLASSIC SAUSE', ar: 'صوص الكلاسيك' },
        { price: '2 SAR', kcal: '141 kcal', en: 'MABLE SAUSE', ar: 'صوص الميبل' },
        { price: '2 SAR', kcal: '22 kcal', en: 'CHERRY SAUSE', ar: 'صوص الكرز' },
      ],
    },
  ];
  sauceCols.forEach((col) => {
    col.items.forEach((s, idx) => {
      const sy = 738 + idx * 46;
      ctx.textAlign = 'left';
      ctx.fillStyle = red;
      ctx.font = '700 17px "JetBrains Mono", "Outfit", sans-serif';
      ctx.fillText(s.price, col.x, sy);
      ctx.fillStyle = muted;
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(s.kcal, col.x + 62, sy - 1);

      ctx.textAlign = 'right';
      ctx.fillStyle = ink;
      ctx.font = '600 13px "Cairo", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(s.ar, col.x + col.w, sy - 6);
      ctx.font = '500 12px "Outfit", sans-serif';
      ctx.fillText(s.en, col.x + col.w, sy + 11);
    });
  });
  ctx.textAlign = 'left';

  // Right Column (X: 748..1404)
  const rightX = 748;
  drawSectionHeader(rightX, 42, colW, 'MEAT BURGER', 'برجر اللحم');
  const meatRows: MenuRow[] = [
    {
      price: '23 SAR',
      kcal: '665 kcal',
      en: 'DOUBLE SMASH',
      ar: 'دبل سماش',
      desc: 'شريحتين من اللحم مع الجبن والصوص الخاص',
      noteRight: 'اضف 6 ريال لاضافة شريحة لحم',
      noteLeft: 'ADD 6 RIYALS TO ADD A SLICE',
    },
    {
      price: '24 SAR',
      kcal: '665 kcal',
      en: 'SUPREME SMASH',
      ar: 'سوبريم سماش',
      desc: 'شريحتين من اللحم مع الجبن وصوص الاوريغانو',
    },
    {
      price: '23 SAR',
      kcal: '665 kcal',
      en: 'ARBISH CLASSIC',
      ar: 'اربيش كلاسيك',
      desc: 'شريحة سميكة من اللحم مع الجبن والخس والصوص الخاص',
    },
  ];
  drawMenuRow(rightX, 82, colW, meatRows[0]);
  drawMenuRow(rightX, 168, colW, meatRows[1]);
  drawMenuRow(rightX, 240, colW, meatRows[2]);

  drawSectionHeader(rightX, 308, colW, 'CHICKEN BURGER', 'برجر الدجاج');
  const chickenRows: MenuRow[] = [
    {
      price: '23 SAR',
      kcal: '687 kcal',
      en: 'ARBISH MABLE',
      ar: 'اربيش ميبل',
      desc: 'الدجاج الكريسبي مع الجبن والملفوف وصوص الميبل',
    },
    {
      price: '23 SAR',
      kcal: '751 kcal',
      en: 'NASHVILLE SPICY',
      ar: 'ناشفيل سبايسي',
      desc: 'الدجاج الكريسبي مغطى ببهار الناشفيل والجبن والصوص الخاص',
    },
  ];
  chickenRows.forEach((row, i) => drawMenuRow(rightX, 348 + i * 74, colW, row));

  drawSectionHeader(rightX, 496, colW, 'STRIPS', 'الستربس');
  const stripsRows: MenuRow[] = [
    {
      price: '26 SAR',
      kcal: '435 kcal',
      en: 'NASHVILLE STRIPS',
      ar: 'ناشفيل ستربس',
      desc: '4 قطع من دجاج الستربس المقرمش مع البطاطس والصوص',
    },
    {
      price: '25 SAR',
      kcal: '435 kcal',
      en: 'CHICKEN STRIPS',
      ar: 'ستربس الدجاج',
      desc: '4 قطع من دجاج الستربس المقرمش مع البطاطس والصوص',
    },
  ];
  stripsRows.forEach((row, i) => drawMenuRow(rightX, 536 + i * 74, colW, row));

  drawSectionHeader(rightX, 696, colW, 'DRINKS', 'المشروبات');
  // Soft Drinks + Water side by side
  ctx.textAlign = 'left';
  ctx.fillStyle = red;
  ctx.font = '700 20px "JetBrains Mono", "Outfit", sans-serif';
  ctx.fillText('4 SAR', rightX, 748);
  ctx.fillStyle = ink;
  ctx.font = '600 17px "Cairo", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('مشروب غازي', rightX + 86, 738);
  ctx.font = '500 15px "Outfit", sans-serif';
  ctx.fillText('SOFT DRINKS', rightX + 86, 760);

  const waterX = rightX + 410;
  ctx.fillStyle = red;
  ctx.font = '700 20px "JetBrains Mono", "Outfit", sans-serif';
  ctx.fillText('1 SAR', waterX, 748);
  ctx.textAlign = 'right';
  ctx.fillStyle = ink;
  ctx.font = '600 17px "Cairo", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ماء', rightX + colW, 738);
  ctx.font = '500 15px "Outfit", sans-serif';
  ctx.fillText('WATER', rightX + colW, 760);

  // Meal add-on footer note
  ctx.textAlign = 'center';
  ctx.fillStyle = red;
  ctx.font = '700 18px "Cairo", "Outfit", sans-serif';
  ctx.fillText('ADD 7 SAR TO MAKE IT MEAL    اضف 7 ريال واجعلها وجبة', rightX + colW / 2, 822);
  ctx.textAlign = 'left';

  return configureColorTexture(canvas, anisotropy);
}

export function createDiningTileTexture(anisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.DataTexture;
  normalMap: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = 512;
  heightCanvas.height = 512;
  const hCtx = heightCanvas.getContext('2d')!;
  hCtx.fillStyle = '#D4D4D4';
  hCtx.fillRect(0, 0, 512, 512);

  // Warm stone-cream porcelain tiles matching the real Arbish Bites floor
  const step = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const shade = ((x + y) % 2 === 0) ? '#E2D8C8' : '#DBD0BE';
      ctx.fillStyle = shade;
      ctx.fillRect(x * step, y * step, step, step);

      ctx.fillStyle = 'rgba(130, 110, 90, 0.045)';
      for (let i = 0; i < 28; i++) {
        const px = x * step + Math.random() * step;
        const py = y * step + Math.random() * step;
        ctx.fillRect(px, py, 4, 4);
        hCtx.fillStyle = i % 2 === 0 ? '#CECECE' : '#DADADA';
        hCtx.fillRect(px, py, 3, 3);
      }
    }
  }

  // Subtle porcelain grout lines
  ctx.strokeStyle = '#B8AD9B';
  ctx.lineWidth = 3;
  hCtx.strokeStyle = '#606060';
  hCtx.lineWidth = 5;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(512, i * step);
    ctx.stroke();

    hCtx.beginPath();
    hCtx.moveTo(i * step, 0);
    hCtx.lineTo(i * step, 512);
    hCtx.moveTo(0, i * step);
    hCtx.lineTo(512, i * step);
    hCtx.stroke();
  }

  const map = configureColorTexture(canvas, anisotropy, 5, 4);
  const normalMap = createNormalMapFromHeightCanvas(heightCanvas, anisotropy, 1.5, 5, 4);

  // Roughness data map (linear space)
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const val = 85 + Math.floor(Math.random() * 30);
    data[i * 4] = val;
    data[i * 4 + 1] = val;
    data[i * 4 + 2] = val;
    data[i * 4 + 3] = 255;
  }
  const roughnessMap = new THREE.DataTexture(data, size, size);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(5, 4);
  roughnessMap.needsUpdate = true;

  return { map, roughnessMap, normalMap };
}

export function createKitchenFloorTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Crisp light off-white/pale-grey commercial porcelain floor tiles matching the kitchen photo
  ctx.fillStyle = '#B8BEC7';
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const shade = 224 + (((x * 7 + y * 13) % 5) - 2) * 3;
      ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
      ctx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);

      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x * step + 4, y * step + 4, step - 8, 3);
    }
  }

  return configureColorTexture(canvas, anisotropy, 6, 4);
}

export function createAsphaltTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1D2026';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4000; i++) {
    const v = 24 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  return configureColorTexture(canvas, anisotropy, 10, 6);
}

export function createWoodBoardTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#B88454';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(95, 55, 22, 0.14)' : 'rgba(255, 220, 175, 0.08)';
    ctx.fillRect(0, y, 256, 4);
  }

  return configureColorTexture(canvas, anisotropy);
}

let sideCupTexCache: THREE.CanvasTexture | null = null;

/**
 * Clean matte white flared side-order cup with the circular burgundy "Arbish" script seal,
 * matching the Jalapeño Bites, Cheesy Bites, Mozzarella Sticks, and Onion Rings menu photos.
 */
export function createArbishSideCupTexture(anisotropy: number): THREE.CanvasTexture {
  if (sideCupTexCache) return sideCupTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.14, '#FAF9F6');
    grad.addColorStop(0.88, '#F4F2EE');
    grad.addColorStop(1, '#E7E5DF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle matte paper rim highlight & seam line
    ctx.fillStyle = 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, 0, 512, 8);
    ctx.fillRect(0, 248, 512, 8);

    // Stamp two circular burgundy Arbish logos on opposite sides so one always faces camera
    [128, 384].forEach((cx) => {
      const cy = 142;
      ctx.save();
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(127, 29, 29, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 41, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#7F1D1D';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '400 32px "Sacramento", "Brush Script MT", cursive';
      ctx.fillText('Arbish', cx, cy - 2);

      ctx.font = '600 11px "Outfit", sans-serif';
      ctx.fillText('BITES', cx, cy + 23);
      ctx.restore();
    });
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  sideCupTexCache = tex;
  return tex;
}

export function createArbishCupTexture(anisotropy: number): THREE.CanvasTexture {
  return createArbishSideCupTexture(anisotropy);
}

let sesameBunTexCache: THREE.CanvasTexture | null = null;

/**
 * Glossy golden-amber egg-washed brioche bun texture matching Arbish Classic,
 * Double Smash, and Supreme Smash menu photos (smooth glazed crown + toasted skirt).
 */
export function createSesameBunTexture(anisotropy: number): THREE.CanvasTexture {
  if (sesameBunTexCache) return sesameBunTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Smooth rich brioche gradient from warm caramelized crown to toasted golden rim
  const grad = ctx.createRadialGradient(128, 118, 12, 128, 128, 134);
  grad.addColorStop(0, '#B96420');
  grad.addColorStop(0.45, '#CF7829');
  grad.addColorStop(0.8, '#DE8F3A');
  grad.addColorStop(1, '#EAC07B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle baked micro-pore grain & soft butter-eggwash sheen
  for (let i = 0; i < 950; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle =
      i % 3 === 0 ? 'rgba(138, 62, 14, 0.14)' : 'rgba(255, 224, 168, 0.12)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Soft glossy crown highlight spot
  const sheen = ctx.createRadialGradient(112, 98, 4, 112, 98, 68);
  sheen.addColorStop(0, 'rgba(255, 236, 198, 0.34)');
  sheen.addColorStop(1, 'rgba(255, 236, 198, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 256, 256);

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  sesameBunTexCache = tex;
  return tex;
}

const breadingTexCache = new Map<string, THREE.CanvasTexture>();

export function createCrispyBreadingTexture(
  anisotropy: number,
  variant: 'golden' | 'nashville' | 'popper'
): THREE.CanvasTexture {
  const cached = breadingTexCache.get(variant);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle =
    variant === 'nashville' ? '#8C1D13' : variant === 'popper' ? '#C2741F' : '#D9821E';
  ctx.fillRect(0, 0, 256, 256);

  // Layered flaky crispy panko & spice crumbs
  for (let i = 0; i < 2200; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const w = 2 + Math.random() * 6;
    const h = 2 + Math.random() * 5;
    const r = Math.random();
    if (variant === 'nashville') {
      ctx.fillStyle =
        r < 0.34
          ? 'rgba(68, 10, 6, 0.65)'
          : r < 0.72
            ? 'rgba(185, 28, 28, 0.55)'
            : r < 0.92
              ? 'rgba(234, 88, 12, 0.42)'
              : 'rgba(254, 215, 170, 0.28)';
    } else if (variant === 'popper') {
      ctx.fillStyle =
        r < 0.1
          ? 'rgba(21, 128, 61, 0.6)'
          : r < 0.42
            ? 'rgba(120, 53, 15, 0.52)'
            : r < 0.8
              ? 'rgba(234, 154, 42, 0.5)'
              : 'rgba(254, 240, 138, 0.32)';
    } else {
      ctx.fillStyle =
        r < 0.32
          ? 'rgba(146, 64, 14, 0.52)'
          : r < 0.76
            ? 'rgba(245, 158, 11, 0.48)'
            : 'rgba(254, 243, 199, 0.35)';
    }
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  breadingTexCache.set(variant, tex);
  return tex;
}

let breadingBumpTexCache: THREE.CanvasTexture | null = null;

export function createCrispyBreadingBumpTexture(anisotropy: number): THREE.CanvasTexture {
  if (breadingBumpTexCache) return breadingBumpTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2000; i++) {
    const v = Math.floor(40 + Math.random() * 205);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = configureLinearDataTexture(canvas, anisotropy, 1, 1);
  tex.userData.sharedCached = true;
  breadingBumpTexCache = tex;
  return tex;
}

let oreganoSauceTexCache: THREE.CanvasTexture | null = null;

export function createOreganoSauceTexture(anisotropy: number): THREE.CanvasTexture {
  if (oreganoSauceTexCache) return oreganoSauceTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FDE9A8';
  ctx.fillRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  grad.addColorStop(0, '#FEF6D6');
  grad.addColorStop(1, '#F6D37A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Dried oregano herb flecks
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#14532D' : i % 2 === 0 ? '#365314' : '#713F12';
    ctx.save();
    ctx.translate(Math.random() * 256, Math.random() * 256);
    ctx.rotate(Math.random() * Math.PI);
    ctx.fillRect(-2, -1, 4.5, 2.2);
    ctx.restore();
  }

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  oreganoSauceTexCache = tex;
  return tex;
}

/**
 * Emissive mask for the Arbish Bites exterior facade so "Arbish", "Bites", and
 * "BURGERS AND MORE" glow crisply at night without horizontal distortion.
 */
export function createArbishSignEmissiveTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2628;
  canvas.height = 400;
  const ctx = canvas.getContext('2d')!;

  drawArbishFasciaLogo(ctx, canvas.width, canvas.height, true);
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      drawArbishFasciaLogo(ctx, canvas.width, canvas.height, true);
      tex.needsUpdate = true;
    });
  }
  return tex;
}

export function createSubwayTileTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#191A1E';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 4;
  const tileH = 512 / rows;
  const tileW = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : tileW / 2;
    for (let c = -1; c <= cols; c++) {
      const x = c * tileW + offset;
      const y = r * tileH;
      const shade = 28 + ((r * 7 + c * 13) % 10);
      ctx.fillStyle = `rgb(${shade + 10}, ${shade + 8}, ${shade + 12})`;
      ctx.fillRect(x + 3, y + 3, tileW - 6, tileH - 6);

      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x + 5, y + 5, tileW - 10, 5);
    }
  }

  return configureColorTexture(canvas, anisotropy, 4, 2);
}

/**
 * Glossy White Horizontal Subway Brick Wall Tiles matching the Arbish Bites kitchen photo
 */
export function createWhiteSubwayTileTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Soft light-grey grout mortar lines
  ctx.fillStyle = '#CBD2DA';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 4;
  const tileH = 512 / rows;
  const tileW = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : tileW / 2;
    for (let c = -1; c <= cols; c++) {
      const x = c * tileW + offset;
      const y = r * tileH;
      const shade = 242 + ((r * 7 + c * 11) % 7);
      ctx.fillStyle = `rgb(${shade}, ${shade + 1}, ${Math.min(255, shade + 3)})`;
      ctx.fillRect(x + 2.5, y + 2.5, tileW - 5, tileH - 5);

      // Subtle glossy ceramic bevel highlight along top edge of each brick
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(x + 4, y + 3.5, tileW - 8, 4);
      ctx.fillStyle = 'rgba(148,163,184,0.16)';
      ctx.fillRect(x + 4, y + tileH - 7, tileW - 8, 3);
    }
  }

  return configureColorTexture(canvas, anisotropy, 6, 3);
}

/**
 * Large Rectangular Light Warm-White Marble-Veined Wall Tiles (Cookline Back & Left Walls Photo)
 */
export function createWhiteMarbleWallTileTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#D5D9DF';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 4;
  const cols = 2;
  const tileH = 512 / rows;
  const tileW = 512 / cols;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * tileW;
      const y = r * tileH;
      const base = 244 + ((r * 5 + c * 7) % 6);
      ctx.fillStyle = `rgb(${base}, ${base - 1}, ${base - 4})`;
      ctx.fillRect(x + 2, y + 2, tileW - 4, tileH - 4);

      // Subtle organic marble veins
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 2, y + 2, tileW - 4, tileH - 4);
      ctx.clip();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.6;
      const vx = x + ((r * 67 + c * 91) % (tileW - 40)) + 20;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + ((r * 37) % 40) + 18);
      ctx.bezierCurveTo(
        vx,
        y + tileH * 0.35,
        vx - 28,
        y + tileH * 0.7,
        x + tileW - 10,
        y + tileH - 18
      );
      ctx.stroke();

      ctx.strokeStyle = 'rgba(203, 184, 162, 0.18)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x + tileW * 0.25, y + 4);
      ctx.quadraticCurveTo(x + tileW * 0.55, y + tileH * 0.52, x + tileW * 0.85, y + tileH - 6);
      ctx.stroke();
      ctx.restore();
    }
  }

  return configureColorTexture(canvas, anisotropy, 5, 3);
}

export function createWoodSlatTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3B2B1E';
  ctx.fillRect(0, 0, 512, 512);

  // Sleek warm fluted oak slats matching the Arbish Bites front counter & modern interior
  const slats = 24;
  const slatW = 512 / slats;
  for (let i = 0; i < slats; i++) {
    const x = i * slatW;
    const tone = 165 + ((i * 13) % 22);
    ctx.fillStyle = `rgb(${tone + 18}, ${tone - 14}, ${Math.floor(tone * 0.68)})`;
    ctx.fillRect(x + 2, 0, slatW - 4, 512);

    ctx.fillStyle = 'rgba(255, 240, 215, 0.14)';
    ctx.fillRect(x + 3, 0, 2, 512);
  }

  return configureColorTexture(canvas, anisotropy, 6, 1);
}

export function createNeonScriptSignTexture(
  anisotropy: number,
  text: string,
  colorHex: string,
  isScript = true
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.clearRect(0, 0, 512, 160);
    ctx.save();
    ctx.shadowColor = colorHex;
    ctx.shadowBlur = 22;
    ctx.fillStyle = colorHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = isScript
      ? '400 94px "Sacramento", cursive'
      : '700 44px "Outfit", sans-serif';
    ctx.fillText(text, 256, 82);
    ctx.restore();
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

export function createSidewalkBoardTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#18191D';
  ctx.fillRect(0, 0, 512, 768);

  ctx.strokeStyle = '#E61919';
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, 468, 724);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E61919';
  ctx.font = '400 118px "Sacramento", cursive';
  ctx.fillText('Arbish', 224, 128);

  ctx.save();
  ctx.translate(364, 92);
  ctx.rotate(-0.1);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '400 56px "Sacramento", cursive';
  ctx.fillText('Bites', 0, 0);
  ctx.restore();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 22px "Outfit", sans-serif';
  drawTrackedCenteredText(ctx, 'BURGERS AND MORE', 256, 174, 3);

  ctx.fillStyle = '#27272A';
  ctx.fillRect(60, 206, 392, 3);

  ctx.fillStyle = '#F59E0B';
  ctx.font = '700 28px "Outfit", sans-serif';
  ctx.fillText('AL-NASEEM · MAKKAH', 256, 265);

  ctx.fillStyle = '#F4F4F5';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ARBISH CLASSIC', 256, 360);
  ctx.fillText('DOUBLE SMASH', 256, 415);
  ctx.fillText('CHICKEN STRIPS', 256, 470);
  ctx.fillText('BUCKET FRIES', 256, 525);

  ctx.fillStyle = '#27272A';
  ctx.fillRect(90, 585, 332, 3);

  ctx.fillStyle = '#EF4444';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText('12PM – 3AM', 256, 660);

  return configureColorTexture(canvas, anisotropy);
}

export function createNeonWindowSignTexture(
  anisotropy: number,
  label: string,
  accentColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 256);
  ctx.fillStyle = 'rgba(10, 12, 16, 0.72)';
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 228, 28);
  ctx.fill();

  ctx.save();
  ctx.strokeStyle = accentColor;
  ctx.shadowColor = accentColor;
  ctx.shadowBlur = 22;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(22, 22, 468, 212, 22);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 84px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 130);
  ctx.restore();

  return configureColorTexture(canvas, anisotropy);
}

export function createWallArtTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F4F1EA';
  ctx.fillRect(0, 0, 512, 640);

  ctx.fillStyle = '#1C1D21';
  ctx.fillRect(28, 28, 456, 584);

  // Stylized graphic burger circle badge
  ctx.fillStyle = '#E61919';
  ctx.beginPath();
  ctx.arc(256, 265, 138, 0, Math.PI * 2);
  ctx.fill();

  // Burger silhouette layers in cream/gold
  ctx.fillStyle = '#F4F1EA';
  ctx.beginPath();
  ctx.arc(256, 232, 82, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(166, 245, 180, 18);

  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(162, 268, 188, 14);

  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.roundRect(168, 287, 176, 28, 12);
  ctx.fill();

  ctx.fillStyle = '#F4F1EA';
  ctx.beginPath();
  ctx.roundRect(174, 322, 164, 28, [4, 4, 16, 16]);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 38px "Outfit", sans-serif';
  ctx.fillText('DOUBLE SMASH', 256, 485);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('MAKKAH · AL-NASEEM', 256, 535);

  return configureColorTexture(canvas, anisotropy);
}

export function createArcadeScreenTexture(anisotropy: number, title: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090D16';
  ctx.fillRect(0, 0, 256, 320);

  // Retro scanlines & grid
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 320; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 232, 296);

  ctx.fillStyle = accent;
  ctx.font = '800 30px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 72);

  // Pixel burger / star graphic
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(72, 120, 112, 22);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(68, 148, 120, 12);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(72, 166, 112, 20);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(76, 192, 104, 18);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('PRESS START', 128, 268);

  return configureColorTexture(canvas, anisotropy);
}

export function createLoftNeonTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#141519';
    ctx.fillRect(0, 0, 1024, 320);

    ctx.strokeStyle = '#27272A';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 1004, 300);

    ctx.save();
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#FF2B2B';
    ctx.font = '400 165px "Sacramento", cursive';
    ctx.textAlign = 'center';
    ctx.fillText('Arbish', 360, 205);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = '#F59E0B';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#FBBF24';
    ctx.font = '700 64px "Outfit", sans-serif';
    ctx.fillText('LOUNGE', 725, 195);
    ctx.restore();
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

function configureLinearDataTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const { canvas: targetCanvas } = createScaledCanvasCopy(canvas);
  const tex = new THREE.CanvasTexture(targetCanvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a linear tangent-space normal map using a 3x3 Sobel gradient over a grayscale height canvas.
 */
export function createNormalMapFromHeightCanvas(
  heightCanvas: HTMLCanvasElement,
  anisotropy: number,
  strength = 2.0,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const { canvas: srcCanvas } = createScaledCanvasCopy(heightCanvas);
  const w = srcCanvas.width;
  const h = srcCanvas.height;
  const sCtx = srcCanvas.getContext('2d')!;
  const srcData = sCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const oCtx = outCanvas.getContext('2d')!;
  const outImg = oCtx.createImageData(w, h);
  const out = outImg.data;

  const sample = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return srcData[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * w + x) * 4;
      out[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  oCtx.putImageData(outImg, 0, 0);
  const tex = new THREE.CanvasTexture(outCanvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createEveningSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#070B14');
  grad.addColorStop(0.32, '#0E1729');
  grad.addColorStop(0.48, '#1B2238');
  grad.addColorStop(0.55, '#312333');
  grad.addColorStop(0.62, '#1C1B26');
  grad.addColorStop(1.0, '#0C0E14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle Makkah night stars in upper hemisphere
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 215;
    const alpha = 0.15 + Math.random() * 0.55;
    const r = Math.random() < 0.85 ? 1 : 1.6;
    ctx.fillStyle = `rgba(235, 242, 255, ${alpha})`;
    ctx.fillRect(x, y, r, r);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createAsphaltPuddleTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;

  cCtx.fillStyle = '#181B21';
  cCtx.fillRect(0, 0, 512, 512);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  rCtx.fillStyle = '#BEBEBE';
  rCtx.fillRect(0, 0, 512, 512);

  // Subtle worn longitudinal tire-lane tracks for realistic GTA-style street patina
  [128, 384].forEach((laneY) => {
    const wear = cCtx.createLinearGradient(0, laneY - 38, 0, laneY + 38);
    wear.addColorStop(0, 'rgba(0,0,0,0)');
    wear.addColorStop(0.5, 'rgba(8,10,14,0.28)');
    wear.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = wear;
    cCtx.fillRect(0, laneY - 38, 512, 76);

    const rWear = rCtx.createLinearGradient(0, laneY - 34, 0, laneY + 34);
    rWear.addColorStop(0, 'rgba(140,140,140,0)');
    rWear.addColorStop(0.5, 'rgba(92,92,92,0.55)');
    rWear.addColorStop(1, 'rgba(140,140,140,0)');
    rCtx.fillStyle = rWear;
    rCtx.fillRect(0, laneY - 34, 512, 68);
  });

  // Sharp mineral aggregate grit + quartz glint
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 20 + Math.floor(Math.random() * 34);
    cCtx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`;
    cCtx.fillRect(x, y, 2, 2);

    const bv = 86 + Math.floor(Math.random() * 96);
    bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Glossy rainwater puddle patches (smooth & dark so headlights/streetlamps reflect realistically)
  const puddles: Array<[number, number, number, number]> = [
    [130, 140, 88, 54],
    [370, 260, 105, 62],
    [210, 400, 92, 46],
    [415, 95, 72, 44],
  ];
  puddles.forEach(([px, py, rx, ry]) => {
    const rg = rCtx.createRadialGradient(px, py, 8, px, py, Math.max(rx, ry));
    rg.addColorStop(0, '#0C0C0C');
    rg.addColorStop(0.68, '#222222');
    rg.addColorStop(1, 'rgba(200,200,200,0)');
    rCtx.save();
    rCtx.translate(px, py);
    rCtx.scale(1, ry / rx);
    rCtx.translate(-px, -py);
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(px, py, rx, 0, Math.PI * 2);
    rCtx.fill();
    rCtx.restore();

    cCtx.save();
    cCtx.translate(px, py);
    cCtx.scale(1, ry / rx);
    cCtx.translate(-px, -py);
    cCtx.fillStyle = 'rgba(8, 11, 17, 0.46)';
    cCtx.beginPath();
    cCtx.arc(px, py, rx * 0.85, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.restore();

    // Flatten bump inside puddle for mirror-smooth water surface
    bCtx.save();
    bCtx.translate(px, py);
    bCtx.scale(1, ry / rx);
    bCtx.translate(-px, -py);
    bCtx.fillStyle = 'rgba(128,128,128,0.92)';
    bCtx.beginPath();
    bCtx.arc(px, py, rx * 0.78, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.restore();
  });

  return {
    map: configureColorTexture(colorCanvas, anisotropy, 9, 5),
    bumpMap: configureLinearDataTexture(bumpCanvas, anisotropy, 9, 5),
    normalMap: createNormalMapFromHeightCanvas(bumpCanvas, anisotropy, 2.2, 9, 5),
    roughnessMap: configureLinearDataTexture(roughCanvas, anisotropy, 9, 5),
  };
}

export function createSidewalkConcreteTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d')!;

  // Sleek dark polished charcoal plaza stone pavers matching the Makkah exterior photo
  cCtx.fillStyle = '#25272E';
  cCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, 512, 512);
  rCtx.fillStyle = '#5C5C5C';
  rCtx.fillRect(0, 0, 512, 512);

  // Large square stone tile variations
  const step = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const shade = 34 + ((x * 7 + y * 13) % 8);
      cCtx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 6})`;
      cCtx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);
    }
  }

  // Subtle natural stone grain
  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const dark = Math.random() < 0.55;
    cCtx.fillStyle = dark ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.04)';
    cCtx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = dark ? '#7E7E7E' : '#969696';
    bCtx.fillRect(x, y, 2, 2);
  }

  // Crisp subtle tile grout joints
  cCtx.strokeStyle = '#181A1F';
  cCtx.lineWidth = 3;
  bCtx.strokeStyle = '#484848';
  bCtx.lineWidth = 4;
  for (let i = 0; i <= 4; i++) {
    const p = i * step;
    cCtx.beginPath();
    cCtx.moveTo(p, 0);
    cCtx.lineTo(p, 512);
    cCtx.moveTo(0, p);
    cCtx.lineTo(512, p);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(p, 0);
    bCtx.lineTo(p, 512);
    bCtx.moveTo(0, p);
    bCtx.lineTo(512, p);
    bCtx.stroke();
  }

  return {
    map: configureColorTexture(colorCanvas, anisotropy, 9, 2),
    bumpMap: configureLinearDataTexture(bumpCanvas, anisotropy, 9, 2),
    normalMap: createNormalMapFromHeightCanvas(bumpCanvas, anisotropy, 1.85, 9, 2),
    roughnessMap: configureLinearDataTexture(roughCanvas, anisotropy, 9, 2),
  };
}

export function createStuccoBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 6000; i++) {
    const v = 105 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  return configureLinearDataTexture(canvas, anisotropy, 6, 3);
}

export function createBrushedMetalTextures(anisotropy: number): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 256;
  bCanvas.height = 256;
  const bCtx = bCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = 256;
  rCanvas.height = 256;
  const rCtx = rCanvas.getContext('2d')!;

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  rCtx.fillStyle = '#505050';
  rCtx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const b = 114 + Math.floor(Math.random() * 28);
    bCtx.fillStyle = `rgb(${b},${b},${b})`;
    bCtx.fillRect(0, y, 256, 1);

    const r = 58 + Math.floor(Math.random() * 34);
    rCtx.fillStyle = `rgb(${r},${r},${r})`;
    rCtx.fillRect(0, y, 256, 1);
  }

  return {
    bumpMap: configureLinearDataTexture(bCanvas, anisotropy, 2, 2),
    roughnessMap: configureLinearDataTexture(rCanvas, anisotropy, 2, 2),
  };
}

export function createSubwayBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Recessed mortar joints (#303030), raised glazed ceramic faces (#D8D8D8)
  ctx.fillStyle = '#303030';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 4;
  const tileH = 512 / rows;
  const tileW = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : tileW / 2;
    for (let c = -1; c <= cols; c++) {
      const x = c * tileW + offset;
      const y = r * tileH;
      ctx.fillStyle = '#DCDCDC';
      ctx.fillRect(x + 4, y + 4, tileW - 8, tileH - 8);
    }
  }
  return configureLinearDataTexture(canvas, anisotropy, 4, 2);
}

export function createWoodPlankTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const cCanvas = document.createElement('canvas');
  cCanvas.width = 512;
  cCanvas.height = 512;
  const cCtx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = 512;
  bCanvas.height = 512;
  const bCtx = bCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = 512;
  rCanvas.height = 512;
  const rCtx = rCanvas.getContext('2d')!;

  cCtx.fillStyle = '#241812';
  cCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#404040';
  bCtx.fillRect(0, 0, 512, 512);
  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const plankH = 512 / rows;
  for (let row = 0; row < rows; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      const tone = 82 + ((row * 17 + col * 31) % 28);
      cCtx.fillStyle = `rgb(${tone + 38}, ${tone + 6}, ${Math.floor(tone * 0.52)})`;
      cCtx.fillRect(x + 2, y + 2, 252, plankH - 4);

      bCtx.fillStyle = '#B8B8B8';
      bCtx.fillRect(x + 2, y + 2, 252, plankH - 4);

      const rv = 95 + ((row * 11 + col * 7) % 30);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 2, y + 2, 252, plankH - 4);

      // Wood grain streaks
      for (let g = 0; g < 10; g++) {
        const gy = y + 5 + g * 5.5;
        cCtx.fillStyle = g % 2 === 0 ? 'rgba(40,18,6,0.16)' : 'rgba(255,215,170,0.06)';
        cCtx.fillRect(x + 4, gy, 248, 2);
        bCtx.fillStyle = g % 2 === 0 ? '#989898' : '#C8C8C8';
        bCtx.fillRect(x + 4, gy, 248, 1.5);
      }
    }
  }

  return {
    map: configureColorTexture(cCanvas, anisotropy, 4, 4),
    bumpMap: configureLinearDataTexture(bCanvas, anisotropy, 4, 4),
    normalMap: createNormalMapFromHeightCanvas(bCanvas, anisotropy, 1.6, 4, 4),
    roughnessMap: configureLinearDataTexture(rCanvas, anisotropy, 4, 4),
  };
}

export function createSecondFloorTileTextures(
  anisotropy: number,
  repeatX = 5,
  repeatY = 5
): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const cCanvas = document.createElement('canvas');
  cCanvas.width = 512;
  cCanvas.height = 512;
  const ctx = cCanvas.getContext('2d')!;

  const hCanvas = document.createElement('canvas');
  hCanvas.width = 512;
  hCanvas.height = 512;
  const hCtx = hCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = 512;
  rCanvas.height = 512;
  const rCtx = rCanvas.getContext('2d')!;

  // Warm taupe-greige porcelain tile palette matching the reference photo
  ctx.fillStyle = '#B8A798';
  ctx.fillRect(0, 0, 512, 512);
  hCtx.fillStyle = '#DADADA';
  hCtx.fillRect(0, 0, 512, 512);
  rCtx.fillStyle = '#747474';
  rCtx.fillRect(0, 0, 512, 512);

  // 2x2 large-format square porcelain slabs per texture repeat
  const step = 256;
  const tileTones = [
    ['#BBA99A', '#B6A596'],
    ['#B4A394', '#B9A899'],
  ];

  // Deterministic pseudo-random helper so both segments share identical clean grain
  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const tx = col * step;
      const ty = row * step;
      ctx.fillStyle = tileTones[row][col];
      ctx.fillRect(tx, ty, step, step);

      // Soft taupe stone cloudy mottling within each tile
      for (let c = 0; c < 8; c++) {
        const cx = tx + 24 + nextRand() * (step - 48);
        const cy = ty + 24 + nextRand() * (step - 48);
        const rad = 44 + nextRand() * 64;
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        if (c % 2 === 0) {
          grad.addColorStop(0, 'rgba(138, 121, 108, 0.08)');
          grad.addColorStop(1, 'rgba(138, 121, 108, 0)');
        } else {
          grad.addColorStop(0, 'rgba(222, 208, 194, 0.07)');
          grad.addColorStop(1, 'rgba(222, 208, 194, 0)');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(tx, ty, step, step);
      }

      // Subtle diagonal stippled stoneware flecks matching the ceramic tile texture
      for (let band = -step; band < step * 2; band += 28) {
        for (let d = 0; d < step; d += 10) {
          const px = tx + d;
          const py = ty + ((band + d * 0.62 + step * 4) % step);
          const toneFlip = (Math.floor(d / 10) + Math.floor(band / 28)) % 3;
          ctx.fillStyle =
            toneFlip === 0
              ? 'rgba(224, 211, 198, 0.14)'
              : toneFlip === 1
                ? 'rgba(132, 117, 104, 0.11)'
                : 'rgba(198, 182, 168, 0.08)';
          ctx.fillRect(px, py, 4.5, 3);
        }
      }

      // Gentle satin roughness & height micro-variation
      for (let i = 0; i < 65; i++) {
        const px = tx + 4 + nextRand() * (step - 8);
        const py = ty + 4 + nextRand() * (step - 8);
        hCtx.fillStyle = i % 2 === 0 ? '#D4D4D4' : '#DEDEDE';
        hCtx.fillRect(px, py, 2, 2);
        const rv = 102 + Math.floor(nextRand() * 24);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(px, py, 8, 8);
      }
    }
  }

  // Thin crisp dark charcoal-taupe hairline grout joints wrapping cleanly across repeat edges
  ctx.strokeStyle = '#473D35';
  ctx.lineWidth = 2.6;
  hCtx.strokeStyle = '#6A6A6A';
  hCtx.lineWidth = 3.2;
  rCtx.strokeStyle = '#D4D4D4';
  rCtx.lineWidth = 3.2;

  [0, 256, 512].forEach((pos) => {
    [ctx, hCtx, rCtx].forEach((target) => {
      target.beginPath();
      target.moveTo(pos, 0);
      target.lineTo(pos, 512);
      target.moveTo(0, pos);
      target.lineTo(512, pos);
      target.stroke();
    });
  });

  return {
    map: configureColorTexture(cCanvas, anisotropy, repeatX, repeatY),
    normalMap: createNormalMapFromHeightCanvas(hCanvas, anisotropy, 1.2, repeatX, repeatY),
    roughnessMap: configureLinearDataTexture(rCanvas, anisotropy, repeatX, repeatY),
  };
}

export function createLeatherBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 4200; i++) {
    const v = 100 + Math.floor(Math.random() * 55);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  return configureLinearDataTexture(canvas, anisotropy, 3, 3);
}

const beefPattyTexCache = new Map<string, THREE.CanvasTexture>();

export function createBeefPattyTexture(
  anisotropy: number,
  state: 'raw' | 'cooked' | 'burnt'
): THREE.CanvasTexture {
  const cached = beefPattyTexCache.get(state);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = state === 'raw' ? '#B94341' : state === 'cooked' ? '#4F2813' : '#181514';
  ctx.fillRect(0, 0, 256, 256);

  // Marbling, seasoning & crispy smash-burger crust detail
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    if (state === 'raw') {
      const r = Math.random();
      ctx.fillStyle =
        r < 0.24
          ? 'rgba(255,228,224,0.5)'
          : r < 0.3
            ? 'rgba(25,20,18,0.55)'
            : 'rgba(128,24,24,0.32)';
    } else if (state === 'cooked') {
      const r = Math.random();
      ctx.fillStyle =
        r < 0.32
          ? 'rgba(24,10,4,0.55)'
          : r < 0.72
            ? 'rgba(138,74,30,0.42)'
            : 'rgba(212,135,58,0.28)';
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
    }
    ctx.fillRect(x, y, 3, 3);
  }

  // Caramelized golden-brown lacy edge & smash sear marks on cooked patty
  if (state === 'cooked') {
    const grad = ctx.createRadialGradient(128, 128, 72, 128, 128, 128);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.75, 'rgba(42,16,5,0.25)');
    grad.addColorStop(1, 'rgba(20,7,2,0.75)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(22, 8, 2, 0.62)';
    ctx.lineWidth = 9;
    for (let y = 38; y < 225; y += 42) {
      ctx.beginPath();
      ctx.moveTo(18, y);
      ctx.lineTo(238, y + 10);
      ctx.stroke();
    }
  }

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  beefPattyTexCache.set(state, tex);
  return tex;
}

export function createRightDoorMakkahDecalTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(215, 232, 245, 0.1)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Makkah Arabic & English branch badge
  ctx.textAlign = 'center';
  ctx.fillStyle = '#141517';
  ctx.font = '700 36px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('أربش بايتس · مكة', 256, 200);

  ctx.font = '700 24px "Outfit", sans-serif';
  ctx.fillText('MAKKAH · AL-NASEEM', 256, 246);

  // Delivery App Pickup Badges (HungerStation & Jahez)
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.roundRect(106, 360, 300, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.font = '800 24px "Outfit", sans-serif';
  ctx.fillText('HUNGERSTATION PICKUP', 256, 396);

  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.roundRect(106, 434, 300, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px "Outfit", sans-serif';
  ctx.fillText('JAHEZ · ARBISH APP', 256, 470);

  return configureColorTexture(canvas, anisotropy);
}

export function createStorageSignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181A1F';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#E61919';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F4F4F5';
  ctx.font = '800 38px "Outfit", sans-serif';
  ctx.fillText('STORAGE & WALK-IN', 256, 74);

  ctx.fillStyle = '#9CA3AF';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('DRY GOODS · -18°C FREEZER', 256, 118);

  return configureColorTexture(canvas, anisotropy);
}

export function createCrateLabelTexture(
  anisotropy: number,
  title: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#A6835B';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#735638';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 148);

  ctx.fillStyle = accent;
  ctx.fillRect(18, 22, 220, 42);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px "Outfit", sans-serif';
  ctx.fillText('ARBISH MAKKAH', 128, 50);

  ctx.fillStyle = '#291D12';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(title, 128, 112);

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Custom white parchment tray liner printed with tiled diagonal red cursive "Arbish" logos,
 * matching the stainless steel serving trays at Arbish Bites Makkah.
 */
export function createArbishTrayPaperTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#FAF8F5';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = 'rgba(220, 38, 38, 0.78)';
    ctx.font = '400 34px "Sacramento", "Brush Script MT", cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 5; col++) {
        const x = col * 116 + (row % 2 === 0 ? 40 : -18);
        const y = row * 88 + 38;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.26);
        ctx.fillText('Arbish', 0, 0);
        ctx.restore();
      }
    }
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

const arbishBowlTexCache = new Map<string, THREE.CanvasTexture>();

/**
 * Kraft paper loaded-fries bowl wrap matching the real menu bowls:
 * - 'nashville': kraft paper with "ARBISH · Taste so good"
 * - 'arbish': kraft paper with circular cream Arbish script sticker badge
 * - 'brisket': clean textured kraft paper bowl
 */
export function createArbishBowlTexture(
  anisotropy: number,
  variant: 'nashville' | 'arbish' | 'brisket' = 'nashville'
): THREE.CanvasTexture {
  const cached = arbishBowlTexCache.get(variant);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#C7925B');
    grad.addColorStop(0.18, '#B8824D');
    grad.addColorStop(1, '#A67241');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle kraft cardboard fiber speckles
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(84, 48, 18, 0.14)' : 'rgba(245, 206, 158, 0.1)';
      ctx.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
    }

    // Rolled top kraft lip
    ctx.fillStyle = '#D6A46E';
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillStyle = 'rgba(72, 40, 14, 0.25)';
    ctx.fillRect(0, 22, 512, 5);

    if (variant === 'nashville') {
      [128, 384].forEach((cx) => {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1C140F';
        ctx.font = '800 32px "Outfit", sans-serif';
        ctx.fillText('ARBISH', cx, 124);
        ctx.font = '400 28px "Sacramento", "Brush Script MT", cursive';
        ctx.fillText('Taste so good', cx, 160);
      });
    } else if (variant === 'arbish') {
      [128, 384].forEach((cx) => {
        const cy = 142;
        ctx.save();
        ctx.fillStyle = '#F5EFE6';
        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(120, 53, 15, 0.35)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = '#881337';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '400 30px "Sacramento", "Brush Script MT", cursive';
        ctx.fillText('Arbish', cx, cy + 2);
        ctx.restore();
      });
    }
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  arbishBowlTexCache.set(variant, tex);
  return tex;
}

export function createCounterPerforatedMeshTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#14171D';
  ctx.fillRect(0, 0, 256, 256);

  ctx.globalCompositeOperation = 'destination-out';
  const spacing = 16;
  const r = 5.2;
  for (let row = 0; row < 256 / spacing; row++) {
    const offset = row % 2 === 0 ? 0 : spacing * 0.5;
    for (let col = -1; col <= 256 / spacing + 1; col++) {
      ctx.beginPath();
      ctx.arc(col * spacing + offset, row * spacing + spacing * 0.5, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';

  const tex = configureColorTexture(canvas, anisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 2.6);
  return tex;
}

/**
 * Bright white backlit digital TV menu screens mounted above the Arbish Bites counter pass.
 */
export function createCounterTvScreenTexture(
  anisotropy: number,
  variant: 'left' | 'right' | 'screen1' | 'screen2' | 'screen3' | 'screen4'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d')!;

  const drawSingleScreen = (
    titleLine1: string,
    titleLine2: string,
    titleAr: string,
    subNote: string | null,
    price: string,
    kind: 'strips' | 'fries' | 'classic' | 'supreme'
  ) => {
    // Crisp bright white lightbox background
    const bg = ctx.createLinearGradient(0, 0, 512, 288);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(1, '#F1F5F9');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 288);

    // Subtle soft studio rim around edge
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 284);

    // Top-left mini "Arbish" crest mark
    ctx.fillStyle = '#334155';
    ctx.textAlign = 'left';
    ctx.font = '400 24px "Sacramento", "Brush Script MT", cursive';
    ctx.fillText('Arbish', 30, 52);

    // Bold dark menu title
    ctx.fillStyle = '#1E293B';
    ctx.font = '800 32px "Outfit", sans-serif';
    ctx.fillText(titleLine1, 28, 92);
    if (titleLine2) {
      ctx.fillText(titleLine2, 28, 126);
    }

    const arY = titleLine2 ? 156 : 124;
    ctx.fillStyle = '#475569';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(titleAr, 28, arY);

    if (subNote) {
      ctx.fillStyle = '#64748B';
      ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(subNote, 28, arY + 22);
    }

    // Price in SAR
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 44px "JetBrains Mono", monospace';
    ctx.fillText(price, 28, 248);
    ctx.font = '700 15px "Outfit", sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText('SAR', 92, 248);

    // Food illustration on the right half
    const cx = 368;
    const cy = 152;

    // Soft warm drop shadow under food
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 78, 96, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    if (kind === 'strips') {
      // Dark rounded-rectangle platter with golden crispy chicken strips, fries & orange sauce cup
      ctx.fillStyle = '#18181B';
      ctx.beginPath();
      ctx.roundRect(cx - 102, cy + 16, 204, 64, 22);
      ctx.fill();
      ctx.strokeStyle = '#3F3F46';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Left fries pile
      ctx.fillStyle = '#FACC15';
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.translate(cx - 72 + i * 7, cy + 18);
        ctx.rotate(-0.2 + i * 0.08);
        ctx.fillRect(-4, -26, 8, 42);
        ctx.restore();
      }
      // Small black dipping cup of orange sauce
      ctx.fillStyle = '#09090B';
      ctx.beginPath();
      ctx.ellipse(cx - 10, cy + 12, 18, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FB923C';
      ctx.beginPath();
      ctx.ellipse(cx - 10, cy + 10, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      // 4 diagonal golden crispy chicken strips
      [-8, 16, 40, 64].forEach((ox, idx) => {
        ctx.save();
        ctx.translate(cx + ox, cy + 28 + (idx % 2) * 3);
        ctx.rotate(-0.28);
        ctx.fillStyle = '#B45309';
        ctx.beginPath();
        ctx.roundRect(-13, -34, 26, 62, 12);
        ctx.fill();
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.roundRect(-9, -28, 16, 48, 8);
        ctx.fill();
        ctx.restore();
      });
    } else if (kind === 'fries') {
      // Brown kraft bowl ("ARBISH Taste so good") with Nashville chicken, cheese drizzle & jalapeños
      ctx.fillStyle = '#B8824D';
      ctx.beginPath();
      ctx.moveTo(cx - 76, cy + 16);
      ctx.lineTo(cx + 76, cy + 16);
      ctx.lineTo(cx + 56, cy + 76);
      ctx.lineTo(cx - 56, cy + 76);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1C140F';
      ctx.font = '800 14px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ARBISH', cx, cy + 48);
      ctx.font = '400 13px "Sacramento", cursive';
      ctx.fillText('Taste so good', cx, cy + 62);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#FACC15';
      for (let i = -3; i <= 3; i++) {
        ctx.save();
        ctx.translate(cx + i * 16, cy + 4);
        ctx.rotate(i * 0.12);
        ctx.fillRect(-6, -24, 11, 36);
        ctx.restore();
      }
      ctx.fillStyle = '#B91C1C';
      [[-24, 0], [0, -8], [26, 2], [-10, 10]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 16, 11, 0.2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx - 54, cy + 4);
      ctx.quadraticCurveTo(cx - 12, cy - 18, cx + 22, cy + 4);
      ctx.quadraticCurveTo(cx + 44, cy + 18, cx + 56, cy - 4);
      ctx.stroke();
      ctx.fillStyle = '#16A34A';
      [[-18, -12], [18, -10]].forEach(([jx, jy]) => {
        ctx.beginPath();
        ctx.arc(cx + jx, cy + jy, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      const isSupreme = kind === 'supreme';
      // Toasted brioche bottom bun
      ctx.fillStyle = '#D9822B';
      ctx.beginPath();
      ctx.roundRect(cx - 84, cy + 36, 168, 30, 14);
      ctx.fill();
      // First seared patty + draped cheese
      ctx.fillStyle = '#451A03';
      ctx.beginPath();
      ctx.roundRect(cx - 88, cy + 16, 176, 22, 10);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(cx - 80, cy + 16);
      ctx.lineTo(cx + 80, cy + 16);
      ctx.lineTo(cx + 62, cy + 34);
      ctx.lineTo(cx - 40, cy + 28);
      ctx.closePath();
      ctx.fill();
      if (isSupreme) {
        // Second patty + top cheddar + creamy oregano sauce
        ctx.fillStyle = '#572207';
        ctx.beginPath();
        ctx.roundRect(cx - 86, cy - 6, 172, 22, 10);
        ctx.fill();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.moveTo(cx - 78, cy - 6);
        ctx.lineTo(cx + 78, cy - 6);
        ctx.lineTo(cx + 28, cy + 14);
        ctx.lineTo(cx - 64, cy + 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 8, 76, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Lush frilly green lettuce on Arbish Classic
        ctx.fillStyle = '#22C55E';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 10, 92, 15, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Glossy smooth golden brioche dome bun (no sesame seeds, matching menu)
      const bunTopY = isSupreme ? cy - 8 : cy + 2;
      const bunGrad = ctx.createLinearGradient(cx, bunTopY - 62, cx, bunTopY);
      bunGrad.addColorStop(0, '#B96420');
      bunGrad.addColorStop(0.65, '#DE8F3A');
      bunGrad.addColorStop(1, '#EAC07B');
      ctx.fillStyle = bunGrad;
      ctx.beginPath();
      ctx.ellipse(cx, bunTopY, 82, 54, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      // Soft glossy highlight sheen on brioche crown
      ctx.fillStyle = 'rgba(255, 240, 210, 0.35)';
      ctx.beginPath();
      ctx.ellipse(cx - 18, bunTopY - 30, 32, 12, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  if (variant === 'screen1') {
    drawSingleScreen('CHICKEN', 'STRIPS', 'تشيكن ستربس', null, '25', 'strips');
  } else if (variant === 'screen2' || variant === 'right') {
    drawSingleScreen('NASHVILLE', 'FRIES', 'ناشفيل فرايز', null, '21', 'fries');
  } else if (variant === 'screen3' || variant === 'left') {
    drawSingleScreen('ARBISH', 'CLASSIC', 'أربيش كلاسيك', null, '23', 'classic');
  } else {
    drawSingleScreen(
      'SUPREME',
      'SMASH',
      'سوبريم سماش',
      '- First Anniversary Edition -',
      '24',
      'supreme'
    );
  }

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Circular double-sided projecting lightbox blade sign:
 * white glowing rim, crimson face, white line-art burger icon & "Arbish" script.
 */
export function createArbishBladeSignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.clearRect(0, 0, 512, 512);

    // Outer backlit white acrylic ring
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(256, 256, 254, 0, Math.PI * 2);
    ctx.fill();

    // Inner crimson circle
    ctx.fillStyle = '#E11D24';
    ctx.beginPath();
    ctx.arc(256, 256, 224, 0, Math.PI * 2);
    ctx.fill();

    // Crisp white line-art burger icon centered inside upper circle
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Top seeded dome bun outline
    ctx.beginPath();
    ctx.moveTo(154, 186);
    ctx.lineTo(358, 186);
    ctx.bezierCurveTo(358, 112, 154, 112, 154, 186);
    ctx.closePath();
    ctx.stroke();

    // Sesame seed dots inside top bun
    [
      [212, 148],
      [256, 139],
      [298, 150],
      [188, 166],
      [238, 164],
      [278, 166],
      [322, 167],
    ].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Wavy lettuce / sauce ribbon
    ctx.beginPath();
    const waveStart = 142;
    const waveEnd = 370;
    for (let x = waveStart; x <= waveEnd; x += 4) {
      const t = (x - waveStart) / (waveEnd - waveStart);
      const y = 212 + Math.sin(t * Math.PI * 6) * 7.5;
      if (x === waveStart) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Smash patty rounded slab
    ctx.beginPath();
    ctx.roundRect(150, 232, 212, 28, 14);
    ctx.stroke();

    // Bottom bun rounded base
    ctx.beginPath();
    ctx.roundRect(156, 273, 200, 32, 14);
    ctx.stroke();

    // Bold white "Arbish" + upper-right "Bites" + "BURGERS AND MORE" centered below burger
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '400 76px "Sacramento", "Brush Script MT", cursive';
    ctx.fillText('Arbish', 230, 368);
    ctx.save();
    ctx.translate(340, 336);
    ctx.rotate(-0.1);
    ctx.font = '400 36px "Sacramento", "Brush Script MT", cursive';
    ctx.fillText('Bites', 0, 0);
    ctx.restore();
    ctx.font = '700 18px "Outfit", "Plus Jakarta Sans", sans-serif';
    drawTrackedCenteredText(ctx, 'BURGERS AND MORE', 256, 408, 2.5);
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Warm stone-grey concrete plaster slab wall texture for the downstairs lobby walls.
 */
export function createLobbyConcreteWallTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#C9C4BC';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1800; i++) {
    const px = (i * 73) % 512;
    const py = (i * 137) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(60,55,48,0.045)';
    ctx.fillRect(px, py, 6, 4);
  }

  // Subtle architectural concrete slab panel seams
  ctx.strokeStyle = 'rgba(72, 68, 62, 0.55)';
  ctx.lineWidth = 2.5;
  [128, 256, 384].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  });
  [170, 340].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  });

  return configureColorTexture(canvas, anisotropy, 2.5, 2);
}

/**
 * Arbish Bites concrete feature wall mural: "Have a Burger and be Happy"
 * Crimson painted cursive words + glowing warm-orange neon "Burger" on transparent backdrop.
 */
export function createHappyBurgerMuralTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 640;
  const cCtx = colorCanvas.getContext('2d')!;

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 512;
  glowCanvas.height = 640;
  const gCtx = glowCanvas.getContext('2d')!;

  const draw = () => {
    // Transparent backdrop so lettering & neon sit flush on the concrete slab wall
    cCtx.clearRect(0, 0, 512, 640);

    // Clear emissive map to black
    gCtx.fillStyle = '#000000';
    gCtx.fillRect(0, 0, 512, 640);

    // 2. Crimson cursive painted lines ("Have", "a", "and", "be", "Happy")
    const drawCrimson = (text: string, x: number, y: number, size: number) => {
      cCtx.save();
      cCtx.textAlign = 'center';
      cCtx.textBaseline = 'middle';
      cCtx.fillStyle = '#9E1B24';
      cCtx.font = `400 ${size}px "Sacramento", "Brush Script MT", cursive`;
      cCtx.fillText(text, x, y);
      cCtx.restore();
    };

    drawCrimson('Have', 268, 92, 108);
    drawCrimson('a', 268, 168, 90);
    drawCrimson('and', 264, 348, 102);
    drawCrimson('be', 268, 434, 98);
    drawCrimson('Happy', 256, 542, 148);

    // 3. Glowing warm-orange neon script "Burger" on both color & emissive maps
    [cCtx, gCtx].forEach((ctx, isGlow) => {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '400 132px "Sacramento", "Brush Script MT", cursive';
      ctx.shadowColor = '#FB923C';
      ctx.shadowBlur = isGlow ? 28 : 22;
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 8;
      ctx.strokeText('Burger', 256, 254);
      ctx.fillStyle = '#FFE8CC';
      ctx.fillText('Burger', 256, 254);
      ctx.restore();
    });
  };

  draw();
  const map = configureColorTexture(colorCanvas, anisotropy);
  const emissiveMap = configureColorTexture(glowCanvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      map.needsUpdate = true;
      emissiveMap.needsUpdate = true;
    });
  }
  return { map, emissiveMap };
}

/**
 * Dark matte concrete plaster wall texture for the 2nd-floor Arbish Bites lounge.
 */
export function createLoungeConcreteWallTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6E6A6D';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle repeating concrete plaster speckle & mottled tone
  for (let i = 0; i < 3200; i++) {
    const px = (i * 97) % 512;
    const py = (i * 151) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(px, py, 6, 4);
  }

  // Soft concrete trowel clouds
  for (let i = 0; i < 18; i++) {
    const cx = (i * 173) % 512;
    const cy = (i * 229) % 512;
    const rad = 45 + (i % 4) * 24;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.045)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  return configureColorTexture(canvas, anisotropy, 4, 2);
}

/**
 * 2nd Floor Arbish Bites lounge wall mural:
 * Minimalist black line-art burger icon above glowing crimson-orange neon "Goods Burgers Takes Time"
 * rendered with transparent backdrop so it mounts directly onto the dark concrete lounge wall.
 */
export function createGoodsBurgersMuralTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 768;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext('2d')!;

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 768;
  glowCanvas.height = 512;
  const gCtx = glowCanvas.getContext('2d')!;

  const draw = () => {
    // Transparent color canvas so burger icon & neon sit flush on the concrete wall
    cCtx.clearRect(0, 0, 768, 512);

    // Clear emissive map
    gCtx.fillStyle = '#000000';
    gCtx.fillRect(0, 0, 768, 512);

    // Centered matte-black burger outline emblem (matching photo above the neon text)
    cCtx.save();
    cCtx.strokeStyle = '#111113';
    cCtx.lineWidth = 8;
    cCtx.lineCap = 'round';
    cCtx.lineJoin = 'round';

    const bx = 384;
    // Top bun arch
    cCtx.beginPath();
    cCtx.moveTo(bx - 74, 152);
    cCtx.lineTo(bx + 74, 152);
    cCtx.bezierCurveTo(bx + 74, 82, bx - 74, 82, bx - 74, 152);
    cCtx.closePath();
    cCtx.stroke();

    // Wavy sauce/lettuce ribbon
    cCtx.beginPath();
    for (let x = bx - 84; x <= bx + 84; x += 3) {
      const t = (x - (bx - 84)) / 168;
      const y = 176 + Math.sin(t * Math.PI * 6) * 6;
      if (x === bx - 84) cCtx.moveTo(x, y);
      else cCtx.lineTo(x, y);
    }
    cCtx.stroke();

    // Patty slab
    cCtx.beginPath();
    cCtx.roundRect(bx - 78, 194, 156, 22, 11);
    cCtx.stroke();

    // Bottom bun
    cCtx.beginPath();
    cCtx.roundRect(bx - 72, 226, 144, 24, 12);
    cCtx.stroke();
    cCtx.restore();

    // Glowing Red-Orange Neon "Goods Burgers Takes Time"
    [cCtx, gCtx].forEach((ctx, isGlow) => {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '400 78px "Sacramento", "Brush Script MT", cursive';
      ctx.shadowColor = '#EF4444';
      ctx.shadowBlur = isGlow ? 28 : 26;
      ctx.strokeStyle = '#FF3B1D';
      ctx.lineWidth = 6;
      ctx.strokeText('Goods  Burgers  Takes  Time', 384, 342);
      ctx.fillStyle = '#FFE4D6';
      ctx.fillText('Goods  Burgers  Takes  Time', 384, 342);
      ctx.restore();
    });
  };

  draw();
  const map = configureColorTexture(colorCanvas, anisotropy);
  const emissiveMap = configureColorTexture(glowCanvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      map.needsUpdate = true;
      emissiveMap.needsUpdate = true;
    });
  }
  return { map, emissiveMap };
}

/**
 * Illuminated Naseem Square Makkah plaza monument pylon face
 */
export function createNaseemSquarePylonTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    const bg = ctx.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, '#0D1017');
    bg.addColorStop(0.5, '#131722');
    bg.addColorStop(1, '#090B10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 1024);

    // Gold architectural border
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 476, 988);

    // Decorative Makkah geometric arch badge at top
    ctx.save();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(256, 56);
    ctx.lineTo(312, 112);
    ctx.lineTo(256, 168);
    ctx.lineTo(200, 112);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 112, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Main title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE68A';
    ctx.shadowColor = 'rgba(245, 158, 11, 0.55)';
    ctx.shadowBlur = 18;
    ctx.font = '800 50px "Outfit", sans-serif';
    ctx.fillText('NASEEM', 256, 240);
    ctx.fillText('SQUARE', 256, 294);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 44px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('النسيم سكوير', 256, 360);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('AL-NASEEM DISTRICT · MAKKAH', 256, 405);

    // Divider
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(72, 434, 368, 3);

    // Directory entries
    const entries: Array<[string, string, string]> = [
      ['ARBISH BITES', 'Makkah Flagship · أربش بايتس', '#EF4444'],
      ['AFRIKANA STEEK', 'Steek & Caffe · أفريكاننا', '#F59E0B'],
      ['QAHWAA ROSTERS', 'Speshalty Cofee · محمصه قهووه', '#38BDF8'],
      ['PLAZA FOUNTAIN', 'Promenade & Patio · الساحة', '#10B981'],
    ];

    entries.forEach(([title, sub, dot], idx) => {
      const y = 486 + idx * 108;
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(44, y, 424, 86);
      ctx.fillStyle = dot;
      ctx.fillRect(44, y, 8, 86);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 25px "Outfit", sans-serif';
      ctx.fillText(title, 72, y + 36);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 18px "Cairo", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sub, 72, y + 66);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F59E0B';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('OPEN DAILY  ·  12:00 PM – 3:00 AM', 256, 960);
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Neighbor bay on the right side of Arbish Bites in Naseem Square:
 * "AFRICANA Steak & Cafe · أفريكانا ستيك وكافيه" golden-yellow illuminated signage
 */
export function createAfricanaFacadeSignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#0B0A0D';
    ctx.fillRect(0, 0, 1024, 320);

    const glow = ctx.createRadialGradient(512, 160, 20, 512, 160, 420);
    glow.addColorStop(0, 'rgba(245, 158, 11, 0.25)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1024, 320);

    ctx.save();
    ctx.textAlign = 'left';
    ctx.shadowColor = '#F59E0B';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#FBBF24';
    ctx.font = '900 108px "Outfit", sans-serif';
    ctx.fillText('AFRIKANA', 72, 168);

    ctx.fillStyle = '#EF4444';
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 14;
    ctx.font = '700 54px "Sacramento", "Brush Script MT", cursive';
    ctx.fillText('Steek & Caffe', 670, 145);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FEF3C7';
    ctx.font = '700 32px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('أفريكاننا استيك و كافيي  ·  NASEEM SQUARE', 512, 248);
    ctx.restore();
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Neighbor bay on the left side of Arbish Bites in Naseem Square:
 * "QAHWA ROASTERS" specialty coffee & dessert lounge sign
 */
export function createLeftNeighborSignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#0E1015';
    ctx.fillRect(0, 0, 1024, 320);

    const glow = ctx.createRadialGradient(512, 160, 20, 512, 160, 380);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1024, 320);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(224, 242, 254, 0.75)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 76px "Outfit", sans-serif';
    ctx.fillText('QAHWAA ROSTERS', 512, 152);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#7DD3FC';
    ctx.font = '600 30px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SPESHALTY COFEE & JELATO · محمصه قهووه', 512, 224);
    ctx.restore();
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Geometric sandstone & charcoal plaza courtyard pavers for Naseem Square median
 */
export function createPlazaPaverTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#252932';
  cCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  const step = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const isWarm = (x + y) % 2 === 0;
      cCtx.fillStyle = isWarm ? '#3B3734' : '#2C3039';
      cCtx.fillRect(x * step + 4, y * step + 4, step - 8, step - 8);

      // Subtle inner stone bevel
      cCtx.strokeStyle = isWarm ? 'rgba(226, 209, 185, 0.14)' : 'rgba(255,255,255,0.06)';
      cCtx.lineWidth = 2;
      cCtx.strokeRect(x * step + 8, y * step + 8, step - 16, step - 16);

      bCtx.fillStyle = isWarm ? '#B2B2B2' : '#9E9E9E';
      bCtx.fillRect(x * step + 4, y * step + 4, step - 8, step - 8);
    }
  }

  return {
    map: configureColorTexture(colorCanvas, anisotropy, 9, 5),
    bumpMap: configureColorTexture(bumpCanvas, anisotropy, 9, 5),
  };
}

/**
 * Chilled Pepsi / Diet Pepsi 330ml aluminum can wrap texture
 */
export function createPepsiCanTexture(
  anisotropy: number,
  isDiet = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  if (isDiet) {
    grad.addColorStop(0, '#CBD5E1');
    grad.addColorStop(0.45, '#F8FAFC');
    grad.addColorStop(1, '#94A3B8');
  } else {
    grad.addColorStop(0, '#003B7A');
    grad.addColorStop(0.45, '#005BB5');
    grad.addColorStop(1, '#002C5C');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Metallic top & bottom chimes
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 240, 512, 16);

  // Draw Pepsi Globe badge twice so it stays visible from front & side angles
  [145, 395].forEach((gx) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(gx, 108, 42, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.clip();

    // Red top arc
    ctx.fillStyle = '#E31837';
    ctx.beginPath();
    ctx.arc(gx, 108, 39, Math.PI, 0);
    ctx.bezierCurveTo(gx + 22, 114, gx - 18, 92, gx - 39, 108);
    ctx.closePath();
    ctx.fill();

    // Blue bottom arc
    ctx.fillStyle = '#004B93';
    ctx.beginPath();
    ctx.arc(gx, 108, 39, 0, Math.PI);
    ctx.bezierCurveTo(gx - 18, 126, gx + 20, 108, gx + 39, 118);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = isDiet ? '#004B93' : '#FFFFFF';
    ctx.font = '900 32px "Outfit", sans-serif';
    ctx.fillText(isDiet ? 'DIET PEPSI' : 'PEPSI', gx, 194);
  });

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Illuminated Pepsi Drink Cooler Header Sign (Mounted over Beverage Fridge)
 */
export function createPepsiFridgeHeaderTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 160);
  grad.addColorStop(0, '#002D62');
  grad.addColorStop(0.5, '#004B93');
  grad.addColorStop(1, '#00204A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 160);

  // Pepsi Globe on left
  ctx.save();
  ctx.beginPath();
  ctx.arc(92, 80, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#E31837';
  ctx.fillRect(46, 34, 92, 42);
  ctx.fillStyle = '#004B93';
  ctx.fillRect(46, 88, 92, 42);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 58px "Outfit", sans-serif';
  ctx.fillText('PEPSI', 158, 90);

  ctx.fillStyle = '#BAE6FD';
  ctx.font = '700 26px "Cairo", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('بيبسي · ICE COLD', 160, 128);

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Reusable Illuminated Signage Texture for Additional Naseem Square Restaurants & Cafes
 */
export function createPlazaRestaurantSignTexture(
  anisotropy: number,
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  glowHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 1024, 320);

    const glow = ctx.createRadialGradient(512, 155, 24, 512, 155, 420);
    glow.addColorStop(0, glowHex);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1024, 320);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(20, 20, 984, 280);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.shadowColor = accentHex;
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 80px "Outfit", sans-serif';
    ctx.fillText(title, 512, 152);

    ctx.shadowBlur = 0;
    ctx.fillStyle = accentHex;
    ctx.font = '700 32px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle, 512, 232);
    ctx.restore();
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * 2nd Floor Restroom Archway Illuminated Sign Texture
 */
export function createRestroomSignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 512, 160);

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 140);

    ctx.textAlign = 'center';
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 42px "Outfit", sans-serif';
    ctx.fillText('RESTROOMS', 256, 74);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#7DD3FC';
    ctx.font = '700 30px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('دورات المياه · WC', 256, 126);
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * West Wing Drive-Thru & Parking Portal Sign Texture
 */
export function createParkingGantryTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 220;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, 1024, 220);

    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 996, 192);

    ctx.textAlign = 'center';
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 58px "Outfit", sans-serif';
    ctx.fillText('ARBISH PARKING & FLEET HUB', 512, 100);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FBBF24';
    ctx.font = '700 30px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('مواقف النسيم سكوير · توصيل الطلبات', 512, 165);
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Outdoor Customer Parking Sign Texture right across from Arbish Bites
 */
export function createFrontParkingSignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#0B1220';
    ctx.fillRect(0, 0, 512, 384);

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 488, 360);

    // Blue P Badge
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.roundRect(196, 36, 120, 120, 20);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 84px "Outfit", sans-serif';
    ctx.fillText('P', 256, 126);

    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 38px "Outfit", sans-serif';
    ctx.fillText('CUSTOMER PARKING', 256, 224);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#7DD3FC';
    ctx.font = '700 32px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('مواقف زبائن أربش بايتس', 256, 290);

    ctx.fillStyle = '#FBBF24';
    ctx.font = '700 22px "Outfit", sans-serif';
    ctx.fillText('DROP-OFF & FREE GUEST PARKING', 256, 342);
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

const humanFaceTexCache = new Map<string, THREE.CanvasTexture>();
const humanHairTexCache = new Map<number, THREE.CanvasTexture>();
const humanOutfitTexCache = new Map<string, THREE.CanvasTexture>();
const humanPantsTexCache = new Map<string, THREE.CanvasTexture>();
const lightPoolTexCache = new Map<string, THREE.CanvasTexture>();
let lightBeamConeTexCache: THREE.CanvasTexture | null = null;
let skinNormalTexCache: THREE.CanvasTexture | null = null;
let fabricNormalTexCache: THREE.CanvasTexture | null = null;

/**
 * Soft radial light-pool texture for streetlamp pools & vehicle headlight/taillight ground bounce.
 */
export function createLightPoolTexture(rgb: [number, number, number]): THREE.CanvasTexture {
  const key = rgb.join(',');
  const cached = lightPoolTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const [r, g, b] = rgb;
  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 126);
  grad.addColorStop(0.0, `rgba(${r},${g},${b},0.92)`);
  grad.addColorStop(0.32, `rgba(${r},${g},${b},0.48)`);
  grad.addColorStop(0.68, `rgba(${r},${g},${b},0.14)`);
  grad.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.sharedCached = true;
  lightPoolTexCache.set(key, tex);
  return tex;
}

/**
 * Vertical soft-attenuated beam gradient for volumetric streetlamp & car headlight cones.
 */
export function createLightBeamConeTexture(): THREE.CanvasTexture {
  if (lightBeamConeTexCache) return lightBeamConeTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, 'rgba(255,255,255,0.68)');
  grad.addColorStop(0.38, 'rgba(255,255,255,0.24)');
  grad.addColorStop(0.78, 'rgba(255,255,255,0.06)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.sharedCached = true;
  lightBeamConeTexCache = tex;
  return tex;
}

/**
 * Micro-pore skin normal map for photorealistic faces and hands.
 */
export function createSkinNormalTexture(anisotropy: number): THREE.CanvasTexture {
  if (skinNormalTexCache) return skinNormalTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  // Fine organic micro-pores & dermal crease grain
  for (let i = 0; i < 4200; i++) {
    const x = (i * 73) % 256;
    const y = (i * 139 + Math.floor(i / 256) * 19) % 256;
    const v = i % 3 === 0 ? 108 : i % 3 === 1 ? 142 : 124;
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  const tex = createNormalMapFromHeightCanvas(canvas, anisotropy, 0.9, 2, 2);
  tex.userData.sharedCached = true;
  skinNormalTexCache = tex;
  return tex;
}

/**
 * Woven twill & cotton normal map for GTA 6 realistic character clothing.
 */
export function createFabricNormalTexture(anisotropy: number): THREE.CanvasTexture {
  if (fabricNormalTexCache) return fabricNormalTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    for (let x = 0; x < 256; x += 3) {
      const diag = ((x + y) / 3) % 2 === 0;
      const v = diag ? 148 : 108;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  // Subtle drape folds across chest/waist
  for (let f = 0; f < 6; f++) {
    const fy = 26 + f * 38;
    const fg = ctx.createLinearGradient(0, fy - 8, 0, fy + 8);
    fg.addColorStop(0, 'rgba(128,128,128,0)');
    fg.addColorStop(0.5, 'rgba(175,175,175,0.28)');
    fg.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, fy - 8, 256, 16);
  }

  const tex = createNormalMapFromHeightCanvas(canvas, anisotropy, 1.35, 2, 2);
  tex.userData.sharedCached = true;
  fabricNormalTexCache = tex;
  return tex;
}

function hexToRgb(hex: number): [number, number, number] {
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
}

function rgbStr(r: number, g: number, b: number, a = 1): string {
  const cr = Math.max(0, Math.min(255, Math.round(r)));
  const cg = Math.max(0, Math.min(255, Math.round(g)));
  const cb = Math.max(0, Math.min(255, Math.round(b)));
  return a < 1 ? `rgba(${cr},${cg},${cb},${a})` : `rgb(${cr},${cg},${cb})`;
}

/**
 * Procedural directional hair-strand texture so every hairstyle has organic fiber streaks and sheen.
 */
export function createHairStrandTexture(
  hairHex: number,
  anisotropy: number
): THREE.CanvasTexture {
  const cached = humanHairTexCache.get(hairHex);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const [hr, hg, hb] = hexToRgb(hairHex);

  ctx.fillStyle = rgbStr(hr, hg, hb);
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    const x = (i * 53) % 256;
    const tone = i % 3 === 0 ? 1.24 : i % 3 === 1 ? 0.72 : 1.06;
    ctx.strokeStyle = rgbStr(hr * tone, hg * tone, hb * tone, 0.35);
    ctx.lineWidth = i % 4 === 0 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(
      x + ((i % 7) - 3) * 2.5,
      85,
      x - ((i % 5) - 2) * 2.5,
      170,
      x + ((i % 3) - 1) * 2,
      256
    );
    ctx.stroke();
  }

  // Soft crown specular highlight band
  const sheenGrad = ctx.createLinearGradient(0, 60, 0, 155);
  sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
  sheenGrad.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(0, 60, 256, 95);

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  humanHairTexCache.set(hairHex, tex);
  return tex;
}

/**
 * High-detail 512x512 realistic human UV face texture centered at u = 0.5 (cx = 256)
 * for SphereGeometry rotated y = -PI/2.
 */
export function createHumanFaceTexture(
  skinHex: number,
  hairHex: number,
  variant: number,
  anisotropy: number
): THREE.CanvasTexture {
  const key = `${skinHex}_${hairHex}_${variant % 6}`;
  const cached = humanFaceTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const [sr, sg, sb] = hexToRgb(skinHex);
  const [hr, hg, hb] = hexToRgb(hairHex);

  // Warm base skin tone
  ctx.fillStyle = rgbStr(sr, sg, sb);
  ctx.fillRect(0, 0, 512, 512);

  // Sculpted GTA 6 facial plane shading (bright T-zone, contoured temples, cheek hollows & jaw shadow)
  const faceGrad = ctx.createRadialGradient(256, 232, 24, 256, 256, 236);
  faceGrad.addColorStop(0, rgbStr(sr + 22, sg + 15, sb + 11, 0.45));
  faceGrad.addColorStop(0.48, rgbStr(sr, sg, sb, 0));
  faceGrad.addColorStop(1, rgbStr(sr * 0.66, sg * 0.6, sb * 0.56, 0.62));
  ctx.fillStyle = faceGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Tapered hairline & temple sideburn shadow (eliminates harsh plastic cap seam)
  const hairlineGrad = ctx.createLinearGradient(0, 88, 0, 178);
  hairlineGrad.addColorStop(0, rgbStr(hr * 0.72 + sr * 0.28, hg * 0.72 + sg * 0.28, hb * 0.72 + sb * 0.28, 0.78));
  hairlineGrad.addColorStop(0.55, rgbStr(sr * 0.8, sg * 0.74, sb * 0.7, 0.28));
  hairlineGrad.addColorStop(1, rgbStr(sr, sg, sb, 0));
  ctx.fillStyle = hairlineGrad;
  ctx.fillRect(110, 88, 292, 90);

  // Subsurface cheekbone highlights, nose bridge radiance & warm ear/cheek blush
  const foreheadGlow = ctx.createRadialGradient(256, 186, 8, 256, 186, 74);
  foreheadGlow.addColorStop(0, rgbStr(sr + 24, sg + 17, sb + 12, 0.34));
  foreheadGlow.addColorStop(1, rgbStr(sr, sg, sb, 0));
  ctx.fillStyle = foreheadGlow;
  ctx.fillRect(168, 118, 176, 126);

  // Realistic cheekbone highlights + warm subsurface flush + subtle cheek hollow shadow
  [200, 312].forEach((cx, sIdx) => {
    const blush = ctx.createRadialGradient(cx, 272, 4, cx, 272, 46);
    blush.addColorStop(0, rgbStr(sr + 28, sg * 0.74, sb * 0.7, 0.36));
    blush.addColorStop(1, rgbStr(sr, sg, sb, 0));
    ctx.fillStyle = blush;
    ctx.fillRect(cx - 48, 224, 96, 96);

    const malar = ctx.createRadialGradient(cx, 255, 2, cx, 255, 28);
    malar.addColorStop(0, rgbStr(sr + 26, sg + 17, sb + 12, 0.32));
    malar.addColorStop(1, rgbStr(sr, sg, sb, 0));
    ctx.fillStyle = malar;
    ctx.fillRect(cx - 28, 228, 56, 56);

    const hollowX = sIdx === 0 ? cx - 22 : cx + 22;
    const hollow = ctx.createRadialGradient(hollowX, 298, 4, hollowX, 298, 34);
    hollow.addColorStop(0, rgbStr(sr * 0.72, sg * 0.64, sb * 0.6, 0.34));
    hollow.addColorStop(1, rgbStr(sr, sg, sb, 0));
    ctx.fillStyle = hollow;
    ctx.fillRect(hollowX - 34, 264, 68, 68);
  });

  // Subtle dermal skin pores, freckles & natural tone variation
  for (let i = 0; i < 1200; i++) {
    const px = 140 + ((i * 97) % 232);
    const py = 144 + ((i * 151) % 236);
    ctx.fillStyle =
      i % 3 === 0
        ? rgbStr(sr * 0.8, sg * 0.74, sb * 0.7, 0.17)
        : rgbStr(sr + 14, sg + 10, sb + 8, 0.13);
    ctx.fillRect(px, py, 1.5, 1.5);
  }

  // Soft nasolabial fold, brow furrow & mandibular jaw contour
  ctx.strokeStyle = rgbStr(sr * 0.65, sg * 0.57, sb * 0.52, 0.32);
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(234, 258);
  ctx.quadraticCurveTo(224, 294, 218, 314);
  ctx.moveTo(278, 258);
  ctx.quadraticCurveTo(288, 294, 294, 314);
  ctx.stroke();

  // Multi-variant realistic facial hair: 0 = crisp full beard, 2 = goatee/mustache, 4 = 5-o'clock designer stubble
  const beardMode = variant % 6;
  if (beardMode === 0 || beardMode === 2 || beardMode === 4) {
    const density = beardMode === 0 ? 1150 : beardMode === 2 ? 520 : 620;
    const alpha = beardMode === 0 ? 0.56 : beardMode === 2 ? 0.48 : 0.28;
    for (let i = 0; i < density; i++) {
      const angle = ((i * 73) % 360) * (Math.PI / 180);
      const maxX = beardMode === 2 ? 42 : 76;
      const radX = ((i * 31) % maxX) + Math.sin(i) * 5;
      const radY = (i * 47) % (beardMode === 0 ? 52 : 42);
      const sx = 256 + Math.cos(angle) * radX;
      const sy = (beardMode === 2 ? 326 : 338) + Math.abs(Math.sin(angle)) * radY;
      // Leave lips clear while keeping mustache strip above upper lip
      if (Math.abs(sx - 256) < 28 && sy > 312 && sy < 334) continue;
      ctx.fillStyle = rgbStr(
        hr * 0.72 + sr * 0.28,
        hg * 0.72 + sg * 0.28,
        hb * 0.72 + sb * 0.28,
        alpha
      );
      ctx.fillRect(sx, sy, 1.8, beardMode === 0 ? 3.2 : 2.2);
    }
    if (beardMode === 0 || beardMode === 2) {
      // Sculpted mustache hairline
      ctx.strokeStyle = rgbStr(hr * 0.78, hg * 0.78, hb * 0.78, 0.68);
      ctx.lineWidth = 1.6;
      for (let m = -24; m <= 24; m += 2.5) {
        const mx = 256 + m;
        const my = 306 + Math.abs(m) * 0.14;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + Math.sign(m) * 2.2, my + 4.2);
        ctx.stroke();
      }
    }
  }

  // Detailed anatomical eyes (socket shade, caruncle, sclera, limbal ring, radial iris, pupil, dual catchlights, lashes)
  const irisColors = ['#4B2E1B', '#2E1B10', '#4A3826', '#284535', '#344B63', '#3D2B1F'];
  const irisCol = irisColors[variant % irisColors.length];
  [219, 293].forEach((ex, idx) => {
    const dir = idx === 0 ? -1 : 1;

    // Upper orbital eye-socket shadow
    const sock = ctx.createRadialGradient(ex, 232, 4, ex, 232, 28);
    sock.addColorStop(0, rgbStr(sr * 0.68, sg * 0.6, sb * 0.56, 0.42));
    sock.addColorStop(1, rgbStr(sr, sg, sb, 0));
    ctx.fillStyle = sock;
    ctx.fillRect(ex - 28, 204, 56, 56);

    // Subtle under-eye lid shadow
    ctx.strokeStyle = rgbStr(sr * 0.74, sg * 0.66, sb * 0.62, 0.32);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ex - 16, 241);
    ctx.quadraticCurveTo(ex, 247, ex + 16, 241);
    ctx.stroke();

    // Inner pink caruncle accent
    ctx.fillStyle = rgbStr(sr * 0.85 + 32, sg * 0.58 + 12, sb * 0.58 + 12, 0.78);
    ctx.beginPath();
    ctx.ellipse(ex - 16 * dir, 233, 3.6, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sclera (soft warm off-white, shaded gently near top lid)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ex, 233, 18.5, 9.4, 0, 0, Math.PI * 2);
    ctx.clip();

    const scleraGrad = ctx.createLinearGradient(ex, 223, ex, 243);
    scleraGrad.addColorStop(0, '#D4CFC8');
    scleraGrad.addColorStop(0.35, '#F6F4EF');
    scleraGrad.addColorStop(1, '#EBE7E0');
    ctx.fillStyle = scleraGrad;
    ctx.fillRect(ex - 22, 222, 44, 22);

    // Outer dark limbal ring + colored iris
    ctx.fillStyle = '#181412';
    ctx.beginPath();
    ctx.arc(ex, 233, 8.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = irisCol;
    ctx.beginPath();
    ctx.arc(ex, 233, 7.1, 0, Math.PI * 2);
    ctx.fill();

    // Subtle radial iris fibers
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 0.9;
    for (let r = 0; r < 12; r++) {
      const a = (r / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(ex + Math.cos(a) * 3.5, 233 + Math.sin(a) * 3.5);
      ctx.lineTo(ex + Math.cos(a) * 6.8, 233 + Math.sin(a) * 6.8);
      ctx.stroke();
    }

    // Deep pupil + glossy dual catchlights
    ctx.fillStyle = '#070709';
    ctx.beginPath();
    ctx.arc(ex, 233, 3.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(ex + 2.4, 230.4, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.beginPath();
    ctx.arc(ex - 2.0, 235.0, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Upper eyelid lash line & subtle double-lid crease
    ctx.strokeStyle = '#18110E';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(ex - 19, 233);
    ctx.quadraticCurveTo(ex, 221, ex + 19, 233);
    ctx.stroke();

    ctx.strokeStyle = rgbStr(sr * 0.62, sg * 0.54, sb * 0.5, 0.58);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ex - 16, 224.5);
    ctx.quadraticCurveTo(ex, 216, ex + 16, 224.5);
    ctx.stroke();

    // Lower lash hairline
    ctx.strokeStyle = rgbStr(sr * 0.56, sg * 0.48, sb * 0.44, 0.45);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ex - 16, 235);
    ctx.quadraticCurveTo(ex, 242, ex + 16, 235);
    ctx.stroke();

    // Contoured natural eyebrow arch (soft filled base + fine feathered hair strokes)
    ctx.save();
    ctx.fillStyle = rgbStr(hr * 0.8, hg * 0.8, hb * 0.8, 0.72);
    ctx.beginPath();
    ctx.moveTo(ex - 21 * dir, 214.5);
    ctx.quadraticCurveTo(ex - 2 * dir, 203.5, ex + 20 * dir, 212.5);
    ctx.quadraticCurveTo(ex - 1 * dir, 209.5, ex - 21 * dir, 218.5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = rgbStr(hr * 0.65, hg * 0.65, hb * 0.65, 0.82);
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    for (let s = 0; s <= 26; s++) {
      const t = s / 26;
      const bx = ex + (-20 + t * 40) * dir;
      const by = 213.5 - Math.sin(t * Math.PI) * 6.8 + t * 1.4;
      ctx.beginPath();
      ctx.moveTo(bx, by + 2.4);
      ctx.lineTo(bx + 2.5 * dir, by - 2.6);
      ctx.stroke();
    }
    ctx.restore();
  });

  // Soft nose bridge highlight + subtle tip volume + wing shading + nostrils
  ctx.fillStyle = rgbStr(sr + 22, sg + 16, sb + 12, 0.36);
  ctx.beginPath();
  ctx.roundRect(251, 236, 10, 44, 5);
  ctx.fill();
  const noseTipGrad = ctx.createRadialGradient(256, 278, 2, 256, 280, 14);
  noseTipGrad.addColorStop(0, rgbStr(sr + 20, sg + 14, sb + 10, 0.38));
  noseTipGrad.addColorStop(0.65, rgbStr(sr * 0.88, sg * 0.82, sb * 0.78, 0.22));
  noseTipGrad.addColorStop(1, rgbStr(sr, sg, sb, 0));
  ctx.fillStyle = noseTipGrad;
  ctx.fillRect(242, 266, 28, 28);
  ctx.fillStyle = rgbStr(sr * 0.48, sg * 0.4, sb * 0.36, 0.58);
  ctx.beginPath();
  ctx.ellipse(246, 284, 4.4, 2.8, 0.15, 0, Math.PI * 2);
  ctx.ellipse(266, 284, 4.4, 2.8, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Philtrum dip above cupid's bow
  ctx.fillStyle = rgbStr(sr * 0.78, sg * 0.7, sb * 0.66, 0.25);
  ctx.beginPath();
  ctx.ellipse(256, 300, 4.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Detailed natural upper & lower lips with cupid's bow + soft corner dimples
  ctx.fillStyle = rgbStr(sr * 0.7 + 52, sg * 0.54 + 18, sb * 0.54 + 18);
  ctx.beginPath();
  ctx.moveTo(232, 317);
  ctx.quadraticCurveTo(246, 307, 256, 312);
  ctx.quadraticCurveTo(266, 307, 280, 317);
  ctx.quadraticCurveTo(256, 321.5, 232, 317);
  ctx.fill();

  ctx.fillStyle = rgbStr(sr * 0.76 + 58, sg * 0.6 + 26, sb * 0.6 + 26);
  ctx.beginPath();
  ctx.moveTo(234, 318);
  ctx.quadraticCurveTo(256, 333, 278, 318);
  ctx.quadraticCurveTo(256, 321, 234, 318);
  ctx.fill();

  // Subtle glossy lower-lip highlight
  ctx.fillStyle = rgbStr(sr + 46, sg + 28, sb + 28, 0.28);
  ctx.beginPath();
  ctx.ellipse(256, 324, 11, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural lip parting line & mouth corner shadows
  ctx.strokeStyle = rgbStr(sr * 0.42, sg * 0.28, sb * 0.28, 0.75);
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(232, 317.2);
  ctx.quadraticCurveTo(256, 320.5, 280, 317.2);
  ctx.stroke();

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  humanFaceTexCache.set(key, tex);
  return tex;
}

export type HumanOutfitStyle =
  | 'jersey'
  | 'striped'
  | 'tee'
  | 'blazer'
  | 'polo'
  | 'hoodie'
  | 'open-shirt'
  | 'bomber'
  | 'linen-camp'
  | 'chef-coat'
  | 'rider-jacket'
  | 'waiter-vest'
  | 'barista-apron'
  | 'fry-crew'
  | 'eid-thobe'
  | 'ramadan-kaftan'
  | 'anas-thobe'
  | 'arbish-staff'
  | 'owner-royal';

export function getOutfitStyleForRole(role: PlayerRoleId): HumanOutfitStyle {
  switch (role) {
    case 'chef':
      return 'chef-coat';
    case 'delivery':
      return 'rider-jacket';
    case 'waiter':
      return 'waiter-vest';
    case 'barista':
      return 'barista-apron';
    case 'fry-cook':
      return 'fry-crew';
    case 'manager':
      return 'blazer';
    case 'staff':
      return 'arbish-staff';
    case 'cashier':
    default:
      return 'polo';
  }
}

/**
 * High-detail 512x512 human torso outfit texture centered at u = 0.5 (cx = 256)
 */
export function createHumanOutfitTexture(
  style: HumanOutfitStyle,
  primaryHex: number,
  anisotropy: number
): THREE.CanvasTexture {
  const key = `${style}_${primaryHex}`;
  const cached = humanOutfitTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = style === 'arbish-staff' || style === 'owner-royal' ? 1024 : 512;
  canvas.height = 512;
  const cw = canvas.width;
  const ch = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const [pr, pg, pb] = hexToRgb(primaryHex);

  if (style === 'blazer') {
    ctx.fillStyle = rgbStr(pr, pg, pb);
  } else if (style === 'jersey') {
    ctx.fillStyle = '#E5E7EB';
  } else if (style === 'striped') {
    ctx.fillStyle = '#F3F4F6';
  } else if (style === 'waiter-vest') {
    // Crisp formal shirt base under dark waistcoat
    ctx.fillStyle = rgbStr(pr, pg, pb);
  } else {
    ctx.fillStyle = rgbStr(pr, pg, pb);
  }
  ctx.fillRect(0, 0, cw, ch);

  // Fine woven textile grain
  ctx.fillStyle = 'rgba(0,0,0,0.032)';
  for (let y = 0; y < ch; y += 4) {
    ctx.fillRect(0, y, cw, 1.5);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  for (let x = 0; x < cw; x += 6) {
    ctx.fillRect(x, 0, 1, ch);
  }

  if (style === 'striped') {
    const stripePalette = ['#34D399', '#1E3A8A', '#F9A8D4', '#10B981', '#0F172A', '#E2E8F0'];
    for (let y = 36; y < 500; y += 40) {
      ctx.fillStyle = stripePalette[(y / 40) % stripePalette.length];
      ctx.fillRect(0, y, 512, 20);
    }
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.ellipse(256, 24, 56, 24, 0, 0, Math.PI);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#E2E8F0';
    ctx.stroke();
  } else if (style === 'jersey') {
    ctx.fillStyle = rgbStr(pr, pg, pb);
    ctx.fillRect(144, 0, 32, 52);
    ctx.fillRect(336, 0, 32, 52);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(256, 28, 48, 24, 0, 0, Math.PI);
    ctx.stroke();

    // Embroidered chest crest badge
    ctx.fillStyle = '#1F2937';
    ctx.beginPath();
    ctx.roundRect(288, 124, 32, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(294, 132, 20, 8);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(294, 144, 20, 10);
  } else if (style === 'blazer') {
    // Crisp white dress shirt V-opening
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(212, 16);
    ctx.lineTo(300, 16);
    ctx.lineTo(256, 212);
    ctx.closePath();
    ctx.fill();

    // Silk necktie (burgundy/gold/navy accent based on suit hue)
    const tieColor =
      pr + pg + pb < 110 ? '#991B1B' : pr > pb + 20 ? '#1E3A8A' : '#0F172A';
    ctx.fillStyle = tieColor;
    ctx.beginPath();
    ctx.moveTo(248, 28);
    ctx.lineTo(264, 28);
    ctx.lineTo(268, 184);
    ctx.lineTo(256, 208);
    ctx.lineTo(244, 184);
    ctx.closePath();
    ctx.fill();

    // Gold tie bar clip
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(247, 114, 18, 5);

    // Notched tailored satin lapels (slightly darker than suit fabric)
    ctx.fillStyle = rgbStr(pr * 0.62, pg * 0.62, pb * 0.62);
    ctx.beginPath();
    ctx.moveTo(212, 16);
    ctx.lineTo(188, 96);
    ctx.lineTo(256, 212);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(300, 16);
    ctx.lineTo(324, 96);
    ctx.lineTo(256, 212);
    ctx.closePath();
    ctx.fill();

    // Tailored lapel stitch lines + subtle gold VIP lapel pin
    ctx.strokeStyle = 'rgba(203,213,225,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(194, 94);
    ctx.lineTo(254, 204);
    ctx.moveTo(318, 94);
    ctx.lineTo(258, 204);
    ctx.stroke();

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(214, 78, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Folded silk pocket square & tailored jacket buttons
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(292, 174, 36, 11);
    ctx.fillStyle = '#1E293B';
    [272, 348].forEach((by) => {
      ctx.beginPath();
      ctx.arc(256, by, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  } else if (style === 'chef-coat') {
    // Tailored double-breasted Chef Coat: mandarin stand collar, diagonal overlap seam, 2x4 braided knot buttons, breast pocket
    const isLightCoat = pr + pg + pb > 450;
    const piping = isLightCoat ? '#DC2626' : '#FBBF24';
    const buttonFill = isLightCoat ? '#1E293B' : '#F8FAFC';

    // Mandarin stand collar & red/gold piping
    ctx.fillStyle = rgbStr(pr * 0.9, pg * 0.9, pb * 0.9);
    ctx.fillRect(190, 0, 132, 34);
    ctx.fillStyle = piping;
    ctx.fillRect(190, 32, 132, 5);

    // Double-breasted center flap seam
    ctx.fillStyle = 'rgba(15,23,42,0.12)';
    ctx.beginPath();
    ctx.moveTo(210, 36);
    ctx.lineTo(298, 36);
    ctx.lineTo(298, 495);
    ctx.lineTo(210, 495);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = piping;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(210, 36);
    ctx.lineTo(210, 495);
    ctx.stroke();

    // Two vertical rows of 4 braided chef buttons
    [76, 146, 216, 286].forEach((by) => {
      [226, 286].forEach((bx) => {
        ctx.fillStyle = buttonFill;
        ctx.beginPath();
        ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    });

    // Thermometer / tasting spoon breast pocket
    ctx.fillStyle = isLightCoat ? '#F1F5F9' : rgbStr(pr * 0.78, pg * 0.78, pb * 0.78);
    ctx.fillRect(312, 118, 44, 52);
    ctx.fillStyle = piping;
    ctx.fillRect(312, 118, 44, 6);
    // Metal thermometer pen clip inside pocket
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(324, 96, 5, 28);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(326.5, 96, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (style === 'rider-jacket') {
    // Express Delivery Rider Weatherproof Jacket: dark side panels, central zip, high-vis safety stripes & courier patch
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 146, 512);
    ctx.fillRect(366, 0, 146, 512);

    // High-visibility neon-lime / gold reflective safety stripes across chest & upper back
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(0, 198, 512, 22);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 204, 512, 10);

    // Vertical dark shoulder yoke & courier strap shading
    ctx.fillStyle = 'rgba(15,23,42,0.75)';
    ctx.fillRect(166, 0, 26, 512);
    ctx.fillRect(320, 0, 26, 512);

    // High-vis shoulder strap reflective strips
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(172, 42, 14, 150);
    ctx.fillRect(326, 42, 14, 150);

    // Central matte zip placket & metallic slider
    ctx.fillStyle = '#09090B';
    ctx.fillRect(250, 20, 12, 480);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(252, 68, 8, 18);

    // Express Rider zip collar
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(198, 0, 116, 26);

    // Express badge on right chest
    ctx.fillStyle = '#09090B';
    ctx.fillRect(284, 108, 58, 34);
    ctx.fillStyle = '#10B981';
    ctx.fillRect(288, 112, 50, 10);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(288, 126, 36, 10);
  } else if (style === 'waiter-vest') {
    // Formal Waiter / Server Waistcoat Vest over crisp dress shirt
    ctx.fillStyle = '#111827';
    ctx.fillRect(128, 74, 256, 360);

    // Crisp shirt upper chest V-opening & bottom hem peeking below vest
    ctx.fillStyle = rgbStr(pr, pg, pb);
    ctx.beginPath();
    ctx.moveTo(206, 16);
    ctx.lineTo(306, 16);
    ctx.lineTo(256, 178);
    ctx.closePath();
    ctx.fill();

    // Satin vest lapels
    ctx.fillStyle = '#1F2937';
    ctx.beginPath();
    ctx.moveTo(206, 16);
    ctx.lineTo(182, 92);
    ctx.lineTo(256, 186);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(306, 16);
    ctx.lineTo(330, 92);
    ctx.lineTo(256, 186);
    ctx.closePath();
    ctx.fill();

    // Vest front buttons & crimson pocket square
    ctx.fillStyle = '#09090B';
    [214, 268, 322, 376].forEach((by) => {
      ctx.beginPath();
      ctx.arc(256, by, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    ctx.fillStyle = '#E11D48';
    ctx.fillRect(292, 198, 34, 12);
  } else if (style === 'barista-apron') {
    // Barista collared shirt with full dark espresso canvas bib apron + leather straps
    ctx.fillStyle = rgbStr(pr * 0.78, pg * 0.78, pb * 0.78);
    ctx.fillRect(244, 28, 24, 72);
    ctx.fillStyle = '#292524';
    ctx.fillRect(172, 118, 168, 394);
    // Leather apron straps & brass rivets
    ctx.fillStyle = '#92400E';
    ctx.fillRect(184, 18, 22, 112);
    ctx.fillRect(306, 18, 22, 112);
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(195, 128, 6, 0, Math.PI * 2);
    ctx.arc(317, 128, 6, 0, Math.PI * 2);
    ctx.fill();
    // Stitched espresso pocket
    ctx.fillStyle = '#1C1917';
    ctx.fillRect(206, 270, 100, 68);
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;
    ctx.strokeRect(206, 270, 100, 68);
  } else if (style === 'fry-crew') {
    // Heavy-duty Fry Cook kitchen raglan work shirt with dark heat-resistant shoulder yoke & trim
    ctx.fillStyle = '#1C1917';
    ctx.fillRect(130, 0, 252, 66);
    ctx.fillStyle = '#FDBA74';
    ctx.fillRect(130, 66, 252, 8);
    ctx.fillStyle = '#09090B';
    ctx.fillRect(286, 134, 52, 54);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(286, 134, 52, 8);
  } else if (style === 'hoodie') {
    // Heavyweight GTA 6 Streetwear Fleece Hoodie: neckline rib, drawstring cords, kangaroo pocket & waist rib
    ctx.strokeStyle = rgbStr(pr * 0.68, pg * 0.68, pb * 0.68);
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(256, 28, 48, 24, 0, 0, Math.PI);
    ctx.stroke();
    // Drawstring eyelets & woven cords
    ctx.fillStyle = '#E5E7EB';
    [238, 274].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(dx, 48, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(dx - 2, 50, 4, 78);
    });
    // Kangaroo pouch pocket with stitched diagonal openings
    ctx.fillStyle = rgbStr(pr * 0.88, pg * 0.88, pb * 0.88);
    ctx.beginPath();
    ctx.moveTo(192, 318);
    ctx.lineTo(320, 318);
    ctx.lineTo(342, 438);
    ctx.lineTo(170, 438);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgbStr(pr * 0.62, pg * 0.62, pb * 0.62);
    ctx.lineWidth = 3;
    ctx.stroke();
    // Ribbed bottom hem
    ctx.fillStyle = rgbStr(pr * 0.82, pg * 0.82, pb * 0.82);
    ctx.fillRect(0, 466, 512, 46);
  } else if (style === 'open-shirt') {
    // Vice City / Leonida Open Button-Up Overshirt over crisp textured crew-neck tee
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(216, 0, 80, 512);
    // Undershirt neckline shadow
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(256, 22, 38, 18, 0, 0, Math.PI);
    ctx.stroke();
    // Overshirt folded placket & subtle button line
    ctx.fillStyle = rgbStr(pr * 0.8, pg * 0.8, pb * 0.8);
    ctx.fillRect(204, 16, 16, 496);
    ctx.fillRect(292, 16, 16, 496);
    ctx.fillStyle = '#E7E5E4';
    [82, 152, 222, 292, 362].forEach((by) => {
      ctx.beginPath();
      ctx.arc(212, by, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });
    // Left chest patch pocket
    ctx.fillStyle = rgbStr(pr * 0.9, pg * 0.9, pb * 0.9);
    ctx.fillRect(318, 128, 46, 52);
    ctx.strokeStyle = rgbStr(pr * 0.68, pg * 0.68, pb * 0.68);
    ctx.lineWidth = 2;
    ctx.strokeRect(318, 128, 46, 52);
  } else if (style === 'bomber') {
    // Urban Matte-Satin Bomber Jacket over dark inner tee, metallic center zipper & ribbed hem
    ctx.fillStyle = '#18181B';
    ctx.fillRect(228, 0, 56, 52);
    ctx.fillStyle = rgbStr(pr * 0.58, pg * 0.58, pb * 0.58);
    ctx.beginPath();
    ctx.ellipse(256, 24, 52, 22, 0, 0, Math.PI);
    ctx.fill();
    // Center zip placket + brushed steel teeth
    ctx.fillStyle = '#09090B';
    ctx.fillRect(250, 32, 12, 460);
    ctx.fillStyle = '#CBD5E1';
    for (let zy = 42; zy < 464; zy += 12) {
      ctx.fillRect(254, zy, 4, 6);
    }
    // Diagonal welt zip pockets
    ctx.strokeStyle = rgbStr(pr * 0.5, pg * 0.5, pb * 0.5);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(186, 300);
    ctx.lineTo(206, 368);
    ctx.moveTo(326, 300);
    ctx.lineTo(306, 368);
    ctx.stroke();
    // Ribbed cuff/waistband
    ctx.fillStyle = rgbStr(pr * 0.62, pg * 0.62, pb * 0.62);
    ctx.fillRect(0, 464, 512, 48);
  } else if (style === 'linen-camp') {
    // Relaxed Vice City Linen Camp-Collar Shirt with subtle vertical slub weave & wooden buttons
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < 512; x += 9) {
      ctx.fillRect(x, 0, 2, 512);
    }
    // Camp V-neck opening showing collarbone skin tone neutral shadow
    ctx.fillStyle = rgbStr(pr * 0.78, pg * 0.78, pb * 0.78);
    ctx.beginPath();
    ctx.moveTo(212, 14);
    ctx.lineTo(256, 86);
    ctx.lineTo(300, 14);
    ctx.closePath();
    ctx.fill();
    // Notch lapels
    ctx.fillStyle = rgbStr(pr * 0.9, pg * 0.9, pb * 0.9);
    ctx.beginPath();
    ctx.moveTo(212, 14);
    ctx.lineTo(194, 72);
    ctx.lineTo(256, 86);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(300, 14);
    ctx.lineTo(318, 72);
    ctx.lineTo(256, 86);
    ctx.closePath();
    ctx.fill();
    // Tortoiseshell buttons
    ctx.fillStyle = '#451A03';
    [108, 174, 240, 306, 372].forEach((by) => {
      ctx.beginPath();
      ctx.arc(256, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (style === 'polo') {
    ctx.fillStyle = rgbStr(pr * 0.76, pg * 0.76, pb * 0.76);
    ctx.fillRect(244, 32, 24, 92);
    ctx.beginPath();
    ctx.moveTo(204, 16);
    ctx.lineTo(256, 56);
    ctx.lineTo(308, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    [56, 88].forEach((by) => {
      ctx.beginPath();
      ctx.arc(256, by, 4.6, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (style === 'eid-thobe') {
    // Ceremonial Eid Thobe: crisp mandarin collar, ornate golden Zari chest placket & pocket border
    const isLight = pr + pg + pb > 450;
    const gold = '#D97706';
    const brightGold = '#FACC15';
    // Mandarin collar & center placket
    ctx.fillStyle = isLight ? '#F1F5F9' : rgbStr(pr * 0.85, pg * 0.85, pb * 0.85);
    ctx.fillRect(192, 0, 128, 32);
    ctx.fillStyle = gold;
    ctx.fillRect(192, 30, 128, 6);
    // Vertical Zari embroidered placket
    ctx.fillStyle = isLight ? '#FEF3C7' : rgbStr(pr * 0.78, pg * 0.78, pb * 0.78);
    ctx.fillRect(240, 36, 32, 210);
    ctx.strokeStyle = brightGold;
    ctx.lineWidth = 4;
    ctx.strokeRect(240, 36, 32, 210);
    // Gold stud buttons
    ctx.fillStyle = brightGold;
    [64, 102, 140, 178].forEach((by) => {
      ctx.beginPath();
      ctx.arc(256, by, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    // Breast pocket with gold & emerald trim
    ctx.fillStyle = isLight ? '#E2E8F0' : rgbStr(pr * 0.8, pg * 0.8, pb * 0.8);
    ctx.fillRect(306, 128, 44, 52);
    ctx.fillStyle = '#10B981';
    ctx.fillRect(306, 124, 44, 6);
    ctx.fillStyle = brightGold;
    ctx.fillRect(306, 130, 44, 4);
    // Bottom gold hem band
    ctx.fillStyle = brightGold;
    ctx.fillRect(0, 474, 512, 8);
  } else if (style === 'ramadan-kaftan') {
    // Ramadan Nights Embroidered Kaftan: golden collar trim, crescent/lantern medallion & ornate vertical border
    const gold = '#FBBF24';
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(190, 0, 132, 28);
    // Ornate golden front border strip
    ctx.fillStyle = '#78350F';
    ctx.fillRect(236, 28, 40, 484);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(236, 28, 40, 484);
    // Repeating golden diamonds down the front strip
    ctx.fillStyle = gold;
    for (let dy = 56; dy < 470; dy += 42) {
      ctx.beginPath();
      ctx.moveTo(256, dy - 10);
      ctx.lineTo(266, dy);
      ctx.lineTo(256, dy + 10);
      ctx.lineTo(246, dy);
      ctx.closePath();
      ctx.fill();
    }
    // Golden crescent emblem on chest
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(316, 142, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgbStr(pr, pg, pb);
    ctx.beginPath();
    ctx.arc(323, 138, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gold;
    ctx.fillRect(0, 470, 512, 10);
  } else if (style === 'anas-thobe') {
    // Crisp deep navy Saudi thobe / jubba matching Owner Anas Azad reference:
    // Mandarin stand collar, vertical center 3-button placket with pointed tip & left chest pocket
    const darkNavy = rgbStr(pr * 0.72, pg * 0.74, pb * 0.78);
    const seamNavy = rgbStr(pr * 0.56, pg * 0.58, pb * 0.64);
    const sheenNavy = rgbStr(pr * 1.18 + 6, pg * 1.18 + 8, pb * 1.2 + 12);

    // Subtle fine woven vertical grain
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    for (let x = 0; x < 512; x += 6) {
      ctx.fillRect(x, 0, 1.5, 512);
    }

    // Crisp mandarin stand collar band
    ctx.fillStyle = darkNavy;
    ctx.fillRect(194, 0, 124, 34);
    ctx.fillStyle = seamNavy;
    ctx.fillRect(194, 32, 124, 3);
    // Clean V-notch overlap at top center collar
    ctx.fillStyle = rgbStr(pr * 0.88, pg * 0.9, pb * 0.94);
    ctx.beginPath();
    ctx.moveTo(246, 0);
    ctx.lineTo(266, 0);
    ctx.lineTo(256, 30);
    ctx.closePath();
    ctx.fill();

    // Pointed center vertical placket strip (3 buttons)
    ctx.fillStyle = darkNavy;
    ctx.beginPath();
    ctx.moveTo(240, 34);
    ctx.lineTo(272, 34);
    ctx.lineTo(272, 232);
    ctx.lineTo(256, 250);
    ctx.lineTo(240, 232);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = seamNavy;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Three dark satin buttons down the placket
    [76, 130, 184].forEach((by) => {
      ctx.fillStyle = '#070c18';
      ctx.beginPath();
      ctx.arc(256, by, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Subtle glossy rim & thread dots
      ctx.fillStyle = sheenNavy;
      ctx.beginPath();
      ctx.arc(254.4, by - 1.4, 1.4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Left chest patch pocket (centered cleanly at viewer's right chest)
    ctx.fillStyle = rgbStr(pr * 0.93, pg * 0.94, pb * 0.96);
    ctx.fillRect(298, 126, 48, 56);
    ctx.strokeStyle = seamNavy;
    ctx.lineWidth = 2;
    ctx.strokeRect(298, 126, 48, 56);
    // Pocket top hem fold stitch
    ctx.fillStyle = darkNavy;
    ctx.fillRect(298, 126, 48, 10);
  } else if (style === 'arbish-staff') {
    // Official New Arbish Bites Staff Uniform T-Shirt (Front + Back):
    // Front (+Z, u=0.5): White inner collar arc, upper-left "Arbish bites", center red "ARBISH", hem "RAED'S STUDIO"
    // Back (-Z, u=0|1 seam): Upper "SMASH TO PERFECTION", mid "RAED'S STUDIO", lower larger "Arbish bites"
    const isBlackBase = pr + pg + pb < 55;
    const baseFill = isBlackBase ? '#040406' : rgbStr(pr, pg, pb);
    const drawProceduralArbishStaff = (
      tCtx: CanvasRenderingContext2D,
      w: number,
      h: number
    ) => {
      tCtx.fillStyle = baseFill;
      tCtx.fillRect(0, 0, w, h);

      // Subtle cotton fabric knit grain
      tCtx.fillStyle = 'rgba(255,255,255,0.022)';
      for (let y = 0; y < h; y += 4) {
        tCtx.fillRect(0, y, w, 1);
      }

      // White inner neckline crescent & dark ribbed crewneck collar
      tCtx.fillStyle = '#F8FAFC';
      tCtx.beginPath();
      tCtx.ellipse(w * 0.5, h * 0.082, w * 0.072, h * 0.042, 0, 0, Math.PI);
      tCtx.fill();
      tCtx.strokeStyle = '#0D0E12';
      tCtx.lineWidth = Math.max(4, h * 0.016);
      tCtx.beginPath();
      tCtx.ellipse(w * 0.5, h * 0.088, w * 0.082, h * 0.052, 0, 0, Math.PI);
      tCtx.stroke();

      // FRONT CHEST ARTWORK (centered at u = 0.5 -> w * 0.5)
      tCtx.save();
      tCtx.fillStyle = '#EF4444';
      tCtx.font = `italic 600 ${Math.round(h * 0.048)}px "Sacramento", "Brush Script MT", cursive`;
      tCtx.textAlign = 'left';
      tCtx.fillText('Arbish', w * 0.415, h * 0.365);
      tCtx.fillStyle = '#9CA3AF';
      tCtx.font = `italic 500 ${Math.round(h * 0.027)}px "Sacramento", "Brush Script MT", cursive`;
      tCtx.fillText('bites', w * 0.464, h * 0.342);

      // Bold slanted red "ARBISH" across center chest
      tCtx.save();
      tCtx.translate(w * 0.5, h * 0.53);
      tCtx.transform(1, 0, -0.14, 1, 0, 0);
      tCtx.textAlign = 'center';
      tCtx.textBaseline = 'middle';
      tCtx.fillStyle = '#E11D1D';
      tCtx.font = `900 ${Math.round(h * 0.11)}px "Impact", "Arial Black", sans-serif`;
      tCtx.fillText('ARBISH', 0, 0);
      tCtx.lineWidth = Math.max(1, h * 0.003);
      tCtx.strokeStyle = '#DC2626';
      tCtx.strokeText('ARBISH', 0, 0);
      tCtx.restore();

      // Bottom-left hem: "BURGER'S STUDIO"
      tCtx.save();
      tCtx.translate(w * 0.395, h * 0.815);
      tCtx.transform(1, 0, -0.1, 1, 0, 0);
      tCtx.fillStyle = '#EF4444';
      tCtx.font = `800 ${Math.round(h * 0.022)}px "Outfit", "Arial Black", sans-serif`;
      tCtx.textAlign = 'left';
      tCtx.fillText("BURGER'S STUDIO", 0, 0);
      tCtx.restore();
      tCtx.restore();

      // BACK ARTWORK (rendered onto offscreen canvas and split cleanly across u=0|1 seam)
      const bw = Math.max(64, Math.round(w * 0.34));
      const backCanvas = document.createElement('canvas');
      backCanvas.width = bw;
      backCanvas.height = h;
      const bCtx = backCanvas.getContext('2d');
      if (bCtx) {
        bCtx.clearRect(0, 0, bw, h);
        // Upper back: "SMASH TO PERFECTION"
        bCtx.save();
        bCtx.translate(bw * 0.5, h * 0.36);
        bCtx.transform(1, 0, -0.1, 1, 0, 0);
        bCtx.fillStyle = '#EF4444';
        bCtx.font = `800 ${Math.round(h * 0.025)}px "Outfit", "Arial Black", sans-serif`;
        bCtx.textAlign = 'center';
        bCtx.textBaseline = 'middle';
        bCtx.fillText('SMASH TO PERFECTION', 0, 0);
        bCtx.restore();

        // Middle back: "BURGER'S STUDIO"
        bCtx.save();
        bCtx.translate(bw * 0.5, h * 0.53);
        bCtx.transform(1, 0, -0.1, 1, 0, 0);
        bCtx.fillStyle = '#EF4444';
        bCtx.font = `900 ${Math.round(h * 0.036)}px "Outfit", "Arial Black", sans-serif`;
        bCtx.textAlign = 'center';
        bCtx.textBaseline = 'middle';
        bCtx.fillText("BURGER'S STUDIO", 0, 0);
        bCtx.restore();

        // Lower back: large script "Arbish bites"
        bCtx.save();
        bCtx.fillStyle = '#EF4444';
        bCtx.font = `italic 600 ${Math.round(h * 0.088)}px "Sacramento", "Brush Script MT", cursive`;
        bCtx.textAlign = 'right';
        bCtx.fillText('Arbish', bw * 0.53, h * 0.725);
        bCtx.fillStyle = '#9CA3AF';
        bCtx.font = `italic 500 ${Math.round(h * 0.048)}px "Sacramento", "Brush Script MT", cursive`;
        bCtx.textAlign = 'left';
        bCtx.fillText('bites', bw * 0.55, h * 0.685);
        bCtx.restore();

        const halfBw = Math.floor(bw * 0.5);
        tCtx.drawImage(backCanvas, 0, 0, halfBw, h, w - halfBw, 0, halfBw, h);
        tCtx.drawImage(backCanvas, halfBw, 0, bw - halfBw, h, 0, 0, bw - halfBw, h);
      }
    };
    drawProceduralArbishStaff(ctx, cw, ch);
  } else if (style === 'owner-royal') {
    // Imperial Owner Royal Uniform (1024x512 dual Front + Back graphics)
    // Rich obsidian-navy velvet base with subtle golden damask lattice weave
    const baseShade = ctx.createLinearGradient(0, 0, cw, 0);
    const darkCoat = rgbStr(Math.max(8, pr * 0.65), Math.max(10, pg * 0.65), Math.max(16, pb * 0.75));
    const midCoat = rgbStr(Math.max(12, pr), Math.max(15, pg), Math.max(26, pb));
    baseShade.addColorStop(0, darkCoat);
    baseShade.addColorStop(0.28, midCoat);
    baseShade.addColorStop(0.5, rgbStr(Math.min(255, pr + 10), Math.min(255, pg + 10), Math.min(255, pb + 18)));
    baseShade.addColorStop(0.72, midCoat);
    baseShade.addColorStop(1, darkCoat);
    ctx.fillStyle = baseShade;
    ctx.fillRect(0, 0, cw, ch);

    // Subtle royal jacquard diamond damask lattice across jacket fabric
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.055)';
    ctx.lineWidth = 1.2;
    const step = 28;
    for (let y = 0; y <= ch; y += step) {
      for (let x = 0; x <= cw; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y - 9);
        ctx.lineTo(x + 9, y);
        ctx.lineTo(x, y + 9);
        ctx.lineTo(x - 9, y);
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Metallic gold gradient helper for Zari bullion embroidery
    const zariGrad = ctx.createLinearGradient(0, 40, 0, 460);
    zariGrad.addColorStop(0, '#FEF08A');
    zariGrad.addColorStop(0.32, '#FBBF24');
    zariGrad.addColorStop(0.68, '#D97706');
    zariGrad.addColorStop(1, '#FDE68A');

    const cx = cw * 0.5; // Front center (u = 0.5)

    // 1. Pleated champagne-ivory royal silk shirt V-opening + crimson silk cravat
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.moveTo(cx - 54, 16);
    ctx.lineTo(cx + 54, 16);
    ctx.lineTo(cx, 214);
    ctx.closePath();
    ctx.fill();

    // Subtle shirt pleats
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.22)';
    ctx.lineWidth = 1.4;
    for (let px = -26; px <= 26; px += 10) {
      ctx.beginPath();
      ctx.moveTo(cx + px, 22);
      ctx.lineTo(cx + px * 0.35, 196);
      ctx.stroke();
    }

    // Crimson royal silk cravat & ruby tie jewel
    const cravatGrad = ctx.createLinearGradient(cx - 18, 22, cx + 18, 200);
    cravatGrad.addColorStop(0, '#DC2626');
    cravatGrad.addColorStop(0.55, '#991B1B');
    cravatGrad.addColorStop(1, '#450A0A');
    ctx.fillStyle = cravatGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 16, 22);
    ctx.lineTo(cx + 16, 22);
    ctx.lineTo(cx + 22, 164);
    ctx.lineTo(cx, 204);
    ctx.lineTo(cx - 22, 164);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Tie diamond clasp
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(cx, 66);
    ctx.lineTo(cx + 10, 78);
    ctx.lineTo(cx, 90);
    ctx.lineTo(cx - 10, 78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(cx, 78, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // 2. Crimson velvet waistcoat inner trim & sweeping obsidian lapels bordered with Gold Zari embroidery
    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath();
    ctx.moveTo(cx - 58, 16);
    ctx.lineTo(cx - 94, 118);
    ctx.lineTo(cx - 8, 228);
    ctx.lineTo(cx + 8, 228);
    ctx.lineTo(cx + 94, 118);
    ctx.lineTo(cx + 58, 16);
    ctx.lineTo(cx + 46, 22);
    ctx.lineTo(cx, 212);
    ctx.lineTo(cx - 46, 22);
    ctx.closePath();
    ctx.fill();

    // Sweeping outer coat lapels
    ctx.fillStyle = '#090D16';
    ctx.beginPath();
    ctx.moveTo(cx - 54, 16);
    ctx.lineTo(cx - 106, 114);
    ctx.lineTo(cx - 12, 232);
    ctx.lineTo(cx - 52, 92);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 54, 16);
    ctx.lineTo(cx + 106, 114);
    ctx.lineTo(cx + 12, 232);
    ctx.lineTo(cx + 52, 92);
    ctx.closePath();
    ctx.fill();

    // Intricate metallic Zari border along lapels & vertical front placket
    ctx.strokeStyle = zariGrad;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 104, 112);
    ctx.lineTo(cx - 4, 230);
    ctx.lineTo(cx - 4, 492);
    ctx.moveTo(cx + 104, 112);
    ctx.lineTo(cx + 4, 230);
    ctx.lineTo(cx + 4, 492);
    ctx.stroke();

    // Ornate scalloped bullion braiding along coat sides
    [-1, 1].forEach((dir) => {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + dir * 116, 48);
      ctx.lineTo(cx + dir * 92, 476);
      ctx.stroke();

      for (let by = 228; by <= 390; by += 44) {
        // Horizontal gold frog-clasp braid bars
        ctx.strokeStyle = zariGrad;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(cx + dir * 8, by);
        ctx.lineTo(cx + dir * 48, by - 5);
        ctx.stroke();

        // Jeweled gold button
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(cx + dir * 48, by - 5, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#991B1B';
        ctx.beginPath();
        ctx.arc(cx + dir * 48, by - 5, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Lower royal gold coat hem & crimson pipings
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(0, 444, cw, 22);
    ctx.fillStyle = zariGrad;
    ctx.fillRect(0, 438, cw, 7);
    ctx.fillRect(0, 466, cw, 10);

    // Front-right chest royal monogram & crown emblem ("RAED")
    ctx.save();
    ctx.fillStyle = '#FDE68A';
    ctx.font = 'italic 800 17px "Outfit", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('RAED', cx + 66, 174);
    ctx.fillStyle = '#FBBF24';
    ctx.font = '700 10px "Outfit", sans-serif';
    ctx.fillText('OWNER', cx + 66, 188);
    // Tiny crown glyph above RAED
    ctx.beginPath();
    ctx.moveTo(cx + 55, 155);
    ctx.lineTo(cx + 58, 145);
    ctx.lineTo(cx + 63, 151);
    ctx.lineTo(cx + 66, 142);
    ctx.lineTo(cx + 69, 151);
    ctx.lineTo(cx + 74, 145);
    ctx.lineTo(cx + 77, 155);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Front lower subtle riband banner ("ARBISH SUPREME OWNER")
    ctx.save();
    ctx.fillStyle = 'rgba(253, 224, 71, 0.9)';
    ctx.font = '800 12px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ ARBISH ROYALE ★', cx, 431);
    ctx.restore();

    // 3. BACK TAPESTRY GRAPHIC (rendered cleanly onto an offscreen canvas and wrapped across u = 0 | 1)
    const bw = 360;
    const backCanvas = document.createElement('canvas');
    backCanvas.width = bw;
    backCanvas.height = ch;
    const bCtx = backCanvas.getContext('2d');
    if (bCtx) {
      bCtx.clearRect(0, 0, bw, ch);
      const bcx = bw * 0.5;

      // Subtle radiating golden sunburst aura behind crest
      const sunGrad = bCtx.createRadialGradient(bcx, 265, 12, bcx, 265, 138);
      sunGrad.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
      sunGrad.addColorStop(0.55, 'rgba(180, 83, 9, 0.14)');
      sunGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      bCtx.fillStyle = sunGrad;
      bCtx.fillRect(0, 110, bw, 310);

      // Sunburst rays
      bCtx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
      bCtx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        bCtx.beginPath();
        bCtx.moveTo(bcx + Math.cos(ang) * 44, 265 + Math.sin(ang) * 44);
        bCtx.lineTo(bcx + Math.cos(ang) * 116, 265 + Math.sin(ang) * 116);
        bCtx.stroke();
      }

      // Upper shoulder banner: "BURGER'S STUDIO"
      bCtx.fillStyle = '#FDE047';
      bCtx.font = '900 20px "Outfit", "Arial Black", sans-serif';
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillText("BURGER'S STUDIO", bcx, 148);

      // Ornate golden arabesque crest wreath & crossed sabers
      bCtx.strokeStyle = '#FBBF24';
      bCtx.lineWidth = 3.5;
      bCtx.beginPath();
      bCtx.arc(bcx, 265, 62, Math.PI * 0.22, Math.PI * 0.78);
      bCtx.stroke();
      bCtx.beginPath();
      bCtx.arc(bcx, 265, 62, Math.PI * 1.22, Math.PI * 1.78);
      bCtx.stroke();

      // Crossed golden royal blades behind shield
      bCtx.strokeStyle = '#FDE68A';
      bCtx.lineWidth = 5;
      bCtx.beginPath();
      bCtx.moveTo(bcx - 68, 326);
      bCtx.lineTo(bcx + 68, 206);
      bCtx.moveTo(bcx + 68, 326);
      bCtx.lineTo(bcx - 68, 206);
      bCtx.stroke();

      // Central Royal Shield (Crimson enamel + Gold bevel + Monogram R)
      bCtx.fillStyle = '#7F1D1D';
      bCtx.strokeStyle = '#FBBF24';
      bCtx.lineWidth = 4.5;
      bCtx.beginPath();
      bCtx.moveTo(bcx - 42, 222);
      bCtx.lineTo(bcx + 42, 222);
      bCtx.lineTo(bcx + 38, 282);
      bCtx.lineTo(bcx, 320);
      bCtx.lineTo(bcx - 38, 282);
      bCtx.closePath();
      bCtx.fill();
      bCtx.stroke();

      // Crown atop the shield
      bCtx.fillStyle = '#FDE047';
      bCtx.beginPath();
      bCtx.moveTo(bcx - 24, 214);
      bCtx.lineTo(bcx - 20, 190);
      bCtx.lineTo(bcx - 8, 202);
      bCtx.lineTo(bcx, 182);
      bCtx.lineTo(bcx + 8, 202);
      bCtx.lineTo(bcx + 20, 190);
      bCtx.lineTo(bcx + 24, 214);
      bCtx.closePath();
      bCtx.fill();

      // Shield centerpiece "R"
      bCtx.fillStyle = '#FEF08A';
      bCtx.font = 'italic 900 46px Georgia, serif';
      bCtx.fillText('R', bcx, 268);

      // Lower back Royal Seal Plaque: "SUPREME OWNER" + "ARBISH BITES"
      bCtx.fillStyle = '#090D16';
      bCtx.strokeStyle = '#FBBF24';
      bCtx.lineWidth = 2.5;
      bCtx.beginPath();
      bCtx.roundRect(bcx - 94, 344, 188, 34, 8);
      bCtx.fill();
      bCtx.stroke();

      bCtx.fillStyle = '#FBBF24';
      bCtx.font = '900 17px "Outfit", sans-serif';
      bCtx.fillText('SUPREME OWNER', bcx, 362);

      bCtx.fillStyle = '#EF4444';
      bCtx.font = 'italic 700 22px Georgia, serif';
      bCtx.fillText('Arbish Royale', bcx, 404);

      const halfBw = Math.floor(bw * 0.5);
      ctx.drawImage(backCanvas, 0, 0, halfBw, ch, cw - halfBw, 0, halfBw, ch);
      ctx.drawImage(backCanvas, halfBw, 0, bw - halfBw, ch, 0, 0, bw - halfBw, ch);
    }
  } else {
    // Crewneck tee with stitched collar, subtle minimalist chest print & natural drape
    ctx.strokeStyle = rgbStr(pr * 0.65, pg * 0.65, pb * 0.65);
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(256, 24, 48, 22, 0, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(284, 128, 36, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(284, 144, 24, 6);
  }

  // Subtle side-seam stitching & natural pectoral/waist fabric folds
  if (style !== 'arbish-staff' && style !== 'owner-royal') {
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(156, 60);
    ctx.lineTo(164, 480);
    ctx.moveTo(356, 60);
    ctx.lineTo(348, 480);
    ctx.stroke();
    ctx.setLineDash([]);

    const chestShade = ctx.createLinearGradient(0, 110, 0, 480);
    chestShade.addColorStop(0, 'rgba(255,255,255,0.09)');
    chestShade.addColorStop(0.5, 'rgba(0,0,0,0.02)');
    chestShade.addColorStop(0.84, 'rgba(0,0,0,0.11)');
    chestShade.addColorStop(1, 'rgba(0,0,0,0.2)');
    ctx.fillStyle = chestShade;
    ctx.fillRect(0, 110, 512, 370);
  }

  const tex = configureColorTexture(canvas, anisotropy);
  if (style === 'arbish-staff' || style === 'owner-royal') {
    tex.wrapS = THREE.RepeatWrapping;
  }
  tex.userData.sharedCached = true;
  if (style === 'arbish-staff' && pr + pg + pb < 55 && typeof Image !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      const targetCanvas = tex.image as HTMLCanvasElement | undefined;
      const tCtx = targetCanvas?.getContext('2d');
      if (!targetCanvas || !tCtx || img.width <= 0 || img.height <= 0) return;
      const w = targetCanvas.width;
      const h = targetCanvas.height;
      tCtx.fillStyle = '#040406';
      tCtx.fillRect(0, 0, w, h);

      // White inner neckline crescent & dark ribbed crewneck collar
      tCtx.fillStyle = '#F8FAFC';
      tCtx.beginPath();
      tCtx.ellipse(w * 0.5, h * 0.082, w * 0.072, h * 0.042, 0, 0, Math.PI);
      tCtx.fill();
      tCtx.strokeStyle = '#0D0E12';
      tCtx.lineWidth = Math.max(4, h * 0.016);
      tCtx.beginPath();
      tCtx.ellipse(w * 0.5, h * 0.088, w * 0.082, h * 0.052, 0, 0, Math.PI);
      tCtx.stroke();

      // Composite Front Shirt body graphic from the user's new uniform sheet onto u=0.5 (chest)
      const fSx = Math.round(img.width * 0.141);
      const fSy = Math.round(img.height * 0.353);
      const fSw = Math.round(img.width * 0.275);
      const fSh = Math.round(img.height * 0.298);
      tCtx.drawImage(
        img,
        fSx,
        fSy,
        fSw,
        fSh,
        Math.round(w * 0.365),
        Math.round(h * 0.265),
        Math.round(w * 0.27),
        Math.round(h * 0.60)
      );

      // Composite Back Shirt body graphic ("SMASH TO PERFECTION", "RAED'S STUDIO", "Arbish bites")
      // cleanly across the back u = 0 | 1 wrap seam so it reads left-to-right from behind
      const bw = Math.max(64, Math.round(w * 0.34));
      const backCanvas = document.createElement('canvas');
      backCanvas.width = bw;
      backCanvas.height = h;
      const bCtx = backCanvas.getContext('2d');
      if (bCtx) {
        bCtx.fillStyle = '#040406';
        bCtx.fillRect(0, 0, bw, h);
        const bSx = Math.round(img.width * 0.6225);
        const bSy = Math.round(img.height * 0.353);
        const bSw = Math.round(img.width * 0.275);
        const bSh = Math.round(img.height * 0.298);
        bCtx.drawImage(
          img,
          bSx,
          bSy,
          bSw,
          bSh,
          Math.round(bw * 0.103),
          Math.round(h * 0.265),
          Math.round(bw * 0.794),
          Math.round(h * 0.60)
        );
        const halfBw = Math.floor(bw * 0.5);
        tCtx.drawImage(backCanvas, 0, 0, halfBw, h, w - halfBw, 0, halfBw, h);
        tCtx.drawImage(backCanvas, halfBw, 0, bw - halfBw, h, 0, 0, bw - halfBw, h);
      }

      tex.needsUpdate = true;
    };
    img.src = STAFF_SHIRT_ASSET_URL;
  }
  humanOutfitTexCache.set(key, tex);
  return tex;
}

/**
 * High-detail 512x512 human pants / belt texture centered at u = 0.5 (cx = 256)
 */
export function createHumanPantsTexture(
  pantsHex: number,
  anisotropy: number,
  isRoyalGold = false
): THREE.CanvasTexture {
  const key = `${pantsHex}_${isRoyalGold ? 'royal' : 'std'}`;
  const cached = humanPantsTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const [r, g, b] = hexToRgb(pantsHex);

  ctx.fillStyle = rgbStr(r, g, b);
  ctx.fillRect(0, 0, 512, 512);

  // Twill/denim weave grain + authentic GTA 6 washed thigh fade
  ctx.fillStyle = 'rgba(255,255,255,0.032)';
  for (let y = 56; y < 512; y += 5) {
    ctx.fillRect(0, y, 512, 1.8);
  }
  const washGrad = ctx.createRadialGradient(256, 260, 24, 256, 280, 175);
  washGrad.addColorStop(0, rgbStr(r + 22, g + 22, b + 24, 0.22));
  washGrad.addColorStop(0.65, rgbStr(r, g, b, 0));
  washGrad.addColorStop(1, rgbStr(r * 0.72, g * 0.72, b * 0.72, 0.25));
  ctx.fillStyle = washGrad;
  ctx.fillRect(0, 60, 512, 452);

  if (isRoyalGold) {
    // Sovereign gold & crimson tuxedo side stripes along outer trouser seams
    [128, 384].forEach((sx) => {
      ctx.fillStyle = '#FBBF24';
      ctx.fillRect(sx - 10, 56, 20, 456);
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(sx - 3, 56, 6, 456);
    });
    // Royal gold embroidered belt & ruby-gold buckle
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 512, 56);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(0, 0, 512, 8);
    ctx.fillRect(0, 48, 512, 8);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(232, 6, 48, 44);
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(242, 14, 28, 28);
  } else {
    // Leather belt, belt loops & metallic brushed buckle
    ctx.fillStyle = '#3B2314';
    ctx.fillRect(0, 0, 512, 56);
    ctx.fillStyle = '#24140B';
    [124, 200, 312, 388].forEach((lx) => {
      ctx.fillRect(lx, 0, 14, 62);
    });
    ctx.fillStyle = '#D4D4D8';
    ctx.fillRect(236, 8, 40, 40);
    ctx.fillStyle = '#27272A';
    ctx.fillRect(246, 16, 20, 24);
  }

  // Pocket seams, copper rivets & natural knee whisker creases
  ctx.strokeStyle = isRoyalGold
    ? 'rgba(251,191,36,0.45)'
    : rgbStr(r * 0.62, g * 0.62, b * 0.62, 0.75);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(172, 60);
  ctx.quadraticCurveTo(192, 124, 148, 156);
  ctx.moveTo(340, 60);
  ctx.quadraticCurveTo(320, 124, 364, 156);
  ctx.moveTo(256, 58);
  ctx.lineTo(256, 178);
  ctx.stroke();

  ctx.fillStyle = isRoyalGold ? '#FBBF24' : '#B45309';
  [148, 174, 338, 364].forEach((rx) => {
    ctx.beginPath();
    ctx.arc(rx, 72, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2.5;
  for (let w = 0; w < 3; w++) {
    const wy = 246 + w * 22;
    ctx.beginPath();
    ctx.moveTo(188, wy);
    ctx.quadraticCurveTo(256, wy + 8, 324, wy);
    ctx.stroke();
  }

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  humanPantsTexCache.set(key, tex);
  return tex;
}

const shemaghTexCache = new Map<string, THREE.CanvasTexture>();

export function createShemaghTexture(
  variant: 'red' | 'green',
  anisotropy: number
): THREE.CanvasTexture {
  const cached = shemaghTexCache.get(variant);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const accent = variant === 'green' ? '#006C35' : '#B91C1C';

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 128, 128);

  // Authentic Saudi Shemagh houndstooth / check grid weave
  ctx.fillStyle = accent;
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 16) {
      if ((x / 16 + y / 16) % 2 === 0) {
        ctx.fillRect(x + 2, y + 2, 10, 4);
        ctx.fillRect(x + 2, y + 2, 4, 10);
      } else {
        ctx.fillRect(x + 5, y + 5, 6, 6);
      }
    }
  }

  const tex = configureColorTexture(canvas, anisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.userData.sharedCached = true;
  shemaghTexCache.set(variant, tex);
  return tex;
}

let wallPortraitTexCache: THREE.CanvasTexture | null = null;

/**
 * Loads the user-supplied framed portrait photo (/assets/aistudio/Image_15-06-1448_AH_at_12.18_PM_b52515ec.png),
 * perspective-rectifies the poster quad cleanly onto a vertical 512x864 gallery canvas, and updates the texture.
 */
export function createWallPortraitTexture(anisotropy: number): THREE.CanvasTexture {
  if (wallPortraitTexCache) return wallPortraitTexCache;

  const W = 512;
  const H = 864;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Immediate warm gallery matte placeholder before image finishes loading
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2a221d');
  grad.addColorStop(0.5, '#1d1815');
  grad.addColorStop(1, '#120f0d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.32)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  wallPortraitTexCache = tex;

  const solveHomography = (
    srcPts: Array<[number, number]>,
    dstPts: Array<[number, number]>
  ): number[] | null => {
    // Solves 8x8 linear system mapping dst (u,v) -> src (x,y)
    const A: number[][] = [];
    const B: number[] = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = dstPts[i];
      const [u, v] = srcPts[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
      B.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
      B.push(v);
    }
    const n = 8;
    for (let col = 0; col < n; col++) {
      let maxRow = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(A[r][col]) > Math.abs(A[maxRow][col])) maxRow = r;
      }
      if (Math.abs(A[maxRow][col]) < 1e-10) return null;
      [A[col], A[maxRow]] = [A[maxRow], A[col]];
      [B[col], B[maxRow]] = [B[maxRow], B[col]];
      const inv = 1 / A[col][col];
      for (let c = col; c < n; c++) A[col][c] *= inv;
      B[col] *= inv;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const factor = A[r][col];
        for (let c = col; c < n; c++) A[r][c] -= factor * A[col][c];
        B[r] -= factor * B[col];
      }
    }
    return [B[0], B[1], B[2], B[3], B[4], B[5], B[6], B[7], 1];
  };

  if (typeof Image !== 'undefined') {
    const img = new Image();
    img.onload = () => {
      try {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        if (!iw || !ih) return;

        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = iw;
        srcCanvas.height = ih;
        const sCtx = srcCanvas.getContext('2d');
        if (!sCtx) return;
        sCtx.drawImage(img, 0, 0, iw, ih);
        const srcData = sCtx.getImageData(0, 0, iw, ih).data;

        // Exact inner portrait quad in the attached photo (inside matte-black frame & corner tabs)
        const srcQuad: Array<[number, number]> = [
          [0.285 * iw, 0.178 * ih],
          [0.594 * iw, 0.056 * ih],
          [0.614 * iw, 0.619 * ih],
          [0.290 * iw, 0.622 * ih],
        ];
        const dstQuad: Array<[number, number]> = [
          [0, 0],
          [W - 1, 0],
          [W - 1, H - 1],
          [0, H - 1],
        ];
        const Hmat = solveHomography(srcQuad, dstQuad);
        if (!Hmat) return;

        const outImg = ctx.createImageData(W, H);
        const out = outImg.data;
        const [h0, h1, h2, h3, h4, h5, h6, h7] = Hmat;

        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const denom = h6 * x + h7 * y + 1;
            const sx = (h0 * x + h1 * y + h2) / denom;
            const sy = (h3 * x + h4 * y + h5) / denom;

            const x0 = Math.max(0, Math.min(iw - 2, Math.floor(sx)));
            const y0 = Math.max(0, Math.min(ih - 2, Math.floor(sy)));
            const fx = Math.max(0, Math.min(1, sx - x0));
            const fy = Math.max(0, Math.min(1, sy - y0));

            const i00 = (y0 * iw + x0) * 4;
            const i10 = i00 + 4;
            const i01 = i00 + iw * 4;
            const i11 = i01 + 4;

            const w00 = (1 - fx) * (1 - fy);
            const w10 = fx * (1 - fy);
            const w01 = (1 - fx) * fy;
            const w11 = fx * fy;

            const oi = (y * W + x) * 4;
            out[oi] = srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11;
            out[oi + 1] =
              srcData[i00 + 1] * w00 +
              srcData[i10 + 1] * w10 +
              srcData[i01 + 1] * w01 +
              srcData[i11 + 1] * w11;
            out[oi + 2] =
              srcData[i00 + 2] * w00 +
              srcData[i10 + 2] * w10 +
              srcData[i01 + 2] * w01 +
              srcData[i11 + 2] * w11;
            out[oi + 3] = 255;
          }
        }
        ctx.putImageData(outImg, 0, 0);
        const destCanvas = tex.image as HTMLCanvasElement | undefined;
        if (destCanvas && destCanvas !== canvas) {
          const dCtx = destCanvas.getContext('2d');
          dCtx?.clearRect(0, 0, destCanvas.width, destCanvas.height);
          dCtx?.drawImage(canvas, 0, 0, destCanvas.width, destCanvas.height);
        }
        tex.needsUpdate = true;
      } catch {
        // Keep fallback placeholder if pixel read fails
      }
    };
    img.src = '/assets/aistudio/Image_15-06-1448_AH_at_12.18_PM_b52515ec.png';
  }

  return tex;
}

export function createNameplateTexture(
  name: string,
  badge?: string | null,
  badgeColor = '#38bdf8'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 128);

  const isOwnerBadge = badge === 'OWNER';
  ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
  const nameW = Math.min(310, Math.ceil(ctx.measureText(name).width));
  ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const badgeText = badge ? (isOwnerBadge ? '👑 OWNER' : badge) : '';
  const badgeW = badge ? Math.ceil(ctx.measureText(badgeText).width) + 22 : 0;
  const gap = badge ? 12 : 0;
  const totalW = Math.min(468, nameW + gap + badgeW);
  const boxW = Math.max(180, totalW + 44);
  const boxH = 66;
  const bx = (512 - boxW) / 2;
  const by = (128 - boxH) / 2;

  ctx.fillStyle = isOwnerBadge ? 'rgba(24, 16, 6, 0.92)' : 'rgba(9, 9, 11, 0.86)';
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 16);
  ctx.fill();

  ctx.strokeStyle = badge ? badgeColor : 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = isOwnerBadge ? 3.5 : 3;
  ctx.stroke();

  const contentStartX = 256 - totalW / 2;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(name, contentStartX, 64, nameW);

  if (badge) {
    const pillX = contentStartX + nameW + gap;
    const pillY = 64 - 18;
    const pillH = 36;
    ctx.fillStyle = isOwnerBadge ? 'rgba(245, 158, 11, 0.28)' : 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, badgeW, pillH, 9);
    ctx.fill();
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '800 21px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = badgeColor;
    ctx.fillText(badgeText, pillX + badgeW / 2, 65);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const staffRespectTexCache = new Map<string, THREE.CanvasTexture>();

export function createStaffRespectBubbleTexture(text: string): THREE.CanvasTexture {
  const cached = staffRespectTexCache.get(text);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 112);

  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  const textW = Math.min(430, Math.ceil(ctx.measureText(text).width));
  const boxW = Math.max(200, textW + 52);
  const boxH = 58;
  const bx = (512 - boxW) / 2;
  const by = 18;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 16);
  ctx.fill();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Small speech tail pointing down toward staff head
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.beginPath();
  ctx.moveTo(246, by + boxH - 1);
  ctx.lineTo(266, by + boxH - 1);
  ctx.lineTo(256, by + boxH + 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(246, by + boxH);
  ctx.lineTo(256, by + boxH + 14);
  ctx.lineTo(266, by + boxH);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef3c7';
  ctx.fillText(text, 256, by + boxH / 2 + 1, textW);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.sharedCached = true;
  staffRespectTexCache.set(text, tex);
  return tex;
}

const customerSpeechTexCache = new Map<string, THREE.CanvasTexture>();

export function createCustomerSpeechBubbleTexture(
  text: string,
  mood: 'order' | 'happy' | 'eating' | 'impatient' | 'angry' = 'order',
  rtl = false
): THREE.CanvasTexture {
  const cleanText = text.trim().slice(0, 72);
  const cacheKey = `${mood}:${rtl ? 'r' : 'l'}:${cleanText}`;
  const cached = customerSpeechTexCache.get(cacheKey);
  if (cached) {
    customerSpeechTexCache.delete(cacheKey);
    customerSpeechTexCache.set(cacheKey, cached);
    return cached;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 148);

  const palette =
    mood === 'happy'
      ? { bg: 'rgba(6, 78, 59, 0.95)', border: '#34d399', fg: '#ecfdf5' }
      : mood === 'eating'
        ? { bg: 'rgba(24, 24, 27, 0.95)', border: '#fbbf24', fg: '#fef3c7' }
        : mood === 'impatient'
          ? { bg: 'rgba(124, 45, 18, 0.95)', border: '#fb923c', fg: '#ffedd5' }
          : mood === 'angry'
            ? { bg: 'rgba(127, 29, 29, 0.96)', border: '#f87171', fg: '#fee2e2' }
            : { bg: 'rgba(15, 23, 42, 0.95)', border: '#f59e0b', fg: '#f8fafc' };

  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';

  // Wrap into up to 2 crisp lines
  const words = cleanText.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width <= 424 || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = w;
      if (lines.length >= 2) break;
    }
  }
  if (line && lines.length < 2) lines.push(line);
  if (lines.length === 0) lines.push(cleanText);

  const maxLineW = Math.max(...lines.map((l) => Math.min(432, Math.ceil(ctx.measureText(l).width))));
  const boxW = Math.max(196, maxLineW + 52);
  const boxH = lines.length > 1 ? 86 : 62;
  const bx = (512 - boxW) / 2;
  const by = lines.length > 1 ? 18 : 34;

  ctx.fillStyle = palette.bg;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 18);
  ctx.fill();

  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Downward speech tail toward customer head
  ctx.fillStyle = palette.bg;
  ctx.beginPath();
  ctx.moveTo(244, by + boxH - 1);
  ctx.lineTo(268, by + boxH - 1);
  ctx.lineTo(256, by + boxH + 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(244, by + boxH);
  ctx.lineTo(256, by + boxH + 16);
  ctx.lineTo(268, by + boxH);
  ctx.stroke();

  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.fg;

  if (lines.length === 1) {
    ctx.fillText(lines[0], 256, by + boxH / 2 + 1, 432);
  } else {
    ctx.fillText(lines[0], 256, by + 28, 432);
    ctx.fillText(lines[1], 256, by + 58, 432);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.sharedCached = true;
  if (customerSpeechTexCache.size >= 64) {
    const oldestKey = customerSpeechTexCache.keys().next().value;
    if (oldestKey) {
      const oldTex = customerSpeechTexCache.get(oldestKey);
      oldTex?.dispose();
      customerSpeechTexCache.delete(oldestKey);
    }
  }
  customerSpeechTexCache.set(cacheKey, tex);
  return tex;
}

export function createPerforatedMeshTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f1014';
  ctx.fillRect(0, 0, 256, 256);

  ctx.globalCompositeOperation = 'destination-out';
  const stepX = 16;
  const stepY = 14;
  for (let row = 0; row < 20; row++) {
    const offsetX = row % 2 === 0 ? 0 : stepX / 2;
    for (let col = -1; col < 18; col++) {
      const cx = col * stepX + offsetX;
      const cy = row * stepY;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createArchedMirrorTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 1024);
  grad.addColorStop(0, '#1f2329');
  grad.addColorStop(0.28, '#2d333d');
  grad.addColorStop(0.55, '#191d23');
  grad.addColorStop(0.82, '#313742');
  grad.addColorStop(1, '#14171c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Diagonal architectural reflection sheen bands
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(-40, 220);
  ctx.lineTo(540, 60);
  ctx.lineTo(540, 175);
  ctx.lineTo(-40, 335);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = 0.08;
  ctx.beginPath();
  ctx.moveTo(-40, 580);
  ctx.lineTo(540, 390);
  ctx.lineTo(540, 470);
  ctx.lineTo(-40, 660);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Subtle crimson bottom reflection hint matching store counter LED
  const redSheen = ctx.createRadialGradient(140, 680, 10, 140, 680, 210);
  redSheen.addColorStop(0, 'rgba(239, 68, 68, 0.22)');
  redSheen.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = redSheen;
  ctx.fillRect(0, 440, 512, 480);

  // Top "Arbish" cursive calligraphy
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic 700 66px "Pacifico", "Brush Script MT", cursive';
  ctx.fillStyle = '#f8fafc';
  ctx.shadowColor = 'rgba(255,255,255,0.45)';
  ctx.shadowBlur = 10;
  ctx.fillText('Arbish', 256, 152);
  ctx.shadowBlur = 0;

  // Arabic poetic calligraphy lines
  ctx.font = '700 28px "Cairo", "Tajawal", sans-serif';
  ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.fillText('تمناك المذاق ولاح نورك في الهنا', 256, 232);
  ctx.font = '600 24px "Cairo", "Tajawal", sans-serif';
  ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.fillText('واختارتك القلوب في أربش للرضا', 256, 274);

  return configureColorTexture(canvas, anisotropy);
}

export function createBeHappySignTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Extruded glossy dark crimson outline
  ctx.font = 'italic 700 108px "Pacifico", "Brush Script MT", cursive';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#7f1d1d';
  ctx.strokeText('Be happy', 256, 134);

  // Bright glossy crimson face
  ctx.shadowColor = 'rgba(239, 68, 68, 0.45)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#dc2626';
  ctx.fillText('Be happy', 256, 128);
  ctx.shadowBlur = 0;

  // Subtle top glossy highlight
  ctx.fillStyle = 'rgba(254, 202, 202, 0.35)';
  ctx.fillText('Be happy', 255, 125);

  return configureColorTexture(canvas, anisotropy);
}

export function createPermitGridTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 768);

  const cols = 2;
  const rows = 3;
  const padX = 24;
  const padY = 24;
  const gapX = 28;
  const gapY = 26;
  const cardW = (512 - padX * 2 - gapX) / cols;
  const cardH = (768 - padY * 2 - gapY * (rows - 1)) / rows;

  const titles = [
    'رخصة بلدية',
    'شهادة صحية',
    'سجل تجاري',
    'تصريح تشغيل',
    'سلامة الغذاء',
    'الهيئة العامة',
  ];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const x = padX + c * (cardW + gapX);
      const y = padY + r * (cardH + gapY);

      // Matte black outer frame
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x, y, cardW, cardH);

      // Crisp white certificate paper
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x + 8, y + 8, cardW - 16, cardH - 16);

      // Header green/blue municipal crest strip
      ctx.fillStyle = idx % 2 === 0 ? '#15803d' : '#1d4ed8';
      ctx.fillRect(x + 16, y + 18, cardW - 32, 16);

      // Title
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.font = '700 18px "Cairo", sans-serif';
      ctx.fillText(titles[idx] || 'رخصة رسمية', x + cardW / 2, y + 54);

      // Simulated document lines
      ctx.fillStyle = '#cbd5e1';
      for (let line = 0; line < 5; line++) {
        ctx.fillRect(x + 22, y + 76 + line * 16, cardW - 44 - (line % 2) * 24, 6);
      }

      // Official stamp corner
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + 44, y + cardH - 36, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  return configureColorTexture(canvas, anisotropy);
}

export function createYellowArabicNoticeTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 182);

  ctx.fillStyle = '#111827';
  ctx.textAlign = 'center';
  ctx.font = '800 32px "Cairo", sans-serif';
  ctx.fillText('تنبيه للزوار', 128, 66);
  ctx.font = '700 22px "Cairo", sans-serif';
  ctx.fillText('يرجى الالتزام بالنظام', 128, 114);
  ctx.font = '700 18px "Cairo", sans-serif';
  ctx.fillText('المكان مراقب بالكاميرات', 128, 152);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Vertical architectural uplight beam wash texture (bright concentrated lens flare at bottom
 * widening softly upward with zero hard edge clipping).
 */
export function createColumnBeamTexture(rgb: [number, number, number]): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const [r, g, b] = rgb;

  for (let py = 0; py < h; py++) {
    // v = 0 at top of beam, 1 at bottom floodlight lens
    const fromBottom = 1 - py / (h - 1);
    // Vertical intensity: intense right above lens, gradual wash up the column shaft
    const verticalFalloff = Math.pow(1 - fromBottom, 1.35) * 0.85 + (1 - fromBottom) * 0.15;
    // Beam half-width grows smoothly from narrow lens at bottom to wide wash at top
    const halfWidth = 0.14 + fromBottom * 0.34;
    for (let px = 0; px < w; px++) {
      const u = (px / (w - 1)) * 2 - 1; // -1..+1
      const normDist = Math.abs(u) / halfWidth;
      const radialFalloff = Math.exp(-normDist * normDist * 2.4);
      // Taper very bottom edge slightly so lens housing joins smoothly
      const baseFade = Math.min(1, fromBottom * 18);
      const alpha = Math.max(0, Math.min(255, Math.round(verticalFalloff * radialFalloff * baseFade * 235)));
      const idx = (py * w + px) * 4;
      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = alpha;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Overhead NIKAI Channel 1 CCTV monitor screen showing wide-angle view of the Arbish lounge
 */
export function createCctvFeedTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  // Tile floor perspective background
  ctx.fillStyle = '#d4d4d8';
  ctx.fillRect(0, 0, 512, 320);

  // Subtle floor tile perspective lines
  ctx.strokeStyle = 'rgba(82, 82, 91, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(256 + (i - 4) * 38, 40);
    ctx.lineTo(256 + (i - 4) * 90, 320);
    ctx.stroke();
  }
  for (let y = 70; y < 320; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Side walls in CCTV view
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(0, 0, 92, 320);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(420, 0, 92, 320);

  // Mini cafe tables + colorful chairs visible on camera
  const tables = [
    { x: 205, y: 120, r: 18, c1: '#f472b6', c2: '#facc15' },
    { x: 270, y: 155, r: 22, c1: '#facc15', c2: '#f472b6' },
    { x: 335, y: 200, r: 26, c1: '#f472b6', c2: '#52525b' },
    { x: 220, y: 245, r: 28, c1: '#facc15', c2: '#f472b6' },
  ];
  for (const tb of tables) {
    ctx.fillStyle = tb.c1;
    ctx.beginPath();
    ctx.arc(tb.x - tb.r - 12, tb.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tb.c2;
    ctx.beginPath();
    ctx.arc(tb.x + tb.r + 12, tb.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(tb.x, tb.y, tb.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Corner green potted plant
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(412, 268, 22, 0, Math.PI * 2);
  ctx.fill();

  // Top & Bottom CCTV HUD overlays ("Channel1" bottom-left, timestamp top-right)
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, 512, 26);
  ctx.fillRect(0, 294, 512, 26);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 13px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('CAM-01 · ARBISH MAKKAH', 500, 18);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(16, 13, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e5e7eb';
  ctx.fillText('REC LIVE', 26, 18);
  ctx.fillText('Channel1', 12, 312);

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Akoya 330ml x 40 Water Carton, Glass Pepsi/7Up 24-pack, or SunTop Carton
 */
export function createWaterCaseTexture(
  anisotropy = 4,
  brand: 'akoya' | 'pepsi-pack' | 'suntop'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  if (brand === 'akoya') {
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, 256, 26);
    ctx.fillRect(0, 134, 256, 26);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 32px "Cairo", sans-serif';
    ctx.fillText('اكويا', 78, 76);
    ctx.font = '800 22px "Outfit", sans-serif';
    ctx.fillText('AKOYA', 178, 76);
    ctx.fillStyle = '#bfdbfe';
    ctx.font = '700 14px "Outfit", sans-serif';
    ctx.fillText('40 x 330 ml · Bottled Water', 128, 112);
    // White barcode corner
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(192, 92, 48, 22);
    ctx.fillStyle = '#111827';
    for (let bx = 196; bx < 236; bx += 4) {
      ctx.fillRect(bx, 95, 2, 16);
    }
  } else if (brand === 'suntop') {
    ctx.fillStyle = '#f97316';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 0, 256, 32);
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.font = '900 34px "Outfit", sans-serif';
    ctx.fillText('SUNTOP', 128, 92);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 13px "Outfit", sans-serif';
    ctx.fillText('Every freshness in every sip', 128, 126);
  } else {
    // 24-pack glass Pepsi/7Up cardboard tray + shrink wrap highlight
    ctx.fillStyle = '#c29b6f';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#111827';
    ctx.fillRect(10, 12, 236, 98);
    // Visible bottle necks in shrink wrap
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#166534' : '#0f172a';
      ctx.fillRect(20 + i * 38, 18, 24, 88);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(26 + i * 38, 18, 12, 14);
    }
    ctx.fillStyle = '#18181b';
    ctx.textAlign = 'center';
    ctx.font = '900 22px "Outfit", sans-serif';
    ctx.fillText('24 × GLASS', 128, 142);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 25kg Modern Mills Flour Sack (Photo 5)
 */
export function createFlourSackTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f5f0e6';
  ctx.fillRect(0, 0, 256, 192);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 26, 256, 12);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 154, 256, 12);

  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'center';
  ctx.font = '800 24px "Cairo", sans-serif';
  ctx.fillText('المطاحن الحديثة', 128, 86);
  ctx.font = '800 20px "Outfit", sans-serif';
  ctx.fillText('MODERN MILLS', 128, 118);
  ctx.fillStyle = '#b45309';
  ctx.font = '700 14px "Outfit", sans-serif';
  ctx.fillText('PREMIUM FLOUR · 25 KG', 128, 144);

  return configureColorTexture(canvas, anisotropy);
}

/**
 * White General Super Beverage Cooler Header (Photo 6)
 */
export function createGeneralFridgeHeaderTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 80;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 80);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 76);

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.ellipse(216, 40, 26, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.textAlign = 'center';
  ctx.font = '800 10px "Outfit", sans-serif';
  ctx.fillText('GENERAL', 216, 43);

  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.font = '800 20px "Outfit", sans-serif';
  ctx.fillText('COLD DRINKS', 18, 36);
  ctx.fillStyle = '#ea580c';
  ctx.font = '800 16px "Outfit", sans-serif';
  ctx.fillText('SUNTOP · WATER', 18, 60);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

const sunTopCartonTexCache = new Map<string, THREE.CanvasTexture>();

export function createSunTopCartonTexture(
  baseHex = 0xea580c,
  flavorText = 'ORANGE',
  anisotropy = 4
): THREE.CanvasTexture {
  const key = `${baseHex}_${flavorText}`;
  const cached = sunTopCartonTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  const [r, g, b] = hexToRgb(baseHex);

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, rgbStr(Math.min(255, r + 24), Math.min(255, g + 24), Math.min(255, b + 24)));
  grad.addColorStop(0.55, rgbStr(r, g, b));
  grad.addColorStop(1, rgbStr(r * 0.72, g * 0.72, b * 0.72));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);

  // Diagonal sunburst rays
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(128, 128);
    const a1 = (i / 10) * Math.PI * 2;
    const a2 = a1 + 0.24;
    ctx.lineTo(128 + Math.cos(a1) * 260, 128 + Math.sin(a1) * 260);
    ctx.lineTo(128 + Math.cos(a2) * 260, 128 + Math.sin(a2) * 260);
    ctx.closePath();
    ctx.fill();
  }

  // Classic Sun Top green sunburst header ribbon
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.roundRect(22, 42, 212, 74, 18);
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.textAlign = 'center';
  ctx.font = '900 42px "Outfit", sans-serif';
  ctx.fillText('SUNTOP', 128, 92);

  // Juicy fruit emblem circle
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(128, 224, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = rgbStr(r * 0.85, g * 0.85, b * 0.85);
  ctx.beginPath();
  ctx.arc(128, 224, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px "Outfit", sans-serif';
  ctx.fillText(flavorText, 128, 232);

  // Bottom bar
  ctx.fillStyle = 'rgba(15,23,42,0.75)';
  ctx.fillRect(0, 336, 256, 48);
  ctx.fillStyle = '#fef08a';
  ctx.font = '700 18px "Outfit", sans-serif';
  ctx.fillText('250 ml · FRUIT DRINK', 128, 366);

  const tex = configureColorTexture(canvas, anisotropy);
  sunTopCartonTexCache.set(key, tex);
  return tex;
}

/**
 * General Tech Floor Water Dispenser Front Label + Yellow Warning (Photo 1)
 */
export function createGeneralWaterCoolerStickerTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(18, 34, 86, 52);
  ctx.fillStyle = '#111827';
  ctx.font = '900 14px "Outfit", sans-serif';
  ctx.fillText('WARNING!', 24, 58);
  ctx.font = '700 10px "Outfit", sans-serif';
  ctx.fillText('HOT WATER', 24, 76);

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 18px "Outfit", sans-serif';
  ctx.fillText('GENERAL TECH', 120, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Branded Red-on-White Arbish Wrapping Paper Stack (Photo 2)
 */
export function createWrapPaperStackTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#F8F6F2';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#DC2626';
    ctx.font = '400 28px "Sacramento", "Brush Script MT", cursive';
    ctx.textAlign = 'center';
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 5; col++) {
        ctx.save();
        ctx.translate(24 + col * 54 + (row % 2) * 18, 26 + row * 44);
        ctx.rotate(-0.32);
        ctx.fillText('Arbish', 0, 0);
        ctx.restore();
      }
    }
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Stainless Refrigerated Under-Grill Chef Base Front Texture:
 * two left stainless cabinet doors + right perforated compressor grille & digital controller (Photo)
 */
export function createGrillBaseGrilleTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Brushed stainless base frame
  const bg = ctx.createLinearGradient(0, 0, 512, 256);
  bg.addColorStop(0, '#B4BBC4');
  bg.addColorStop(0.5, '#C8CFD8');
  bg.addColorStop(1, '#9CA3AF');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Two left stainless cabinet doors with recessed handles & seams
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 12, 148, 232);
  ctx.strokeRect(164, 12, 148, 232);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(142, 28, 6, 92);
  ctx.fillRect(172, 28, 6, 92);

  // Right compressor bay housing
  ctx.strokeRect(322, 12, 180, 232);

  // Black digital thermostat controller at top of compressor bay
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(366, 22, 92, 24);
  ctx.fillStyle = '#EF4444';
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('02.5°C', 412, 39);

  // Upper & lower square perforated louver grids
  const drawPunchGrid = (gx: number, gy: number, gw: number, gh: number) => {
    ctx.fillStyle = '#1E293B';
    for (let y = gy; y < gy + gh; y += 9) {
      for (let x = gx; x < gx + gw; x += 9) {
        ctx.fillRect(x, y, 5, 5);
      }
    }
  };
  drawPunchGrid(342, 60, 140, 74);
  drawPunchGrid(342, 156, 140, 74);

  // Tiny center manufacturer badge
  ctx.fillStyle = '#7F1D1D';
  ctx.beginPath();
  ctx.ellipse(412, 144, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Iconic White Kraft Takeout Paper Bag with Big Vertical Red "ARBISH" + Black "BITES"
 * matching the row of standing bags on the stainless prep rack in the real kitchen photo.
 */
export function createArbishPaperBagTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    // Crisp white kraft paper base
    ctx.fillStyle = '#F8F7F4';
    ctx.fillRect(0, 0, 256, 384);

    // Subtle vertical kraft paper shadow fold at bottom/edges
    const edgeGrad = ctx.createLinearGradient(0, 0, 256, 0);
    edgeGrad.addColorStop(0, 'rgba(0,0,0,0.08)');
    edgeGrad.addColorStop(0.08, 'rgba(0,0,0,0)');
    edgeGrad.addColorStop(0.92, 'rgba(0,0,0,0)');
    edgeGrad.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, 256, 384);

    // Subtle burger doodle sketch on upper-left in dark charcoal line-art
    ctx.save();
    ctx.strokeStyle = 'rgba(39, 39, 42, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(64, 108, 42, Math.PI, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeRect(20, 114, 88, 12);
    ctx.strokeRect(24, 130, 80, 14);
    ctx.restore();

    // Big Bold Vertical Red "ARBISH" on right half + Black "BITES" beside it
    ctx.save();
    ctx.translate(168, 196);
    ctx.rotate(Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#D92318';
    ctx.font = '900 72px "Outfit", "Arial Black", sans-serif';
    ctx.fillText('ARBISH', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(108, 255);
    ctx.rotate(Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#18181B';
    ctx.font = '900 36px "Outfit", sans-serif';
    ctx.fillText('BITES', 0, 0);
    ctx.restore();
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Commercial Grey Kitchen Trash Bin Front Label Decal
 */
export function createTrashBinFrontTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3F444E';
  ctx.fillRect(0, 0, 256, 384);

  // Subtle ribbed vertical body highlight
  ctx.fillStyle = '#32363F';
  ctx.fillRect(14, 16, 228, 352);
  ctx.fillStyle = '#474D58';
  ctx.fillRect(22, 24, 212, 336);

  // White waste/recycle icon badge on front
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(74, 108, 108, 132);
  ctx.fillStyle = '#1E293B';
  ctx.font = '900 18px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WASTE', 128, 136);
  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.arc(128, 178, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 24px "Outfit", sans-serif';
  ctx.fillText('♻', 128, 187);
  ctx.fillStyle = '#1E293B';
  ctx.font = '700 16px "Cairo", sans-serif';
  ctx.fillText('نفايات', 128, 225);

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Tall Royal-Blue "Centra" Glass-Door Beverage Chiller Side Panel Texture
 */
export function createCentraFridgeSideTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 512);
  grad.addColorStop(0, '#1D4ED8');
  grad.addColorStop(0.55, '#1E40AF');
  grad.addColorStop(1, '#172554');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Subtle brushed blue metallic accent frame
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.32)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 236, 492);

  // Vertical crisp white "Centra" wordmark matching the photo
  ctx.save();
  ctx.translate(128, 250);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 62px "Outfit", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Centra', 0, 0);
  ctx.restore();

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Framed Kitchen Handwashing Safety Poster Texture above Back Wash Sink
 */
export function createHandwashChartTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 180);

  ctx.fillStyle = '#F8FAFC';
  ctx.textAlign = 'center';
  ctx.font = '800 18px "Cairo", "Outfit", sans-serif';
  ctx.fillText('غسل اليدين · HANDWASH', 128, 34);

  // 4 clean visual step tiles
  const labels = ['1. WET', '2. SOAP', '3. SCRUB', '4. RINSE'];
  labels.forEach((lbl, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 22 + col * 112;
    const y = 52 + row * 62;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x, y, 100, 50);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 100, 50);
    ctx.fillStyle = '#7DD3FC';
    ctx.beginPath();
    ctx.arc(x + 22, y + 25, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 13px "Outfit", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(lbl, x + 38, y + 29);
  });

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Wall-Mounted Digital Temperature Controller ("18") beside Water Dispenser
 */
export function createDigitalThermostatTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 120, 120);

  // Dark LED screen window with red "18"
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(22, 22, 84, 42);
  ctx.fillStyle = '#EF4444';
  ctx.font = '900 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('18°', 64, 53);

  // Control buttons
  [30, 64, 98].forEach((bx) => {
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(bx, 92, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Rear Staff & Owner Parking Lot Signpost Texture
 */
export function createBackParkingSignTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 512, 384);

    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 488, 360);

    // Blue P Badge
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.roundRect(196, 36, 120, 120, 20);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 84px "Outfit", sans-serif';
    ctx.fillText('P', 256, 126);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 36px "Outfit", sans-serif';
    ctx.fillText('REAR STAFF PARKING', 256, 224);

    ctx.fillStyle = '#7DD3FC';
    ctx.font = '700 30px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('مواقف الموظفين والمالك الخلفية', 256, 286);

    ctx.fillStyle = '#FBBF24';
    ctx.font = '700 22px "Outfit", sans-serif';
    ctx.fillText('ARBISH BITES · SERVICE & OWNER LOT', 256, 340);
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/**
 * Custom Saudi-Style Aluminum License Plate Texture for Player's Personal Car
 */
export function createCustomLicensePlateTexture(
  plateText: string,
  anisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  const clean =
    plateText
      .toUpperCase()
      .replace(/[^A-Z0-9 -]/g, '')
      .trim()
      .slice(0, 8) || 'ARBISH';

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 256, 64);

  // Outer stamped plate border
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 250, 58);

  // Right Saudi KSA green badge strip
  ctx.fillStyle = '#15803D';
  ctx.fillRect(210, 5, 41, 54);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '900 13px "Outfit", sans-serif';
  ctx.fillText('KSA', 230, 29);
  ctx.font = '700 10px "Cairo", sans-serif';
  ctx.fillText('السعودية', 230, 48);

  // Bold embossed plate characters
  ctx.fillStyle = '#09090B';
  ctx.font =
    clean.length >= 7
      ? '900 30px "JetBrains Mono", monospace'
      : '900 34px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clean, 108, 34);

  return configureColorTexture(canvas, anisotropy);
}

/**
 * Light warm off-white / cream veined marble texture for the mezzanine staircase treads & risers.
 */
export function createStairMarbleTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E3DED5';
  ctx.fillRect(0, 0, 512, 512);

  let seed = 8137;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Soft cloudy stone patches
  for (let i = 0; i < 22; i++) {
    const cx = nextRand() * 512;
    const cy = nextRand() * 512;
    const rad = 50 + nextRand() * 90;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    if (i % 2 === 0) {
      g.addColorStop(0, 'rgba(182, 174, 162, 0.14)');
      g.addColorStop(1, 'rgba(182, 174, 162, 0)');
    } else {
      g.addColorStop(0, 'rgba(250, 247, 240, 0.18)');
      g.addColorStop(1, 'rgba(250, 247, 240, 0)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Organic angular branching marble veins matching the stair photo
  const drawVein = (
    x0: number,
    y0: number,
    steps: number,
    angle: number,
    width: number,
    alpha: number
  ) => {
    let x = x0;
    let y = y0;
    let a = angle;
    ctx.save();
    ctx.strokeStyle = `rgba(92, 87, 81, ${alpha})`;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < steps; s++) {
      a += (nextRand() - 0.48) * 0.85;
      const seg = 16 + nextRand() * 24;
      x += Math.cos(a) * seg;
      y += Math.sin(a) * seg;
      ctx.lineTo(x, y);
      if (width > 1.2 && nextRand() > 0.72) {
        drawVein(x, y, Math.max(3, Math.floor(steps * 0.45)), a + (nextRand() - 0.5) * 1.4, width * 0.58, alpha * 0.75);
      }
    }
    ctx.stroke();
    ctx.restore();
  };

  for (let v = 0; v < 9; v++) {
    drawVein(
      nextRand() * 512,
      nextRand() * 512,
      9 + Math.floor(nextRand() * 6),
      nextRand() * Math.PI * 2,
      1.6 + nextRand() * 1.1,
      0.46
    );
  }

  // Subtle center vertical joint accent matching two stone slab halves
  ctx.strokeStyle = 'rgba(110, 102, 94, 0.34)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.stroke();

  return configureColorTexture(canvas, anisotropy, 1, 1);
}

/**
 * Glowing neon-red "SMASH TO PERFECTION" fascia sign mounted across the mezzanine balcony edge.
 */
export function createSmashPerfectionTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const W = 2048;
  const H = 192;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const cCtx = colorCanvas.getContext('2d')!;

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = W;
  glowCanvas.height = H;
  const gCtx = glowCanvas.getContext('2d')!;

  const draw = () => {
    cCtx.clearRect(0, 0, W, H);
    gCtx.fillStyle = '#000000';
    gCtx.fillRect(0, 0, W, H);

    const drawSpacedLine = (ctx: CanvasRenderingContext2D, isGlow: boolean) => {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '300 94px "Outfit", "Plus Jakarta Sans", sans-serif';
      const label = 'SMASH    TO    PERFECTION';
      const chars = label.split('');
      const track = 16;
      const widths = chars.map((ch) => ctx.measureText(ch).width);
      const totalW = widths.reduce((a, b) => a + b, 0) + track * (chars.length - 1);
      let cursorX = (W - totalW) / 2;
      const cy = H / 2 + 4;

      chars.forEach((ch, idx) => {
        const w = widths[idx];
        const x = cursorX + w / 2;
        cursorX += w + track;
        if (ch === ' ') return;

        ctx.shadowColor = '#FF2A1F';
        ctx.shadowBlur = isGlow ? 26 : 16;
        ctx.strokeStyle = '#FF3B30';
        ctx.lineWidth = isGlow ? 7.5 : 6.0;
        ctx.strokeText(ch, x, cy);

        ctx.shadowBlur = isGlow ? 10 : 6;
        ctx.fillStyle = isGlow ? '#FF7B72' : '#FFE4E0';
        ctx.fillText(ch, x, cy);
      });
      ctx.restore();
    };

    drawSpacedLine(cCtx, false);
    drawSpacedLine(gCtx, true);
  };

  draw();
  const map = configureColorTexture(colorCanvas, anisotropy);
  const emissiveMap = configureColorTexture(glowCanvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      map.needsUpdate = true;
      emissiveMap.needsUpdate = true;
    });
  }
  return { map, emissiveMap };
}

/**
 * Saudi green highway overhead directional sign for the Makkah expressways.
 */
export function createHighwaySignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#065F46';
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 492, 172);

  // Saudi Highway route shield badge (15)
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.roundRect(28, 32, 66, 62, 10);
  ctx.fill();
  ctx.strokeStyle = '#09090B';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#09090B';
  ctx.font = '800 32px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('15', 61, 64);

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('طريق مكة · جدة السريع', 112, 60);

  ctx.font = '800 24px "Outfit", sans-serif';
  ctx.fillStyle = '#FDE68A';
  ctx.fillText('MAKKAH EXPRESSWAY  ↗', 112, 114);

  ctx.font = '600 18px "Outfit", sans-serif';
  ctx.fillStyle = '#D1FAE5';
  ctx.fillText('AL-NASEEM EXIT  500m   ·   AL-HARAM  4 km', 28, 156);

  return configureColorTexture(canvas, anisotropy);
}

function drawSheruFasciaLogo(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isEmissive: boolean
) {
  if (isEmissive) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
  } else {
    // Rich obsidian-gold aluminum cladding matching storefront proportions (2628x400)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#090807');
    bgGrad.addColorStop(0.55, '#12100C');
    bgGrad.addColorStop(1, '#070605');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.08)';
    ctx.lineWidth = 2;
    [133, 267].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    });
    [438, 876, 1314, 1752, 2190].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    });
  }

  // Warm royal gold & champagne halo behind sign center
  const goldHalo = ctx.createRadialGradient(1290, 190, 32, 1290, 190, 560);
  goldHalo.addColorStop(0, isEmissive ? 'rgba(250, 204, 21, 0.34)' : 'rgba(245, 158, 11, 0.42)');
  goldHalo.addColorStop(0.55, 'rgba(217, 119, 6, 0.14)');
  goldHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = goldHalo;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(1314, 200);
  ctx.scale(1.16, 1.14);
  ctx.translate(-1314, -190);

  // Left Gold Royal Lion Crown Emblem
  ctx.save();
  ctx.translate(778, 186);
  ctx.shadowColor = '#FBBF24';
  ctx.shadowBlur = isEmissive ? 14 : 18;
  ctx.strokeStyle = '#FACC15';
  ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Stylized 3-peak crown inside crest
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.moveTo(-40, 20);
  ctx.lineTo(-44, -20);
  ctx.lineTo(-18, 0);
  ctx.lineTo(0, -34);
  ctx.lineTo(18, 0);
  ctx.lineTo(44, -20);
  ctx.lineTo(40, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-38, 25, 76, 10);
  ctx.restore();

  // Glowing Gold Wordmark: "SHERU" + upper-right "Bites"
  ctx.save();
  ctx.shadowColor = '#F59E0B';
  ctx.shadowBlur = isEmissive ? 20 : 24;
  const wordGrad = ctx.createLinearGradient(0, 80, 0, 250);
  wordGrad.addColorStop(0, '#FEF08A');
  wordGrad.addColorStop(0.45, '#FACC15');
  wordGrad.addColorStop(1, '#D97706');
  ctx.fillStyle = wordGrad;
  ctx.font = '800 154px "Outfit", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('SHERU', 892, 232);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#FEF9C3';
  ctx.strokeText('SHERU', 892, 232);
  ctx.restore();

  // Crisp glowing cream-white cursive "Bites" tucked to upper-right of SHERU
  ctx.save();
  ctx.translate(1598, 102);
  ctx.rotate(-0.09);
  ctx.shadowColor = 'rgba(254, 243, 199, 0.96)';
  ctx.shadowBlur = isEmissive ? 16 : 18;
  ctx.fillStyle = '#FFFBEB';
  ctx.font = '400 92px "Sacramento", "Brush Script MT", cursive';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Bites', 0, 0);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#FEF08A';
  ctx.strokeText('Bites', 0, 0);
  ctx.restore();

  // Subtitle: "ARBAN TARBAN EMPIRE · شيرو بايتس"
  ctx.save();
  ctx.shadowColor = 'rgba(253, 230, 138, 0.9)';
  ctx.shadowBlur = isEmissive ? 12 : 14;
  ctx.fillStyle = '#FEF3C7';
  ctx.font = '700 40px "Outfit", "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedCenteredText(ctx, 'BURGERS & LUXURY · SHERU BITES', 1314, 316, 6);
  ctx.restore();

  ctx.restore();
}

export function createSheruFacadeSignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2628;
  canvas.height = 400;
  const ctx = canvas.getContext('2d')!;

  drawSheruFasciaLogo(ctx, canvas.width, canvas.height, false);
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      drawSheruFasciaLogo(ctx, canvas.width, canvas.height, false);
      tex.needsUpdate = true;
    });
  }
  return tex;
}

export function createSheruSignEmissiveTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2628;
  canvas.height = 400;
  const ctx = canvas.getContext('2d')!;

  drawSheruFasciaLogo(ctx, canvas.width, canvas.height, true);
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      drawSheruFasciaLogo(ctx, canvas.width, canvas.height, true);
      tex.needsUpdate = true;
    });
  }
  return tex;
}

export function createSheruBladeSignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    ctx.clearRect(0, 0, 512, 512);
    // Outer champagne-gold acrylic rim
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(256, 256, 254, 0, Math.PI * 2);
    ctx.fill();

    // Inner deep obsidian-onyx disc
    ctx.fillStyle = '#11100D';
    ctx.beginPath();
    ctx.arc(256, 256, 224, 0, Math.PI * 2);
    ctx.fill();

    // Royal Crown Icon
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(192, 168);
    ctx.lineTo(182, 108);
    ctx.lineTo(222, 138);
    ctx.lineTo(256, 86);
    ctx.lineTo(290, 138);
    ctx.lineTo(330, 108);
    ctx.lineTo(320, 168);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(194, 174, 124, 14);

    // Burger emblem line art
    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(166, 240);
    ctx.lineTo(346, 240);
    ctx.bezierCurveTo(346, 190, 166, 190, 166, 240);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(162, 254, 188, 22, 10);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FACC15';
    ctx.font = '800 58px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SHERU', 256, 350);

    ctx.fillStyle = '#FFFBEB';
    ctx.font = '400 42px "Sacramento", "Brush Script MT", cursive';
    ctx.fillText('Bites', 256, 392);

    ctx.font = '700 17px "Outfit", sans-serif';
    drawTrackedCenteredText(ctx, 'TYCOON EDITION', 256, 426, 2.2);
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

let sheruSuitTexCache: THREE.CanvasTexture | null = null;
export function createSheruSuitTexture(anisotropy: number): THREE.CanvasTexture {
  if (sheruSuitTexCache) return sheruSuitTexCache;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Crisp ivory-white wool tailored jacket base
  ctx.fillStyle = '#F3F4F6';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven tailoring sheen & shading
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(148,163,184,0.06)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, y, 512, 1.5);
  }

  // Subtle shoulder/torso tailoring shade on sides & back
  const sideShade = ctx.createLinearGradient(0, 0, 512, 0);
  sideShade.addColorStop(0, 'rgba(148,163,184,0.14)');
  sideShade.addColorStop(0.28, 'rgba(255,255,255,0)');
  sideShade.addColorStop(0.5, 'rgba(255,255,255,0.1)');
  sideShade.addColorStop(0.72, 'rgba(255,255,255,0)');
  sideShade.addColorStop(1, 'rgba(148,163,184,0.14)');
  ctx.fillStyle = sideShade;
  ctx.fillRect(0, 0, 512, 512);

  // Inner Dress Shirt V-opening
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(216, 10);
  ctx.lineTo(296, 10);
  ctx.lineTo(256, 168);
  ctx.closePath();
  ctx.fill();

  // Champagne-gold silk necktie + metallic tie clip
  const tieGrad = ctx.createLinearGradient(246, 20, 266, 165);
  tieGrad.addColorStop(0, '#EAB308');
  tieGrad.addColorStop(0.5, '#D4AF37');
  tieGrad.addColorStop(1, '#A16207');
  ctx.fillStyle = tieGrad;
  ctx.beginPath();
  ctx.moveTo(246, 20);
  ctx.lineTo(266, 20);
  ctx.lineTo(269, 148);
  ctx.lineTo(256, 168);
  ctx.lineTo(243, 148);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(245, 86, 22, 6);

  // Crisp Tailored White Waistcoat inside the open jacket
  ctx.fillStyle = '#ECEEF2';
  ctx.beginPath();
  ctx.moveTo(212, 74);
  ctx.lineTo(256, 152);
  ctx.lineTo(300, 74);
  ctx.lineTo(304, 392);
  ctx.lineTo(276, 412);
  ctx.lineTo(256, 378);
  ctx.lineTo(236, 412);
  ctx.lineTo(208, 392);
  ctx.closePath();
  ctx.fill();

  // Waistcoat contour seams & 5 pearl buttons
  ctx.strokeStyle = 'rgba(148,163,184,0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  for (let i = 0; i < 5; i++) {
    const by = 178 + i * 38;
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.arc(256, by, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Open White Blazer Lapels framing the waistcoat cleanly
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(212, 12);
  ctx.lineTo(174, 134);
  ctx.lineTo(206, 250);
  ctx.lineTo(214, 78);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(300, 12);
  ctx.lineTo(338, 134);
  ctx.lineTo(306, 250);
  ctx.lineTo(298, 78);
  ctx.closePath();
  ctx.fill();

  // Delicate lapel shadow stitch lines & open front blazer hem lines
  ctx.strokeStyle = 'rgba(100,116,139,0.34)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(176, 134);
  ctx.lineTo(206, 252);
  ctx.lineTo(198, 496);
  ctx.moveTo(336, 134);
  ctx.lineTo(306, 252);
  ctx.lineTo(314, 496);
  ctx.stroke();

  // Left chest welt pocket & folded brown-gold silk pocket square
  ctx.fillStyle = '#A16207';
  ctx.beginPath();
  ctx.moveTo(290, 168);
  ctx.lineTo(308, 148);
  ctx.lineTo(324, 162);
  ctx.lineTo(332, 168);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(286, 170);
  ctx.lineTo(336, 170);
  ctx.stroke();

  // Hip flap pockets
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(142, 338, 46, 12);
  ctx.fillRect(324, 338, 46, 12);

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  sheruSuitTexCache = tex;
  return tex;
}

const lionFurTexCache = new Map<'white' | 'silver', THREE.CanvasTexture>();
export function createLionFurTexture(
  anisotropy: number,
  variant: 'white' | 'silver'
): THREE.CanvasTexture {
  const cached = lionFurTexCache.get(variant);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (variant === 'white') {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.55, '#F8FAFC');
    grad.addColorStop(1, '#E2E8F0');
  } else {
    grad.addColorStop(0, '#F1F5F9');
    grad.addColorStop(0.55, '#CBD5E1');
    grad.addColorStop(1, '#94A3B8');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Soft brushed directional lion fur strands
  for (let i = 0; i < 950; i++) {
    const x = (i * 47) % 256;
    const y = (i * 89) % 256;
    const len = 10 + (i % 16);
    ctx.strokeStyle =
      i % 2 === 0
        ? variant === 'white'
          ? 'rgba(203, 213, 225, 0.34)'
          : 'rgba(100, 116, 139, 0.28)'
        : 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (i % 5) - 2, y + len);
    ctx.stroke();
  }

  const tex = configureColorTexture(canvas, anisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.userData.sharedCached = true;
  lionFurTexCache.set(variant, tex);
  return tex;
}

const sheruApronTexCache = new Map<string, THREE.CanvasTexture>();
export function createSheruApronTexture(
  variant: Exclude<ApronStyleId, 'role-default'>,
  anisotropy: number
): THREE.CanvasTexture {
  const cached = sheruApronTexCache.get(variant);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    const isIvory = variant === 'sheru-royal-ivory';
    const isCrimson = variant === 'sheru-crimson-boss';

    // 1. Rich Apron Fabric Base
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    if (isIvory) {
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(0.6, '#F8FAFC');
      bg.addColorStop(1, '#E2E8F0');
    } else if (isCrimson) {
      bg.addColorStop(0, '#991B1B');
      bg.addColorStop(0.55, '#7F1D1D');
      bg.addColorStop(1, '#450A0A');
    } else {
      bg.addColorStop(0, '#141418');
      bg.addColorStop(0.55, '#0B0B0F');
      bg.addColorStop(1, '#050507');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle fabric twill weave
    for (let y = 0; y < 512; y += 4) {
      ctx.fillStyle = isIvory ? 'rgba(148,163,184,0.06)' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(0, y, 512, 1.5);
    }

    // 2. Gold Metallic Piping Frame
    ctx.strokeStyle = isIvory ? '#D97706' : '#FACC15';
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, 476, 476);

    ctx.strokeStyle = isIvory ? 'rgba(217, 119, 6, 0.45)' : 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(32, 32, 448, 448);

    // 3. Royal Lion Crown Emblem (center top)
    ctx.save();
    ctx.fillStyle = isIvory ? '#D97706' : '#FACC15';
    ctx.beginPath();
    ctx.moveTo(200, 126);
    ctx.lineTo(192, 74);
    ctx.lineTo(226, 100);
    ctx.lineTo(256, 56);
    ctx.lineTo(286, 100);
    ctx.lineTo(320, 74);
    ctx.lineTo(312, 126);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(202, 132, 108, 12);
    ctx.restore();

    // 4. Custom Branded Wordmark: "SHERU" + "Bites"
    ctx.textAlign = 'center';
    ctx.fillStyle = isIvory ? '#0F172A' : '#FACC15';
    ctx.font = '800 66px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SHERU', 256, 218);

    ctx.fillStyle = isIvory ? '#B45309' : '#FFFBEB';
    ctx.font = '400 50px "Sacramento", "Brush Script MT", cursive';
    ctx.fillText('Bites', 256, 266);

    ctx.fillStyle = isIvory ? '#475569' : '#E2E8F0';
    ctx.font = '700 18px "Outfit", sans-serif';
    drawTrackedCenteredText(ctx, 'ROYAL CREW', 256, 304, 4);

    // 5. Gold-Stitched Lower Apron Pocket
    ctx.fillStyle = isIvory
      ? 'rgba(226, 232, 240, 0.9)'
      : isCrimson
        ? 'rgba(69, 10, 10, 0.85)'
        : 'rgba(24, 24, 27, 0.92)';
    ctx.beginPath();
    ctx.roundRect(110, 342, 292, 118, 16);
    ctx.fill();
    ctx.strokeStyle = isIvory ? '#D97706' : '#FACC15';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Gold pocket divider + twin rivets
    ctx.beginPath();
    ctx.moveTo(256, 344);
    ctx.lineTo(256, 458);
    ctx.stroke();

    [126, 386].forEach((rx) => {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(rx, 358, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  sheruApronTexCache.set(variant, tex);
  return tex;
}

const sheruCapTexCache = new Map<string, THREE.CanvasTexture>();
export function createSheruCapTexture(
  variant: Exclude<CapStyleId, 'role-default'>,
  anisotropy: number
): THREE.CanvasTexture {
  const cached = sheruCapTexCache.get(variant);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const draw = () => {
    const isIvory = variant === 'sheru-ivory-cap';
    const isGoldVisor = variant === 'sheru-gold-visor';

    ctx.fillStyle = isIvory ? '#F8FAFC' : isGoldVisor ? '#18181B' : '#0B0B0F';
    ctx.fillRect(0, 0, 256, 256);

    // Circular gold embroidered crest shield on cap front
    ctx.fillStyle = isIvory ? '#111827' : '#09090B';
    ctx.beginPath();
    ctx.arc(128, 128, 102, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(128, 128, 98, 0, Math.PI * 2);
    ctx.stroke();

    // Crown icon inside crest
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(88, 114);
    ctx.lineTo(82, 74);
    ctx.lineTo(106, 94);
    ctx.lineTo(128, 62);
    ctx.lineTo(150, 94);
    ctx.lineTo(174, 74);
    ctx.lineTo(168, 114);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(90, 118, 76, 8);

    // Bold "SHERU" + "Bites" monogram
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FACC15';
    ctx.font = '800 36px "Outfit", sans-serif';
    ctx.fillText('SHERU', 128, 162);

    ctx.fillStyle = '#FFFBEB';
    ctx.font = '400 28px "Sacramento", "Brush Script MT", cursive';
    ctx.fillText('Bites', 128, 192);
  };

  draw();
  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  sheruCapTexCache.set(variant, tex);
  return tex;
}

let cachedArbishStaffCapCrownTex: THREE.CanvasTexture | null = null;
export function createArbishStaffCapCrownTexture(anisotropy: number): THREE.CanvasTexture {
  if (cachedArbishStaffCapCrownTex) return cachedArbishStaffCapCrownTex;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Matte charcoal heather fabric matching the attached Arbish Bites cap
  ctx.fillStyle = '#1E1F24';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.14)';
    ctx.fillRect(x, y, 2, 2);
  }
  // 6-panel stitched seam lines
  ctx.strokeStyle = '#101115';
  ctx.lineWidth = 3;
  for (let p = 0; p < 6; p++) {
    const px = Math.round((p / 6) * 256);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 256);
    ctx.stroke();
  }

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  cachedArbishStaffCapCrownTex = tex;
  return tex;
}

let cachedArbishStaffCapLogoTex: THREE.CanvasTexture | null = null;
export function createArbishStaffCapLogoTexture(anisotropy: number): THREE.CanvasTexture {
  if (cachedArbishStaffCapLogoTex) return cachedArbishStaffCapLogoTex;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const drawLogo = () => {
    ctx.clearRect(0, 0, 256, 128);
    ctx.fillStyle = '#EF4444';
    ctx.font = 'italic 700 58px "Sacramento", "Brush Script MT", cursive';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Arbish', 30, 74);

    ctx.fillStyle = '#9CA3AF';
    ctx.font = 'italic 500 28px "Sacramento", "Brush Script MT", cursive';
    ctx.fillText('bites', 166, 46);
  };

  drawLogo();
  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      drawLogo();
      tex.needsUpdate = true;
    });
  }
  cachedArbishStaffCapLogoTex = tex;
  return tex;
}

let cachedMenuQrPosterTex: THREE.CanvasTexture | null = null;
export function createMenuQrPosterTexture(anisotropy: number): THREE.CanvasTexture {
  if (cachedMenuQrPosterTex) return cachedMenuQrPosterTex;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  const drawFallbackPoster = () => {
    ctx.fillStyle = '#5B0B1B';
    ctx.fillRect(0, 0, 512, 640);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 13px "Outfit", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ARBISH BITES', 34, 34);
    ctx.textAlign = 'right';
    ctx.fillText('REFINED TASTE', 478, 34);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '400 54px "Sacramento", "Brush Script MT", cursive';
    ctx.fillText('Arbish', 250, 74);
    ctx.font = '400 22px "Sacramento", "Brush Script MT", cursive';
    ctx.fillText('Bites', 300, 92);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.font = '700 84px "Outfit", sans-serif';
    ctx.strokeText('MENU', 256, 174);

    ctx.fillStyle = '#F3F4F6';
    ctx.beginPath();
    ctx.roundRect(76, 206, 360, 384, 28);
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.font = '600 21px "Outfit", serif';
    ctx.fillText('SCAN TO VIEW MENU', 256, 252);
  };

  drawFallbackPoster();
  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;

  // Render crisp menu QR into fallback card only after verifying the real game bio
  try {
    const bioCheck = getCurrentDocumentGameBio();
    const verifiedMenuUrl = `${resolvePlayableBaseUrl()}/?menu=arbish-bites`;
    if (bioCheck.verified) {
      const qrCanvas = document.createElement('canvas');
      void QRCode.toCanvas(
        qrCanvas,
        verifiedMenuUrl,
        { width: 236, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#09090B', light: '#FFFFFF' } },
        () => {
          ctx.drawImage(qrCanvas, 138, 286, 236, 236);
          tex.needsUpdate = true;
        }
      );
    }
  } catch {
    // Ignore fallback canvas errors
  }

  // Upgrade cleanly to official Arbish Bites burgundy "SCAN TO VIEW MENU" poster image
  if (typeof Image !== 'undefined') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      tex.needsUpdate = true;
    };
    img.src = '/assets/aistudio/Screenshot_1448-06-27_at_2.26.38_PM_39e5ef79.png';
  }

  cachedMenuQrPosterTex = tex;
  return tex;
}

let ownerRoyalCapeTexCache: THREE.CanvasTexture | null = null;

/**
 * High-resolution 512x512 Sovereign Royal Mantle Cape tapestry texture for Raed (Owner).
 */
export function createOwnerRoyalCapeTexture(anisotropy: number): THREE.CanvasTexture {
  if (ownerRoyalCapeTexCache) return ownerRoyalCapeTexCache;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep imperial crimson velvet base fading gently toward obsidian royal corners
  const bg = ctx.createLinearGradient(0, 0, 512, 512);
  bg.addColorStop(0, '#450A0A');
  bg.addColorStop(0.22, '#7F1D1D');
  bg.addColorStop(0.5, '#991B1B');
  bg.addColorStop(0.78, '#7F1D1D');
  bg.addColorStop(1, '#3B0712');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical velvet fold shading
  for (let x = 0; x < 512; x += 64) {
    const fold = ctx.createLinearGradient(x, 0, x + 64, 0);
    fold.addColorStop(0, 'rgba(0,0,0,0.22)');
    fold.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    fold.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = fold;
    ctx.fillRect(x, 0, 64, 512);
  }

  // Faint royal diamond damask filigree across velvet
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.08)';
  ctx.lineWidth = 1.4;
  for (let y = 24; y < 480; y += 36) {
    for (let x = 24; x < 480; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, y - 10);
      ctx.lineTo(x + 10, y);
      ctx.lineTo(x, y + 10);
      ctx.lineTo(x - 10, y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Ornate obsidian-and-gold double Zari frame border around cape perimeter
  ctx.strokeStyle = '#090D16';
  ctx.lineWidth = 24;
  ctx.strokeRect(12, 12, 488, 488);

  const goldGrad = ctx.createLinearGradient(0, 0, 512, 512);
  goldGrad.addColorStop(0, '#FEF08A');
  goldGrad.addColorStop(0.35, '#FBBF24');
  goldGrad.addColorStop(0.7, '#D97706');
  goldGrad.addColorStop(1, '#FDE68A');

  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 7;
  ctx.strokeRect(20, 20, 472, 472);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(32, 32, 448, 448);

  // Scalloped royal gold hem pattern along lower edge
  ctx.fillStyle = goldGrad;
  for (let x = 36; x <= 476; x += 24) {
    ctx.beginPath();
    ctx.arc(x, 470, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central Majestic Sovereign Crest on the back of the mantle
  const cx = 256;
  const cy = 244;

  // Radiant golden halo behind emblem
  const aura = ctx.createRadialGradient(cx, cy, 18, cx, cy, 148);
  aura.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
  aura.addColorStop(0.6, 'rgba(251, 191, 36, 0.12)');
  aura.addColorStop(1, 'rgba(127, 29, 29, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(cx - 160, cy - 160, 320, 320);

  // Concentric laurel wreath rings
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, Math.PI * 2);
  ctx.stroke();

  // Laurel leaf dots around outer ring
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#F59E0B';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 93, cy + Math.sin(a) * 93, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Obsidian inner medallion core + ornate crown + monogram
  ctx.fillStyle = '#090D16';
  ctx.beginPath();
  ctx.arc(cx, cy, 78, 0, Math.PI * 2);
  ctx.fill();

  // Royal 5-point crown inside crest
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy - 22);
  ctx.lineTo(cx - 40, cy - 54);
  ctx.lineTo(cx - 16, cy - 36);
  ctx.lineTo(cx, cy - 64);
  ctx.lineTo(cx + 16, cy - 36);
  ctx.lineTo(cx + 40, cy - 54);
  ctx.lineTo(cx + 34, cy - 22);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FEF08A';
  ctx.font = 'italic 900 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('R', cx, cy + 16);

  ctx.fillStyle = '#FBBF24';
  ctx.font = '900 17px "Outfit", sans-serif';
  ctx.fillText("BURGER'S STUDIO", cx, 114);

  ctx.fillStyle = '#FDE68A';
  ctx.font = '800 17px "Outfit", sans-serif';
  ctx.fillText('SUPREME OWNER', cx, 386);

  ctx.fillStyle = '#FCA5A5';
  ctx.font = 'italic 700 18px Georgia, serif';
  ctx.fillText('Arbish Royale', cx, 418);

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  ownerRoyalCapeTexCache = tex;
  return tex;
}

let ownerRoyalCrestTexCache: THREE.CanvasTexture | null = null;

/**
 * Crisp 256x256 circular chest medallion crest graphic for the Owner Royal Suit.
 */
export function createOwnerRoyalCrestTexture(anisotropy: number): THREE.CanvasTexture {
  if (ownerRoyalCrestTexCache) return ownerRoyalCrestTexCache;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090D16';
  ctx.fillRect(0, 0, 256, 256);

  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
  g.addColorStop(0, '#991B1B');
  g.addColorStop(0.7, '#450A0A');
  g.addColorStop(1, '#090D16');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#FEF08A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 94, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.moveTo(86, 98);
  ctx.lineTo(78, 60);
  ctx.lineTo(108, 82);
  ctx.lineTo(128, 46);
  ctx.lineTo(148, 82);
  ctx.lineTo(178, 60);
  ctx.lineTo(170, 98);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FEF08A';
  ctx.font = 'italic 900 72px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('R', 128, 152);

  ctx.fillStyle = '#FBBF24';
  ctx.font = '800 18px "Outfit", sans-serif';
  ctx.fillText('ROYAL OWNER', 128, 206);

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  ownerRoyalCrestTexCache = tex;
  return tex;
}

let makkahClockDialTexCache: THREE.CanvasTexture | null = null;
export function createMakkahClockDialTexture(anisotropy: number): THREE.CanvasTexture {
  if (makkahClockDialTexCache) return makkahClockDialTexCache;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Deep emerald outer spandrel frame (matching Abraj Al-Bait corner mosaic)
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 290);
  bg.addColorStop(0, '#f8faf8');
  bg.addColorStop(0.68, '#d9f2e6');
  bg.addColorStop(0.84, '#0f5c41');
  bg.addColorStop(1, '#072f22');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Corner arabesque gold diamond spandrels
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, size - 36, size - 36);
  ctx.strokeStyle = '#f5d76e';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, size - 56, size - 56);
  const corners = [
    [52, 52],
    [size - 52, 52],
    [52, size - 52],
    [size - 52, size - 52],
  ];
  for (const [qx, qy] of corners) {
    ctx.beginPath();
    ctx.arc(qx, qy, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#0c4a35';
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(qx, qy, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#fde047';
    ctx.fill();
  }

  // Main illuminated circular dial face
  const dialR = 204;
  const faceGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, dialR);
  faceGrad.addColorStop(0, '#ffffff');
  faceGrad.addColorStop(0.72, '#ecfdf5');
  faceGrad.addColorStop(0.92, '#bbf7d0');
  faceGrad.addColorStop(1, '#34d399');
  ctx.beginPath();
  ctx.arc(cx, cy, dialR, 0, Math.PI * 2);
  ctx.fillStyle = faceGrad;
  ctx.fill();

  // Ornate concentric gold bezels
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#b8860b';
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#fef08a';
  ctx.stroke();

  // Subtle emerald geometric starburst pattern inside dial
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(16, 120, 84, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    ctx.rotate(Math.PI / 12);
    ctx.beginPath();
    ctx.moveTo(42, 0);
    ctx.lineTo(136, 0);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 128, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 60 minute ticks & 12 sculpted gold hour markers
  for (let i = 0; i < 60; i++) {
    const ang = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const inner = isHour ? 156 : 178;
    const outer = 191;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
    ctx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
    ctx.strokeStyle = isHour ? '#064e3b' : '#0f766e';
    ctx.lineWidth = isHour ? 9 : 3;
    ctx.stroke();
    if (isHour) {
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * (inner + 3), Math.sin(ang) * (inner + 3));
      ctx.lineTo(Math.cos(ang) * (outer - 2), Math.sin(ang) * (outer - 2));
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
  }

  // Arabic numerals at cardinal points
  ctx.fillStyle = '#064e3b';
  ctx.font = '800 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('١٢', 0, -138);
  ctx.fillText('٣', 138, 2);
  ctx.fillText('٦', 0, 140);
  ctx.fillText('٩', -138, 2);

  // Classic royal clock hands (10:10 aesthetic balance)
  // Hour hand
  ctx.save();
  ctx.rotate((-58 * Math.PI) / 180);
  ctx.fillStyle = '#052e16';
  ctx.beginPath();
  ctx.moveTo(-10, 22);
  ctx.lineTo(-5, -102);
  ctx.lineTo(0, -120);
  ctx.lineTo(5, -102);
  ctx.lineTo(10, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // Minute hand
  ctx.save();
  ctx.rotate((58 * Math.PI) / 180);
  ctx.fillStyle = '#052e16';
  ctx.beginPath();
  ctx.moveTo(-7, 26);
  ctx.lineTo(-3.5, -148);
  ctx.lineTo(0, -166);
  ctx.lineTo(3.5, -148);
  ctx.lineTo(7, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Central gilded rosette cap
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#b45309';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#fef08a';
  ctx.stroke();
  ctx.restore();

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  makkahClockDialTexCache = tex;
  return tex;
}

const apartmentFacadeTexCache: Record<number, THREE.CanvasTexture> = {};
export function createApartmentFacadeTexture(
  anisotropy: number,
  variant: 0 | 1 | 2 | 3 = 0
): THREE.CanvasTexture {
  if (apartmentFacadeTexCache[variant]) return apartmentFacadeTexCache[variant];
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const palettes = [
    { wall: '#c7b8a3', trim: '#9e8e78', darkWin: '#1e293b', litA: '#fde68a', litB: '#f59e0b' }, // Warm Makkah sandstone
    { wall: '#b8b2a6', trim: '#8a8376', darkWin: '#1f2937', litA: '#fef3c7', litB: '#fcd34d' }, // Limestone beige
    { wall: '#334155', trim: '#1e293b', darkWin: '#0f172a', litA: '#bae6fd', litB: '#fde68a' }, // Modern slate glass tower
    { wall: '#d6c7b2', trim: '#a89276', darkWin: '#1e2d2b', litA: '#fef08a', litB: '#fdba74' }, // Classic cream residential
  ];
  const pal = palettes[variant] ?? palettes[0];
  ctx.fillStyle = pal.wall;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal stone coursing / stucco variation
  ctx.fillStyle = 'rgba(0,0,0,0.04)';
  for (let y = 0; y < h; y += 16) {
    ctx.fillRect(0, y, w, 2);
  }

  const cols = variant === 2 ? 6 : 4;
  const rows = variant === 2 ? 8 : 6;
  const cellW = w / cols;
  const cellH = h / rows;

  let seed = (variant + 1) * 97;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  for (let r = 0; r < rows; r++) {
    const sy = r * cellH;
    // Floor slab ledge / trim band
    ctx.fillStyle = pal.trim;
    ctx.fillRect(0, sy + cellH - 7, w, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, sy + cellH - 8, w, 2);

    for (let c = 0; c < cols; c++) {
      const sx = c * cellW;
      const padX = variant === 2 ? 6 : 14;
      const padTop = variant === 2 ? 8 : 14;
      const winW = cellW - padX * 2;
      const winH = cellH - padTop - 16;

      // Recessed window frame shadow
      ctx.fillStyle = 'rgba(15,23,42,0.45)';
      ctx.fillRect(sx + padX - 2, sy + padTop - 2, winW + 4, winH + 4);

      const litRoll = rand();
      if (litRoll > 0.62) {
        const g = ctx.createLinearGradient(0, sy + padTop, 0, sy + padTop + winH);
        g.addColorStop(0, pal.litA);
        g.addColorStop(1, litRoll > 0.84 ? pal.litB : '#92400e');
        ctx.fillStyle = g;
      } else {
        const g = ctx.createLinearGradient(0, sy + padTop, 0, sy + padTop + winH);
        g.addColorStop(0, pal.darkWin);
        g.addColorStop(1, '#0b1220');
        ctx.fillStyle = g;
      }
      ctx.fillRect(sx + padX, sy + padTop, winW, winH);

      // Mullion dividers
      ctx.fillStyle = 'rgba(15,23,42,0.55)';
      ctx.fillRect(sx + padX + winW * 0.5 - 1, sy + padTop, 2, winH);
      ctx.fillRect(sx + padX, sy + padTop + winH * 0.55, winW, 2);

      // Subtle balcony railing line on residential apartments
      if (variant !== 2 && r < rows - 1) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(sx + padX - 5, sy + cellH - 17, winW + 10, 3);
      }
    }
  }

  const tex = configureColorTexture(canvas, anisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.userData.sharedCached = true;
  apartmentFacadeTexCache[variant] = tex;
  return tex;
}

let urbanSpiceQrTexCache: THREE.CanvasTexture | null = null;

export const URBAN_SPICE_MENU_URL = `${resolvePlayableBaseUrl()}/?menu=urban-spice`;

export function createUrbanSpiceMenuQrTexture(anisotropy: number): THREE.CanvasTexture {
  if (urbanSpiceQrTexCache) return urbanSpiceQrTexCache;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Rich spice-charcoal placard background with gold/amber accent frame
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, '#1c1917');
  bg.addColorStop(1, '#0c0a09');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, size - 24, size - 24);

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, size - 52, size - 52);

  // Header badge: URBAN SPICE
  ctx.fillStyle = '#f59e0b';
  ctx.font = '900 44px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('URBAN SPICE', size * 0.5, 68);

  ctx.fillStyle = '#e7e5e4';
  ctx.font = '700 20px Inter, system-ui, sans-serif';
  ctx.fillText('SCAN FOR MENU', size * 0.5, 106);

  // White quiet-zone card hosting the real scannable QR code
  const qrCardSize = 312;
  const qrCardX = Math.round((size - qrCardSize) * 0.5);
  const qrCardY = 128;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(qrCardX, qrCardY, qrCardSize, qrCardSize);

  const docBio = getCurrentDocumentGameBio();
  const menuUrl = `${resolvePlayableBaseUrl()}/?menu=urban-spice`;

  try {
    if (!docBio.verified && typeof document !== 'undefined') {
      throw new Error('Unverified game bio');
    }
    const qr = QRCode.create(menuUrl, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const quiet = 16;
    const moduleSize = (qrCardSize - quiet * 2) / count;
    ctx.fillStyle = '#0f172a';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.modules.get(r, c)) {
          ctx.fillRect(
            qrCardX + quiet + c * moduleSize,
            qrCardY + quiet + r * moduleSize,
            Math.ceil(moduleSize),
            Math.ceil(moduleSize)
          );
        }
      }
    }
  } catch {
    // Crisp fallback grid if QR encoding ever fails
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(qrCardX + 24, qrCardY + 24, 68, 68);
    ctx.fillRect(qrCardX + qrCardSize - 92, qrCardY + 24, 68, 68);
    ctx.fillRect(qrCardX + 24, qrCardY + qrCardSize - 92, 68, 68);
  }

  // Footer strip
  ctx.fillStyle = '#10b981';
  ctx.fillRect(36, 452, size - 72, 34);
  ctx.fillStyle = '#052e16';
  ctx.font = '800 18px Inter, system-ui, sans-serif';
  ctx.fillText('FRESH · HOT · FAST DELIVERY', size * 0.5, 470);

  const tex = configureColorTexture(canvas, anisotropy);
  tex.userData.sharedCached = true;
  urbanSpiceQrTexCache = tex;
  return tex;
}









