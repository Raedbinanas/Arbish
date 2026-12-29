import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bot,
  Brush,
  Check,
  Eraser,
  Eye,
  EyeOff,
  PaintBucket,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';

export type DrawAvatarTarget = 'face' | 'outfit';

interface AvatarDrawStudioProps {
  initialFaceUrl: string | null;
  initialOutfitUrl: string | null;
  creatorName?: string;
  defaultSkinHex?: string;
  defaultShirtHex?: string;
  onApplyDrawnAvatar: (faceUrl: string | null, outfitUrl: string | null) => void;
}

const CANVAS_SIZE = 256;

const PALETTE_SWATCHES = [
  '#111827',
  '#ffffff',
  '#ef4444',
  '#f97316',
  '#facc15',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#78350f',
  '#e0ac88',
  '#b45309',
  '#1e293b',
  '#94a3b8',
  '#14532d',
];

const BRUSH_SIZES = [3, 6, 12, 22];

function hexToRgba(hex: string): [number, number, number, number] {
  const cleaned = hex.replace('#', '').trim();
  if (cleaned.length !== 6) return [17, 24, 39, 255];
  return [
    parseInt(cleaned.slice(0, 2), 16) || 0,
    parseInt(cleaned.slice(2, 4), 16) || 0,
    parseInt(cleaned.slice(4, 6), 16) || 0,
    255,
  ];
}

function floodFillCanvas(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  fillHex: string
): void {
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= CANVAS_SIZE || sy >= CANVAS_SIZE) return;

  const imgData = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  const data = imgData.data;
  const startIdx = (sy * CANVAS_SIZE + sx) * 4;
  const sr = data[startIdx];
  const sg = data[startIdx + 1];
  const sb = data[startIdx + 2];
  const sa = data[startIdx + 3];
  const [fr, fg, fb, fa] = hexToRgba(fillHex);

  if (sr === fr && sg === fg && sb === fb && sa === fa) return;

  const matches = (idx: number) =>
    Math.abs(data[idx] - sr) <= 28 &&
    Math.abs(data[idx + 1] - sg) <= 28 &&
    Math.abs(data[idx + 2] - sb) <= 28 &&
    Math.abs(data[idx + 3] - sa) <= 28;

  const stack: number[] = [sx, sy];
  const visited = new Uint8Array(CANVAS_SIZE * CANVAS_SIZE);

  while (stack.length > 0) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    const pos = y * CANVAS_SIZE + x;
    if (x < 0 || y < 0 || x >= CANVAS_SIZE || y >= CANVAS_SIZE || visited[pos]) continue;
    const idx = pos * 4;
    if (!matches(idx)) continue;
    visited[pos] = 1;
    data[idx] = fr;
    data[idx + 1] = fg;
    data[idx + 2] = fb;
    data[idx + 3] = fa;
    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }

  ctx.putImageData(imgData, 0, 0);
}

