import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { PieChart } from 'lucide-react';
import { Language, MENU_LOCALIZED, UI_TEXT } from '../game/i18n';
import { ARBISH_MENU, MenuItemId } from '../game/types';

export type OrderChartCategoryId =
  | 'smash-burgers'
  | 'crispy-chicken'
  | 'fries-sides'
  | 'drinks'
  | 'combo-meals'
  | 'sauces';

interface CategorySpec {
  id: OrderChartCategoryId;
  labelEn: string;
  labelAr: string;
  color: string;
}

const CATEGORY_SPECS: readonly CategorySpec[] = [
  {
    id: 'smash-burgers',
    labelEn: 'Smash Burgers',
    labelAr: 'برجر السماش',
    color: '#ef4444',
  },
  {
    id: 'crispy-chicken',
    labelEn: 'Crispy Chicken',
    labelAr: 'الدجاج المقرمش',
    color: '#f97316',
  },
  {
    id: 'fries-sides',
    labelEn: 'Fries & Sides',
    labelAr: 'البطاطس والمقبلات',
    color: '#f59e0b',
  },
  {
    id: 'drinks',
    labelEn: 'Drinks',
    labelAr: 'المشروبات',
    color: '#0ea5e9',
  },
  {
    id: 'combo-meals',
    labelEn: 'Combo Meals',
    labelAr: 'الوجبات',
    color: '#10b981',
  },
  {
    id: 'sauces',
    labelEn: 'Sauces',
    labelAr: 'الصوصات',
    color: '#a855f7',
  },
];

function classifyMenuItem(id: MenuItemId): OrderChartCategoryId {
  switch (id) {
    case 'classic-burger':
    case 'double-burger':
    case 'truffle-smash':
      return 'smash-burgers';
    case 'crispy-chicken-burger':
    case 'chicken-bites':
      return 'crispy-chicken';
    case 'soft-drink':
    case 'diet-soda':
    case 'water-bottle':
    case 'sun-top':
      return 'drinks';
    case 'kids-meal':
    case 'bites-combo':
    case 'spicy-chicken-meal':
    case 'double-smash-meal':
      return 'combo-meals';
    case 'cheese-sauce':
    case 'spicy-sauce':
    case 'classic-sauce':
    case 'maple-sauce':
    case 'cherry-sauce':
      return 'sauces';
    default:
      return 'fries-sides';
  }
}

interface CategoryDatum {
  id: OrderChartCategoryId;
  label: string;
  color: string;
  count: number;
  pct: number;
  items: Array<{ id: MenuItemId; name: string; count: number }>;
}

interface ShiftOrdersPieChartProps {
  breakdown?: Partial<Record<MenuItemId, number>>;
  totalOrdersFallback?: number;
  lang: Language;
}

