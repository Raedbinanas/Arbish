import React, { useMemo, useState } from 'react';
import { Check, Globe, Languages, Search, X } from 'lucide-react';
import {
  getLanguageMeta,
  isRtlLanguage,
  LANGUAGE_REGIONS,
  LanguageRegion,
  SUPPORTED_LANGUAGES,
  SupportedLanguageCode,
} from '../game/languages';

interface LanguagePickerModalProps {
  open: boolean;
  currentLang: SupportedLanguageCode;
  onSelectLang: (lang: SupportedLanguageCode) => void;
  onClose: () => void;
}

export const LanguagePickerModal: React.FC<LanguagePickerModalProps> = ({
  open,
  currentLang,
  onSelectLang,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'all' | LanguageRegion>('all');

  const activeMeta = getLanguageMeta(currentLang);
  const isRtl = isRtlLanguage(currentLang);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUPPORTED_LANGUAGES.filter((item) => {
      if (regionFilter !== 'all' && item.region !== regionFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.nativeName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.short.toLowerCase().includes(q)
      );
    });
  }, [query, regionFilter]);

  if (!open) return null;

  const choose = (code: SupportedLanguageCode) => {
    onSelectLang(code);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm p-2 sm:p-4">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-sky-500/35 bg-zinc-950 text-zinc-100 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-sky-950/60 via-zinc-900 to-zinc-950 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/15 text-sky-300">
              <Languages className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  Choose Language
                </h2>
                <span
                  data-no-translate="true"
                  className="rounded-md bg-sky-500/20 border border-sky-400/35 px-2 py-0.5 text-[11px] font-bold text-sky-300"
                >
                  {SUPPORTED_LANGUAGES.length} Languages
                </span>
              </div>
              <p className="text-xs text-zinc-400" data-no-translate="true">
                Active: <span className="font-semibold text-sky-300">{activeMeta.nativeName}</span> ({activeMeta.name})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-zinc-900 p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search + Quick Pinned + Regions */}
        <div className="space-y-3 border-b border-white/10 bg-zinc-900/60 px-5 py-3.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any language (Arabic, Français, 日本語, Español, اردو...)"
                className="w-full rounded-xl border border-white/15 bg-zinc-950 py-2 ps-9 pe-8 text-xs sm:text-sm text-white placeholder-zinc-500 focus:border-sky-400 focus:outline-none"
                autoFocus
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 -translate-y-1/2 end-2.5 text-zinc-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0" data-no-translate="true">
              <button
                type="button"
                onClick={() => choose('en')}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  currentLang === 'en'
                    ? 'border-sky-400 bg-sky-500 text-zinc-950'
                    : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => choose('ar')}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  currentLang === 'ar'
                    ? 'border-sky-400 bg-sky-500 text-zinc-950'
                    : 'border-white/12 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                العربية
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRegionFilter('all')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                regionFilter === 'all'
                  ? 'bg-sky-500 text-zinc-950'
                  : 'border border-white/10 bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
            >
              <Globe className="h-3 w-3" />
              <span>All ({SUPPORTED_LANGUAGES.length})</span>
            </button>
            {LANGUAGE_REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  regionFilter === region
                    ? 'bg-sky-500 text-zinc-950'
                    : 'border border-white/10 bg-zinc-900 text-zinc-300 hover:text-white'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {/* Language Grid */}
        <div
          data-no-translate="true"
          className="flex-1 overflow-y-auto p-4 sm:p-5"
        >
          {filteredLanguages.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-400">
              No languages matched "{query}".
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {filteredLanguages.map((item) => {
                const selected = item.code === currentLang;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => choose(item.code)}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-all ${
                      selected
                        ? 'border-sky-400 bg-sky-500/20 text-white shadow-[0_0_16px_rgba(56,189,248,0.22)]'
                        : 'border-white/10 bg-zinc-900/75 text-zinc-200 hover:border-sky-400/50 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-white">
                          {item.nativeName}
                        </span>
                        {('rtl' in item && item.rtl) && (
                          <span className="rounded bg-amber-500/20 px-1 py-0.2 text-[9px] font-bold text-amber-300">
                            RTL
                          </span>
                        )}
                      </div>
                      <div className="truncate text-[11px] text-zinc-400">
                        {item.name} · <span className="uppercase">{item.short}</span>
                      </div>
                    </div>
                    {selected && <Check className="h-4 w-4 shrink-0 text-sky-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
