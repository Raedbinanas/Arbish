import { useEffect } from 'react';
import { isSupportedLanguage, SupportedLanguageCode } from './languages';

const CACHE_STORAGE_KEY = 'arbish_i18n_cache_v1';
const MAX_CACHED_PER_LANG = 750;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'SVG', 'TEXTAREA', 'INPUT']);

// Stores the pristine original English text node value before live translation.
const originalTextMap = new WeakMap<Text, string>();
const runtimeCache = new Map<string, Map<string, string>>();
const inflightMap = new Map<string, Promise<string>>();

let cacheLoaded = false;

function ensureCacheLoaded(): void {
  if (cacheLoaded || typeof window === 'undefined') return;
  cacheLoaded = true;
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, Record<string, string>>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [lang, entries] of Object.entries(parsed)) {
      if (!isSupportedLanguage(lang) || !entries || typeof entries !== 'object') continue;
      const map = new Map<string, string>();
      for (const [k, v] of Object.entries(entries)) {
        if (typeof k === 'string' && typeof v === 'string' && v.trim()) {
          map.set(k, v);
        }
      }
      if (map.size > 0) {
        runtimeCache.set(lang, map);
      }
    }
  } catch {
    // Ignore corrupt cache storage
  }
}

let persistTimer: number | null = null;
function schedulePersistCache(): void {
  if (typeof window === 'undefined') return;
  if (persistTimer !== null) return;
  persistTimer = window.setTimeout(() => {
    persistTimer = null;
    try {
      const serialized: Record<string, Record<string, string>> = {};
      for (const [lang, map] of runtimeCache.entries()) {
        if (lang === 'en' || lang === 'ar') continue;
        const entries = Array.from(map.entries()).slice(-MAX_CACHED_PER_LANG);
        if (entries.length > 0) {
          serialized[lang] = Object.fromEntries(entries);
        }
      }
      window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(serialized));
    } catch {
      // Ignore storage quota issues
    }
  }, 600);
}

function getLangMap(lang: string): Map<string, string> {
  ensureCacheLoaded();
  let map = runtimeCache.get(lang);
  if (!map) {
    map = new Map<string, string>();
    runtimeCache.set(lang, map);
  }
  return map;
}

export function getCachedTranslation(lang: SupportedLanguageCode, text: string): string | null {
  if (lang === 'en' || lang === 'ar') return text;
  const trimmed = text.trim();
  if (!trimmed) return text;
  return getLangMap(lang).get(trimmed) ?? null;
}

function shouldSkipTranslation(text: string): boolean {
  const t = text.trim();
  if (!t || t.length < 2 || t.length > 260) return true;
  // Pure numbers, symbols, clock strings, or keybind hints
  if (/^[\d\s.,:%+\-×x/()[\]·•→←↑↓★☆#!?$@]+$/.test(t)) return true;
  if (!/[A-Za-z]/.test(t)) return true;
  return false;
}

async function fetchSingleTranslation(
  lang: SupportedLanguageCode,
  sourceText: string
): Promise<string> {
  const key = `${lang}::${sourceText}`;
  const existing = getLangMap(lang).get(sourceText);
  if (existing) return existing;
  const running = inflightMap.get(key);
  if (running) return running;

  const job = (async () => {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
        lang
      )}&dt=t&q=${encodeURIComponent(sourceText)}`;
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 4500);
      const res = await fetch(url, { signal: controller.signal });
      window.clearTimeout(timeout);
      if (!res.ok) return sourceText;
      const data = (await res.json()) as unknown;
      if (!Array.isArray(data) || !Array.isArray(data[0])) return sourceText;
      const translated = (data[0] as unknown[])
        .map((chunk) => (Array.isArray(chunk) && typeof chunk[0] === 'string' ? chunk[0] : ''))
        .join('')
        .trim();
      if (translated && translated.length > 0) {
        getLangMap(lang).set(sourceText, translated);
        schedulePersistCache();
        return translated;
      }
    } catch {
      // Offline / blocked network: keep source text silently
    } finally {
      inflightMap.delete(key);
    }
    return sourceText;
  })();

  inflightMap.set(key, job);
  return job;
}

export async function translatePhrasesBatch(
  lang: SupportedLanguageCode,
  phrases: readonly string[]
): Promise<void> {
  if (lang === 'en' || lang === 'ar') return;
  const unique = Array.from(
    new Set(
      phrases
        .map((p) => p.trim())
        .filter((p) => !shouldSkipTranslation(p) && !getLangMap(lang).has(p))
    )
  ).slice(0, 36);

  if (unique.length === 0) return;

  const concurrency = 6;
  let index = 0;
  const workers = Array.from({ length: Math.min(concurrency, unique.length) }, async () => {
    while (index < unique.length) {
      const next = unique[index++];
      if (next) {
        await fetchSingleTranslation(lang, next);
      }
    }
  });
  await Promise.all(workers);
}

function isProtectedNode(node: Text): boolean {
  let el: HTMLElement | null = node.parentElement;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.getAttribute('data-no-translate') === 'true') return true;
    el = el.parentElement;
  }
  return false;
}

function applyTranslationToNode(node: Text, lang: SupportedLanguageCode): string | null {
  if (isProtectedNode(node)) return null;
  const current = node.nodeValue ?? '';
  if (!current.trim()) return null;

  if (lang === 'en' || lang === 'ar') {
    const orig = originalTextMap.get(node);
    if (orig !== undefined && current !== orig) {
      node.nodeValue = orig;
    }
    return null;
  }

  let base = originalTextMap.get(node);
  if (base === undefined) {
    base = current;
    originalTextMap.set(node, base);
  } else {
    // Detect if React updated the node back to fresh English content
    const cachedPrevious = getLangMap(lang).get(base.trim());
    if (current !== base && current !== cachedPrevious && /[A-Za-z]/.test(current)) {
      base = current;
      originalTextMap.set(node, base);
    }
  }

  const trimmed = base.trim();
  if (shouldSkipTranslation(trimmed)) return null;

  const cached = getLangMap(lang).get(trimmed);
  if (cached) {
    const leading = base.match(/^\s*/)?.[0] ?? '';
    const trailing = base.match(/\s*$/)?.[0] ?? '';
    const targetValue = `${leading}${cached}${trailing}`;
    if (node.nodeValue !== targetValue) {
      node.nodeValue = targetValue;
    }
    return null;
  }

  return trimmed;
}

export function useDomTranslation(lang: SupportedLanguageCode): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    let disposed = false;
    let scanScheduled = false;

    const collectAndApply = () => {
      scanScheduled = false;
      if (disposed || !document.body) return;

      const missing: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let currentNode = walker.nextNode();
      while (currentNode) {
        const textNode = currentNode as Text;
        const needed = applyTranslationToNode(textNode, lang);
        if (needed) {
          missing.push(needed);
        }
        currentNode = walker.nextNode();
      }

      if (missing.length > 0 && lang !== 'en' && lang !== 'ar') {
        void translatePhrasesBatch(lang, missing).then(() => {
          if (!disposed && !scanScheduled) {
            scanScheduled = true;
            requestAnimationFrame(collectAndApply);
          }
        });
      }
    };

    collectAndApply();

    if (lang === 'en' || lang === 'ar') {
      return () => {
        disposed = true;
      };
    }

    const observer = new MutationObserver(() => {
      if (!disposed && !scanScheduled) {
        scanScheduled = true;
        requestAnimationFrame(collectAndApply);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [lang]);
}