export const ShiftOrdersPieChart: React.FC<ShiftOrdersPieChartProps> = ({
  breakdown,
  totalOrdersFallback = 0,
  lang,
}) => {
  const [activeId, setActiveId] = useState<OrderChartCategoryId | null>(null);
  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';

  const { slices, totalItems, topDishes } = useMemo(() => {
    const countsByCategory = new Map<
      OrderChartCategoryId,
      { count: number; items: Map<MenuItemId, number> }
    >();
    const allDishes: Array<{ id: MenuItemId; name: string; count: number; color: string }> = [];

    if (breakdown) {
      for (const [rawId, rawCount] of Object.entries(breakdown)) {
        const count = Number(rawCount) || 0;
        if (count <= 0) continue;
        const menuId = rawId as MenuItemId;
        if (!ARBISH_MENU[menuId]) continue;
        const catId = classifyMenuItem(menuId);
        const catSpec = CATEGORY_SPECS.find((c) => c.id === catId)!;
        let bucket = countsByCategory.get(catId);
        if (!bucket) {
          bucket = { count: 0, items: new Map() };
          countsByCategory.set(catId, bucket);
        }
        bucket.count += count;
        bucket.items.set(menuId, (bucket.items.get(menuId) ?? 0) + count);
        const dishName =
          MENU_LOCALIZED[lang][menuId]?.shortName ?? ARBISH_MENU[menuId].shortName;
        allDishes.push({ id: menuId, name: dishName, count, color: catSpec.color });
      }
    }

    const total = Array.from(countsByCategory.values()).reduce((sum, b) => sum + b.count, 0);
    const builtSlices: CategoryDatum[] = CATEGORY_SPECS.flatMap((spec) => {
      const bucket = countsByCategory.get(spec.id);
      if (!bucket || bucket.count <= 0) return [];
      const items = Array.from(bucket.items.entries())
        .map(([id, count]) => ({
          id,
          name: MENU_LOCALIZED[lang][id]?.shortName ?? ARBISH_MENU[id].shortName,
          count,
        }))
        .sort((a, b) => b.count - a.count);
      return [
        {
          id: spec.id,
          label: lang === 'ar' ? spec.labelAr : spec.labelEn,
          color: spec.color,
          count: bucket.count,
          pct: total > 0 ? Math.round((bucket.count / total) * 100) : 0,
          items,
        },
      ];
    }).sort((a, b) => b.count - a.count);

    allDishes.sort((a, b) => b.count - a.count);

    return {
      slices: builtSlices,
      totalItems: total,
      topDishes: allDishes.slice(0, 5),
    };
  }, [breakdown, lang]);

  const arcs = useMemo(() => {
    if (slices.length === 0) return [];
    const pieGen = d3
      .pie<CategoryDatum>()
      .value((d) => d.count)
      .sort(null)
      .padAngle(slices.length > 1 ? 0.025 : 0);

    const baseArc = d3
      .arc<d3.PieArcDatum<CategoryDatum>>()
      .innerRadius(48)
      .outerRadius(78)
      .cornerRadius(4);

    const hoverArc = d3
      .arc<d3.PieArcDatum<CategoryDatum>>()
      .innerRadius(48)
      .outerRadius(84)
      .cornerRadius(4);

    return pieGen(slices).map((datum) => ({
      datum,
      path: baseArc(datum) ?? '',
      hoverPath: hoverArc(datum) ?? '',
      centroid: baseArc.centroid(datum),
    }));
  }, [slices]);

  const activeSlice = slices.find((s) => s.id === activeId) ?? null;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="mt-4 rounded-xl border border-white/10 bg-zinc-900/90 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <PieChart className="h-4 w-4 text-amber-400 shrink-0" />
          <h3 className="font-display text-sm font-bold text-white">
            {t.shiftBreakdownTitle}
          </h3>
        </div>
        <span className="font-mono-tabular text-xs text-zinc-400">
          {totalItems > 0
            ? isRtl
              ? `${totalItems} طبق مقدم`
              : `${totalItems} items served`
            : isRtl
              ? `${totalOrdersFallback} طلبات`
              : `${totalOrdersFallback} orders`}
        </span>
      </div>

      {slices.length === 0 ? (
        <div className="py-6 text-center text-xs text-zinc-400">{t.shiftBreakdownEmpty}</div>
      ) : (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-[190px_1fr] items-center gap-4">
          <div className="relative mx-auto flex h-[184px] w-[184px] items-center justify-center">
            <svg
              viewBox="-92 -92 184 184"
              className="h-full w-full overflow-visible"
              role="img"
              aria-label={t.shiftBreakdownTitle}
            >
              {arcs.map(({ datum, path, hoverPath }) => {
                const isActive = activeId === datum.data.id;
                const dimmed = activeId !== null && !isActive;
                return (
                  <path
                    key={datum.data.id}
                    d={isActive ? hoverPath : path}
                    fill={datum.data.color}
                    fillOpacity={dimmed ? 0.38 : 0.95}
                    stroke="#09090b"
                    strokeWidth={1.5}
                    className="cursor-pointer transition-all duration-150"
                    onMouseEnter={() => setActiveId(datum.data.id)}
                    onMouseLeave={() => setActiveId(null)}
                    onClick={() =>
                      setActiveId((prev) => (prev === datum.data.id ? null : datum.data.id))
                    }
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
              {activeSlice ? (
                <>
                  <span
                    className="font-mono-tabular text-xl font-extrabold leading-none"
                    style={{ color: activeSlice.color }}
                  >
                    {activeSlice.pct}%
                  </span>
                  <span className="mt-1 line-clamp-2 text-[10px] font-semibold text-zinc-200 leading-tight">
                    {activeSlice.label}
                  </span>
                  <span className="mt-0.5 font-mono-tabular text-[10px] text-zinc-400">
                    {activeSlice.count}x
                  </span>
                </>
              ) : (
                <>
                  <span className="font-mono-tabular text-2xl font-extrabold text-white leading-none">
                    {totalItems}
                  </span>
                  <span className="mt-1 text-[10px] font-medium text-zinc-400">
                    {isRtl ? 'إجمالي الأطباق' : 'Dishes Served'}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-2.5 min-w-0">
            <div className="space-y-1.5">
              {slices.map((slice) => {
                const isActive = activeId === slice.id;
                return (
                  <button
                    key={slice.id}
                    type="button"
                    onMouseEnter={() => setActiveId(slice.id)}
                    onMouseLeave={() => setActiveId(null)}
                    onClick={() =>
                      setActiveId((prev) => (prev === slice.id ? null : slice.id))
                    }
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                      isActive
                        ? 'border-white/25 bg-zinc-800/90'
                        : 'border-white/5 bg-zinc-950/60 hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: slice.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate font-semibold text-zinc-100">{slice.label}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono-tabular text-[11px] shrink-0">
                      <span className="font-bold text-white">{slice.count}</span>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span className="w-9 text-end font-semibold text-zinc-300">
                        {slice.pct}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {topDishes.length > 0 && (
              <div className="border-t border-white/10 pt-2 text-[11px] text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold text-zinc-300">
                  {isRtl ? 'الأكثر طلباً:' : 'Top Items:'}
                </span>
                {topDishes.map((dish, idx) => (
                  <React.Fragment key={dish.id}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                    )}
                    <span className="font-mono-tabular text-zinc-200">
                      {dish.name}{' '}
                      <span className="text-amber-300 font-semibold">×{dish.count}</span>
                    </span>
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