export const AvatarDrawStudio: React.FC<AvatarDrawStudioProps> = ({
  initialFaceUrl,
  initialOutfitUrl,
  creatorName = 'Chef',
  defaultSkinHex = '#e0ac88',
  defaultShirtHex = '#1e293b',
  onApplyDrawnAvatar,
}) => {
  const [target, setTarget] = useState<DrawAvatarTarget>('face');
  const [tool, setTool] = useState<'brush' | 'eraser' | 'fill'>('brush');
  const [color, setColor] = useState<string>('#111827');
  const [brushSize, setBrushSize] = useState<number>(8);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [aiChecking, setAiChecking] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const [faceDraft, setFaceDraft] = useState<string | null>(initialFaceUrl);
  const [outfitDraft, setOutfitDraft] = useState<string | null>(initialOutfitUrl);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const undoStackRef = useRef<ImageData[]>([]);
  const [undoCount, setUndoCount] = useState(0);

  const getBaseFill = useCallback(
    (t: DrawAvatarTarget) => (t === 'face' ? defaultSkinHex : defaultShirtHex),
    [defaultSkinHex, defaultShirtHex]
  );

  const loadDraftIntoCanvas = useCallback(
    (nextTarget: DrawAvatarTarget, draftUrl: string | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      undoStackRef.current = [];
      setUndoCount(0);

      const bg = getBaseFill(nextTarget);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      if (draftUrl) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
          ctx.drawImage(img, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
        };
        img.src = draftUrl;
      }
    },
    [getBaseFill]
  );

  useEffect(() => {
    loadDraftIntoCanvas(target, target === 'face' ? faceDraft : outfitDraft);
    // Load only when switching tabs/targets, avoiding overwrite loops on every stroke
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const exportCurrentCanvas = useCallback((): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const png = canvas.toDataURL('image/png');
    if (png.length <= 170_000) return png;
    const webp = canvas.toDataURL('image/webp', 0.85);
    if (webp.startsWith('data:image/webp') && webp.length <= 170_000) return webp;
    return canvas.toDataURL('image/jpeg', 0.82);
  }, []);

  const syncActiveDraft = useCallback(() => {
    const dataUrl = exportCurrentCanvas();
    if (!dataUrl) return;
    if (target === 'face') setFaceDraft(dataUrl);
    else setOutfitDraft(dataUrl);
  }, [exportCurrentCanvas, target]);

  const pushUndo = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    undoStackRef.current.push(snap);
    if (undoStackRef.current.length > 20) {
      undoStackRef.current.shift();
    }
    setUndoCount(undoStackRef.current.length);
  }, []);

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || undoStackRef.current.length === 0) return;
    const prev = undoStackRef.current.pop()!;
    ctx.putImageData(prev, 0, 0);
    setUndoCount(undoStackRef.current.length);
    syncActiveDraft();
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    pushUndo();
    ctx.fillStyle = getBaseFill(target);
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    syncActiveDraft();
  };

  const applyPreset = (preset: 'smiley' | 'shades' | 'chef-stripe' | 'arbish-crest') => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    pushUndo();
    ctx.fillStyle = getBaseFill(target);
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    if (preset === 'smiley') {
      setTarget('face');
      ctx.fillStyle = '#e0ac88';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      // Eyes
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(92, 108, 13, 0, Math.PI * 2);
      ctx.arc(164, 108, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(96, 104, 4, 0, Math.PI * 2);
      ctx.arc(168, 104, 4, 0, Math.PI * 2);
      ctx.fill();
      // Rosy cheeks
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.beginPath();
      ctx.arc(70, 140, 18, 0, Math.PI * 2);
      ctx.arc(186, 140, 18, 0, Math.PI * 2);
      ctx.fill();
      // Big smile
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(128, 142, 46, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    } else if (preset === 'shades') {
      ctx.fillStyle = '#e0ac88';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      // Cool Sunglasses
      ctx.fillStyle = '#09090b';
      ctx.fillRect(46, 86, 72, 42);
      ctx.fillRect(138, 86, 72, 42);
      ctx.fillRect(114, 98, 28, 10);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.strokeRect(46, 86, 72, 42);
      ctx.strokeRect(138, 86, 72, 42);
      // Cool grin
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(128, 154, 38, 0.15 * Math.PI, 0.72 * Math.PI);
      ctx.stroke();
    } else if (preset === 'chef-stripe') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, 256, 36);
      ctx.fillRect(118, 36, 20, 220);
      ctx.fillStyle = '#111827';
      [78, 118, 158, 198].forEach((y) => {
        ctx.beginPath();
        ctx.arc(96, y, 7, 0, Math.PI * 2);
        ctx.arc(160, y, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (preset === 'arbish-crest') {
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 102, 256, 52);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(128, 128, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AB', 128, 130);
    }

    syncActiveDraft();
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const drawSegment = (
    ctx: CanvasRenderingContext2D,
    from: { x: number; y: number },
    to: { x: number; y: number }
  ) => {
    ctx.strokeStyle = tool === 'eraser' ? getBaseFill(target) : color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const pt = getCanvasPoint(e);
    pushUndo();

    if (tool === 'fill') {
      floodFillCanvas(ctx, pt.x, pt.y, color);
      syncActiveDraft();
      return;
    }

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPtRef.current = pt;
    drawSegment(ctx, pt, { x: pt.x + 0.01, y: pt.y + 0.01 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPtRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    drawSegment(ctx, lastPtRef.current, pt);
    lastPtRef.current = pt;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPtRef.current = null;
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }
    syncActiveDraft();
  };

  const handleSaveAndEquip = async () => {
    const currentUrl = exportCurrentCanvas();
    const nextFace = target === 'face' ? currentUrl : faceDraft;
    const nextOutfit = target === 'outfit' ? currentUrl : outfitDraft;
    if (target === 'face') setFaceDraft(currentUrl);
    else setOutfitDraft(currentUrl);

    if (!nextFace && !nextOutfit) {
      onApplyDrawnAvatar(null, null);
      return;
    }

    setAiChecking(true);
    setSavedNotice(null);
    try {
      const res = await fetch('/api/ai/review-avatar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          faceDataUrl: nextFace,
          outfitDataUrl: nextOutfit,
          creatorName,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        approved?: boolean;
        reason?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setSavedNotice({
          ok: false,
          text: data.error || 'AI Avatar Inspector could not check your avatar right now.',
        });
        return;
      }
      if (!data.approved) {
        setSavedNotice({
          ok: false,
          text: `AI Inspector flagged this avatar: ${data.reason || 'Please adjust your drawing and try again.'}`,
        });
        return;
      }
      onApplyDrawnAvatar(nextFace, nextOutfit);
      setSavedNotice({
        ok: true,
        text: `AI Inspector approved (${data.reason || 'Ready to wear'})! Applied to your 3D avatar.`,
      });
    } catch {
      setSavedNotice({
        ok: false,
        text: 'Network error contacting AI Avatar Inspector.',
      });
    } finally {
      setAiChecking(false);
    }
  };

  const handleResetAllDrawn = () => {
    setFaceDraft(null);
    setOutfitDraft(null);
    onApplyDrawnAvatar(null, null);
    loadDraftIntoCanvas(target, null);
    setSavedNotice({ ok: true, text: 'Reset to default avatar.' });
  };

  return (
    <div className="space-y-4">
      {/* Mode Switch: Face vs Outfit */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-900/90 p-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              syncActiveDraft();
              setTarget('face');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              target === 'face'
                ? 'bg-amber-500 text-zinc-950'
                : 'bg-zinc-800 text-zinc-300 hover:text-white'
            }`}
          >
            Draw Face
          </button>
          <button
            type="button"
            onClick={() => {
              syncActiveDraft();
              setTarget('outfit');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              target === 'outfit'
                ? 'bg-sky-500 text-zinc-950'
                : 'bg-zinc-800 text-zinc-300 hover:text-white'
            }`}
          >
            Draw Shirt / Outfit
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowGuides((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-300 hover:text-white"
        >
          {showGuides ? <Eye className="h-3.5 w-3.5 text-amber-300" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>{showGuides ? 'Guides On' : 'Guides Off'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[264px_1fr] gap-4 items-start">
        {/* Interactive Canvas */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative h-64 w-64 rounded-xl border-2 border-amber-400/40 bg-zinc-950 overflow-hidden shadow-inner touch-none select-none">
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="h-full w-full cursor-crosshair block"
            />
            {showGuides && (
              <svg
                viewBox="0 0 256 256"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
                aria-hidden="true"
              >
                {target === 'face' ? (
                  <g fill="none" stroke="#ffffff" strokeDasharray="4 4" strokeWidth="1.5">
                    <circle cx="92" cy="106" r="18" />
                    <circle cx="164" cy="106" r="18" />
                    <path d="M84 166 Q128 194 172 166" />
                  </g>
                ) : (
                  <g fill="none" stroke="#ffffff" strokeDasharray="4 4" strokeWidth="1.5">
                    <path d="M92 14 Q128 42 164 14" />
                    <rect x="44" y="28" width="168" height="202" rx="14" />
                  </g>
                )}
              </svg>
            )}
          </div>
          <p className="text-[10px] text-zinc-400 text-center">
            {target === 'face'
              ? 'Center eyes & smile inside the dashed guide for your 3D head.'
              : 'Design the chest & shirt pattern inside the dashed frame.'}
          </p>
        </div>

        {/* Drawing Tools & Swatches */}
        <div className="space-y-3">
          {/* Tools */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTool('brush')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                tool === 'brush'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'border border-white/10 bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
            >
              <Brush className="h-3.5 w-3.5" />
              <span>Brush</span>
            </button>
            <button
              type="button"
              onClick={() => setTool('fill')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                tool === 'fill'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'border border-white/10 bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
            >
              <PaintBucket className="h-3.5 w-3.5" />
              <span>Fill</span>
            </button>
            <button
              type="button"
              onClick={() => setTool('eraser')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                tool === 'eraser'
                  ? 'bg-amber-500 text-zinc-950'
                  : 'border border-white/10 bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Eraser</span>
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoCount === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-red-950/60 hover:text-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>

          {/* Brush Sizes */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Brush Size
            </div>
            <div className="flex items-center gap-2">
              {BRUSH_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setBrushSize(sz)}
                  className={`flex h-8 w-10 items-center justify-center rounded-lg border transition-colors ${
                    brushSize === sz
                      ? 'border-amber-400 bg-amber-500/20'
                      : 'border-white/10 bg-zinc-900 hover:border-white/25'
                  }`}
                >
                  <span
                    className="rounded-full bg-white"
                    style={{ width: Math.min(18, sz + 2), height: Math.min(18, sz + 2) }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Color Palette */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Color Palette
              </span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold text-zinc-300 hover:text-white">
                <span
                  className="h-4 w-4 rounded border border-white/30"
                  style={{ backgroundColor: color }}
                />
                <span>Custom</span>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => {
                    setColor(e.target.value);
                    if (tool === 'eraser') setTool('brush');
                  }}
                  className="sr-only"
                />
              </label>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {PALETTE_SWATCHES.map((sw) => (
                <button
                  key={sw}
                  type="button"
                  onClick={() => {
                    setColor(sw);
                    if (tool === 'eraser') setTool('brush');
                  }}
                  aria-label={`Color ${sw}`}
                  className={`h-7 rounded-md border transition-transform ${
                    color.toLowerCase() === sw.toLowerCase() && tool !== 'eraser'
                      ? 'border-amber-400 scale-105 ring-2 ring-amber-400/40'
                      : 'border-white/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: sw }}
                />
              ))}
            </div>
          </div>

          {/* Starter Templates */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Quick Templates
            </div>
            <div className="flex flex-wrap gap-1.5">
              {target === 'face' ? (
                <>
                  <button
                    type="button"
                    onClick={() => applyPreset('smiley')}
                    className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:border-amber-400/50"
                  >
                    Smiley Face
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('shades')}
                    className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:border-amber-400/50"
                  >
                    Cool Shades
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => applyPreset('chef-stripe')}
                    className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:border-sky-400/50"
                  >
                    Chef Trim Shirt
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('arbish-crest')}
                    className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:border-sky-400/50"
                  >
                    Arbish Crest Tee
                  </button>
                </>
              )}
            </div>
          </div>

          {/* AI Avatar Inspector Status + Save & Apply */}
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 px-2.5 py-2 flex items-center gap-2">
            <Bot className="h-4 w-4 text-emerald-300 shrink-0" />
            <span className="text-[11px] text-emerald-100/90">
              <strong>AI Avatar Inspector</strong> automatically checks &amp; approves your drawn face or shirt when you save.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              disabled={aiChecking}
              onClick={() => void handleSaveAndEquip()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-bold text-zinc-950 shadow hover:brightness-110 transition-all disabled:opacity-60"
            >
              {aiChecking ? <Bot className="h-3.5 w-3.5 animate-pulse" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              <span>{aiChecking ? 'AI Inspecting Avatar...' : 'AI Check & Equip Avatar'}</span>
            </button>
            <button
              type="button"
              disabled={aiChecking}
              onClick={handleResetAllDrawn}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Drawn</span>
            </button>
          </div>

          {savedNotice && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                savedNotice.ok
                  ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                  : 'border-red-500/40 bg-red-950/35 text-red-200'
              }`}
            >
              {savedNotice.ok ? (
                <Check className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{savedNotice.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
