import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Flame,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { ARBISH_MENU, MenuItemId } from '../game/types';
import { FestivalUiTheme } from '../game/festivalUi';
import { formatRiyal, Language, MENU_LOCALIZED } from '../game/i18n';

export type RecipeCategory = 'all' | 'burgers' | 'sides' | 'meals' | 'secret';

export type RecipeStation = 'grill' | 'fryer' | 'prep' | 'drinks' | 'serve';

export type RecipeVisualLayer =
  | 'bottom-bun'
  | 'cooked-patty'
  | 'cheese'
  | 'lettuce'
  | 'tomato'
  | 'jalapeno'
  | 'mozzarella'
  | 'classic-sauce'
  | 'spicy-sauce'
  | 'cheese-sauce'
  | 'maple-sauce'
  | 'cherry-sauce'
  | 'top-bun'
  | 'fries'
  | 'chicken-box'
  | 'sides-box'
  | 'soda'
  | 'sun-top'
  | 'kids-box'
  | 'kids-toy'
  | 'plate-tray';

export interface RecipeStep {
  visualLayer: RecipeVisualLayer;
  station: RecipeStation;
  labelEn: string;
  labelAr: string;
  detailEn: string;
  detailAr: string;
  countNote?: string;
}

export interface RecipeDefinition {
  uid: string;
  menuItemId: MenuItemId;
  category: Exclude<RecipeCategory, 'all'>;
  isSecret?: boolean;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  tipEn: string;
  tipAr: string;
  steps: RecipeStep[];
}

const STATION_META: Record<
  RecipeStation,
  {
    en: string;
    ar: string;
    badgeClass: string;
  }
> = {
  grill: {
    en: 'Station 2 · Grill',
    ar: 'المحطة ٢ · الشواية',
    badgeClass: 'border-orange-400/35 bg-orange-500/15 text-orange-200',
  },
  fryer: {
    en: 'Station 3 · Fryer',
    ar: 'المحطة ٣ · القلاية',
    badgeClass: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
  },
  prep: {
    en: 'Station 4 · Prep Board',
    ar: 'المحطة ٤ · طاولة التحضير',
    badgeClass: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  },
  drinks: {
    en: 'Station 5 · Drinks Fridge',
    ar: 'المحطة ٥ · ثلاجة المشروبات',
    badgeClass: 'border-sky-400/35 bg-sky-500/15 text-sky-200',
  },
  serve: {
    en: 'Plate [F] · Serve',
    ar: 'تقديم [F] · جاهز',
    badgeClass: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
  },
};

export const RECIPE_BOOK_ITEMS: RecipeDefinition[] = [
  // ── Specialized Burgers ─────────────────────────────────────────────
  {
    uid: 'classic-burger',
    menuItemId: 'classic-burger',
    category: 'burgers',
    titleEn: 'Arbish Classic Burger',
    titleAr: 'برجر أربش كلاسيك',
    subtitleEn: 'Toasted sesame bun, single seared beef patty, cheddar & crisp lettuce',
    subtitleAr: 'خبز سمسم محمص مع شريحة لحم مشوية وجبن شيدر وخس طازج',
    tipEn: 'Place bottom bun first, sear patty on the grill, then finish with cheese, lettuce, and crown bun before pressing F.',
    tipAr: 'ضع الخبز السفلي أولاً، اشوِ اللحم على الشواية، ثم أضف الجبن والخس والخبز العلوي واضغط F للتجهيز.',
    steps: [
      {
        visualLayer: 'bottom-bun',
        station: 'prep',
        labelEn: 'Bottom Toasted Bun',
        labelAr: 'الخبز السفلي المحمص',
        detailEn: 'Toast or grab a golden bottom bun and set it on the Prep Board.',
        detailAr: 'ضع قطعة الخبز السفلية المحمصة على لوح التحضير.',
      },
      {
        visualLayer: 'cooked-patty',
        station: 'grill',
        labelEn: 'Seared Beef Patty',
        labelAr: 'شريحة لحم مشوية',
        detailEn: 'Sear a fresh beef patty on the grill until golden brown (do not burn).',
        detailAr: 'اشوِ قطعة اللحم على الشواية حتى تتحمر بإتقان بدون احتراق.',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'Melted Cheddar Slice',
        labelAr: 'شريحة جبن شيدر',
        detailEn: 'Lay a rich cheddar slice directly over the hot seared patty.',
        detailAr: 'أضف شريحة جبن الشيدر فوق اللحم الساخن مباشرة.',
      },
      {
        visualLayer: 'lettuce',
        station: 'prep',
        labelEn: 'Crisp Lettuce',
        labelAr: 'خس طازج مقرمش',
        detailEn: 'Add fresh crisp lettuce leaves for cool crunch.',
        detailAr: 'أضف أوراق الخس الطازجة لمذاق متوازن ومقرمش.',
      },
      {
        visualLayer: 'top-bun',
        station: 'prep',
        labelEn: 'Sesame Crown Bun',
        labelAr: 'الخبز العلوي بالسمسم',
        detailEn: 'Cap the burger with the toasted crown bun.',
        detailAr: 'أغلق البرجر بقطعة الخبز العلوية بالسمسم.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F at the Prep Board to plate for 100% assembly accuracy.',
        detailAr: 'اضغط F عند طاولة التحضير لوضع البرجر على صينية التقديم بدقة ١٠٠٪.',
      },
    ],
  },
  {
    uid: 'double-burger',
    menuItemId: 'double-burger',
    category: 'burgers',
    titleEn: 'Double Smash Burger',
    titleAr: 'دبل سماش برجر',
    subtitleEn: 'Two seared smash patties, double melted cheddar & juicy tomato slices',
    subtitleAr: 'شريحتا لحم سماش مشويتان مع دبل جبن شيدر وشرائح طماطم طازجة',
    tipEn: 'Both patties and both cheddar slices count toward full 100% accuracy — do not skip the second cheese slice!',
    tipAr: 'كلتا الشريحتين وطبقتا الجبن مطلوبتان لدقة ١٠٠٪ — لا تنسَ شريحة الجبن الثانية!',
    steps: [
      {
        visualLayer: 'bottom-bun',
        station: 'prep',
        labelEn: 'Bottom Toasted Bun',
        labelAr: 'الخبز السفلي المحمص',
        detailEn: 'Set the toasted bottom bun at the center of the Prep Board.',
        detailAr: 'ضع الخبز السفلي المحمص في منتصف لوح التحضير.',
      },
      {
        visualLayer: 'cooked-patty',
        station: 'grill',
        labelEn: 'First Seared Smash Patty',
        labelAr: 'شريحة سماش الأولى',
        detailEn: 'Grill patty #1 and place it cleanly on the bottom bun.',
        detailAr: 'اشوِ الشريحة الأولى وضعها على الخبز السفلي.',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'First Cheddar Layer',
        labelAr: 'طبقة الجبن الأولى',
        detailEn: 'Melt a cheddar slice over the first patty.',
        detailAr: 'ضع شريحة الجبن الأولى فوق اللحم الأول.',
      },
      {
        visualLayer: 'cooked-patty',
        station: 'grill',
        labelEn: 'Second Seared Smash Patty',
        labelAr: 'شريحة سماش الثانية',
        detailEn: 'Stack the second hot smash patty right on top.',
        detailAr: 'أضف شريحة اللحم المشوية الثانية فوق الطبقة الأولى.',
        countNote: '×2',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'Second Cheddar Layer',
        labelAr: 'طبقة الجبن الثانية',
        detailEn: 'Add the second cheddar slice for full double-cheese melt.',
        detailAr: 'أضف شريحة الجبن الثانية لإكمال الدبل تشيز.',
        countNote: '×2',
      },
      {
        visualLayer: 'tomato',
        station: 'prep',
        labelEn: 'Fresh Tomato Slices',
        labelAr: 'شرائح طماطم طازجة',
        detailEn: 'Top with ripe sliced tomato before closing.',
        detailAr: 'ضع شرائح الطماطم الطازجة قبل إغلاق البرجر.',
      },
      {
        visualLayer: 'top-bun',
        station: 'prep',
        labelEn: 'Sesame Crown Bun',
        labelAr: 'الخبز العلوي بالسمسم',
        detailEn: 'Crown the Double Smash with the top bun.',
        detailAr: 'أغلق الدبل سماش بالخبز العلوي.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate your Double Smash stack.',
        detailAr: 'اضغط F لتجهيز صينية الدبل سماش.',
      },
    ],
  },
  {
    uid: 'truffle-smash',
    menuItemId: 'truffle-smash',
    category: 'burgers',
    titleEn: 'Supreme Smash Burger',
    titleAr: 'سوبريم سماش برجر',
    subtitleEn: 'Signature sauce-infused smash burger with toasted bun, beef & cheddar',
    subtitleAr: 'برجر سماش فاخر بالصوص المميز مع اللحم المشوي والجبن والخبز المحمص',
    tipEn: 'Any signature sauce (Classic, Spicy, Cheese, Maple, or Cherry) completes Supreme Smash at 100% accuracy!',
    tipAr: 'أي صوص مميز (كلاسيك، حار، جبن، ميبل، أو كرز) يكمل السوبريم سماش بدقة ١٠٠٪!',
    steps: [
      {
        visualLayer: 'bottom-bun',
        station: 'prep',
        labelEn: 'Bottom Toasted Bun',
        labelAr: 'الخبز السفلي المحمص',
        detailEn: 'Place a warm toasted bottom bun onto the board.',
        detailAr: 'ضع قطعة الخبز السفلية الدافئة على الطاولة.',
      },
      {
        visualLayer: 'cooked-patty',
        station: 'grill',
        labelEn: 'Seared Beef Patty',
        labelAr: 'شريحة لحم سماش مشوية',
        detailEn: 'Grill one juicy beef smash patty to golden perfection.',
        detailAr: 'اشوِ قطعة لحم سماش واحدة حتى تنضج تماماً.',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'Melted Cheddar Slice',
        labelAr: 'شريحة جبن شيدر',
        detailEn: 'Layer one cheddar cheese slice over the beef.',
        detailAr: 'ضع شريحة جبن الشيدر فوق اللحم المشوي.',
      },
      {
        visualLayer: 'classic-sauce',
        station: 'prep',
        labelEn: 'Signature Sauce Drizzle',
        labelAr: 'إضافة الصوص المميز',
        detailEn: 'Add Classic Sauce (or Spicy / Cheese / Maple / Cherry) onto the cheese.',
        detailAr: 'أضف الصوص الكلاسيكي (أو الحار / الجبن / الميبل / الكرز) فوق الجبن.',
      },
      {
        visualLayer: 'top-bun',
        station: 'prep',
        labelEn: 'Sesame Crown Bun',
        labelAr: 'الخبز العلوي بالسمسم',
        detailEn: 'Seal the glaze beneath the sesame crown bun.',
        detailAr: 'أغلق البرجر بالخبز العلوي بالسمسم.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate Supreme Smash for service.',
        detailAr: 'اضغط F لتجهيز صينية سوبريم سماش.',
      },
    ],
  },
  {
    uid: 'crispy-chicken-burger',
    menuItemId: 'crispy-chicken-burger',
    category: 'burgers',
    titleEn: 'Nashville Strips',
    titleAr: 'ناشفيل ستربس',
    subtitleEn: 'Crispy golden chicken tenders finished with fiery Nashville or signature sauce',
    subtitleAr: 'أصابع دجاج مقرمشة ذهبية تُقدّم مع صوص ناشفيل الحار أو الصوص المميز',
    tipEn: 'Do NOT add burger buns here — combine Chicken Strips Box + Sauce directly on the Prep Board.',
    tipAr: 'لا تضف خبز البرجر هنا — اجمع علبة الدجاج المقرمش + الصوص مباشرة على طاولة التحضير.',
    steps: [
      {
        visualLayer: 'chicken-box',
        station: 'fryer',
        labelEn: 'Fry Crispy Chicken Strips',
        labelAr: 'قلي أصابع الدجاج المقرمشة',
        detailEn: 'Drop chicken strips in the Fryer until crisp golden, then place the Chicken Box on the Prep Board.',
        detailAr: 'اقلِ أصابع الدجاج في القلاية حتى تصبح ذهبية مقرمشة ثم ضعها على لوح التحضير.',
      },
      {
        visualLayer: 'spicy-sauce',
        station: 'prep',
        labelEn: 'Nashville Spicy / Signature Sauce',
        labelAr: 'صوص ناشفيل الحار / المميز',
        detailEn: 'Add Spicy Sauce (or any signature sauce cup) on the Prep Board to coat the strips.',
        detailAr: 'أضف الصوص الحار (أو أي صوص مميز) لتغطية قطع الدجاج المقرمشة.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate Nashville Strips.',
        detailAr: 'اضغط F لتجهيز صينية ناشفيل ستربس.',
      },
    ],
  },
  {
    uid: 'chicken-bites',
    menuItemId: 'chicken-bites',
    category: 'burgers',
    titleEn: 'Chicken Strips',
    titleAr: 'تشيكن ستربس',
    subtitleEn: 'Golden seasoned chicken tenders served crisp straight from the fryer',
    subtitleAr: 'أصابع دجاج متبلة ذهبية مقرمشة تُقدم طازجة من القلاية مباشرة',
    tipEn: 'Fast high-margin item: fry Chicken Strips basket and plate immediately with F.',
    tipAr: 'طلب سريع ومربح: اقلِ سلة الدجاج المقرمش وقدّمها مباشرة بالضغط على F.',
    steps: [
      {
        visualLayer: 'chicken-box',
        station: 'fryer',
        labelEn: 'Fry Golden Chicken Box',
        labelAr: 'قلي علبة الدجاج الذهبية',
        detailEn: 'Fry the chicken basket at Station 3 until crispy and place it on the Prep Board.',
        detailAr: 'اقلِ سلة الدجاج في المحطة ٣ حتى تقرمش ثم ضعها على طاولة التحضير.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate Chicken Strips cleanly.',
        detailAr: 'اضغط F لتجهيز صينية تشيكن ستربس.',
      },
    ],
  },

  // ── Loaded Fries & Sides ────────────────────────────────────────────
  {
    uid: 'brisket-fries',
    menuItemId: 'brisket-fries',
    category: 'sides',
    titleEn: 'Brisket Fries',
    titleAr: 'بريسكت فرايز',
    subtitleEn: 'Spiced fries topped with chopped seared beef, cheddar & sweet pomegranate sauce',
    subtitleAr: 'بطاطس متبلة مع لحم البريسكت المشوي وجبن الشيدر وصوص الرمان المميز',
    tipEn: 'Using Cherry Sauce or Classic Sauce completes the pomegranate-style glaze at 100% accuracy.',
    tipAr: 'استخدام صوص الكرز أو الكلاسيك يمنحك صوص التغطية المثالي بدقة ١٠٠٪.',
    steps: [
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Crispy Spiced Fries Base',
        labelAr: 'قاعدة البطاطس المقرمشة المتبلة',
        detailEn: 'Fry a potato basket at Station 3 and place the hot fries on the Prep Board.',
        detailAr: 'اقلِ سلة البطاطس في المحطة ٣ وضع البطاطس الساخنة على لوح التحضير.',
      },
      {
        visualLayer: 'cooked-patty',
        station: 'grill',
        labelEn: 'Seared Brisket / Beef',
        labelAr: 'لحم البريسكت المشوي',
        detailEn: 'Sear a beef patty on the grill and layer it over the hot fries.',
        detailAr: 'اشوِ قطعة لحم على الشواية وأضفها فوق البطاطس الساخنة.',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'Melted Cheddar Layer',
        labelAr: 'طبقة جبن الشيدر',
        detailEn: 'Add sliced cheddar cheese to melt over the brisket.',
        detailAr: 'أضف جبن الشيدر ليذوب فوق اللحم والبطاطس.',
      },
      {
        visualLayer: 'cherry-sauce',
        station: 'prep',
        labelEn: 'Pomegranate / Signature Sauce',
        labelAr: 'صوص الرمان / الصوص المميز',
        detailEn: 'Finish with signature sauce (Cherry or Classic) before plating.',
        detailAr: 'أنهِ الطبق بصوص الكرز أو الكلاسيك قبل التقديم.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate loaded Brisket Fries.',
        detailAr: 'اضغط F لتجهيز صينية بريسكت فرايز.',
      },
    ],
  },
  {
    uid: 'nashville-fries',
    menuItemId: 'nashville-fries',
    category: 'sides',
    titleEn: 'Nashville Fries',
    titleAr: 'ناشفيل فرايز',
    subtitleEn: 'Hot fries loaded with crispy chicken strips & spicy Nashville drizzle',
    subtitleAr: 'بطاطس ساخنة مغطاة بأصابع الدجاج المقرمشة وصوص ناشفيل الحار',
    tipEn: 'Both Fries + Chicken Box come from the Fryer; add Spicy Sauce at the Prep Board.',
    tipAr: 'البطاطس وعلبة الدجاج كلاهما من القلاية؛ أضف الصوص الحار على طاولة التحضير.',
    steps: [
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Crispy Spiced Fries',
        labelAr: 'بطاطس متبلة مقرمشة',
        detailEn: 'Fry potato basket at Station 3 and set fries on the Prep Board.',
        detailAr: 'اقلِ سلة البطاطس في المحطة ٣ وضعها على طاولة التحضير.',
      },
      {
        visualLayer: 'chicken-box',
        station: 'fryer',
        labelEn: 'Crispy Chicken Strips',
        labelAr: 'أصابع دجاج مقرمشة',
        detailEn: 'Fry chicken strips basket and stack them onto the fries.',
        detailAr: 'اقلِ سلة الدجاج وضعها فوق البطاطس.',
      },
      {
        visualLayer: 'spicy-sauce',
        station: 'prep',
        labelEn: 'Spicy Nashville Drizzle',
        labelAr: 'صوص ناشفيل الحار',
        detailEn: 'Drizzle Spicy Sauce (or signature sauce) across the chicken & fries.',
        detailAr: 'أضف الصوص الحار أو الصوص المميز فوق الدجاج والبطاطس.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate Nashville Fries.',
        detailAr: 'اضغط F لتجهيز صينية ناشفيل فرايز.',
      },
    ],
  },
  {
    uid: 'arbish-fries',
    menuItemId: 'arbish-fries',
    category: 'sides',
    titleEn: 'Arbish Fries',
    titleAr: 'أربش فرايز',
    subtitleEn: 'Signature loaded fries with crispy chicken strips, cheddar & sliced jalapeños',
    subtitleAr: 'بطاطس أربش المميزة مع الدجاج المقرمش وجبن الشيدر وشرائح الهالبينو',
    tipEn: 'Jalapeño is the key distinguisher between Arbish Fries and Nashville Fries!',
    tipAr: 'شرائح الهالبينو هي العنصر الأساسي الذي يميز أربش فرايز عن ناشفيل فرايز!',
    steps: [
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Crispy Spiced Fries',
        labelAr: 'بطاطس متبلة مقرمشة',
        detailEn: 'Fry potato basket until golden and lay on the Prep Board.',
        detailAr: 'اقلِ سلة البطاطس حتى تصبح ذهبية وضعها على طاولة التحضير.',
      },
      {
        visualLayer: 'chicken-box',
        station: 'fryer',
        labelEn: 'Crispy Chicken Strips',
        labelAr: 'أصابع دجاج مقرمشة',
        detailEn: 'Add golden fried chicken strips over the fries.',
        detailAr: 'أضف أصابع الدجاج المقرمشة فوق البطاطس.',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'Cheddar Cheese',
        labelAr: 'جبن شيدر',
        detailEn: 'Layer rich cheddar cheese across the strips.',
        detailAr: 'أضف جبن الشيدر فوق قطع الدجاج والبطاطس.',
      },
      {
        visualLayer: 'jalapeno',
        station: 'prep',
        labelEn: 'Spicy Jalapeño Rings',
        labelAr: 'شرائح هالبينو حارة',
        detailEn: 'Top with fresh jalapeño slices for signature Arbish kick.',
        detailAr: 'زيّن الطبق بشرائح الهالبينو لنكهة أربش المميزة.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate Arbish Fries.',
        detailAr: 'اضغط F لتجهيز صينية أربش فرايز.',
      },
    ],
  },
  {
    uid: 'jalapeno-bites',
    menuItemId: 'jalapeno-bites',
    category: 'sides',
    titleEn: 'Jalapeño Bites (4 pcs)',
    titleAr: 'هالبينو بايتس (٤ قطع)',
    subtitleEn: 'Crispy golden appetizer bites paired with spicy jalapeño kick',
    subtitleAr: 'مقبلات ذهبية مقرمشة مع نكهة الهالبينو الحارة',
    tipEn: 'Fry the Sides Basket (not Fries or Chicken) then add Jalapeño on the Prep Board.',
    tipAr: 'اقلِ سلة المقبلات (وليس البطاطس أو الدجاج) ثم أضف الهالبينو على لوح التحضير.',
    steps: [
      {
        visualLayer: 'sides-box',
        station: 'fryer',
        labelEn: 'Fry Appetizer Sides Basket',
        labelAr: 'قلي سلة المقبلات',
        detailEn: 'Cook the Sides Basket at Station 3 until crispy.',
        detailAr: 'اقلِ سلة المقبلات في المحطة ٣ حتى تقرمش.',
      },
      {
        visualLayer: 'jalapeno',
        station: 'prep',
        labelEn: 'Jalapeño Garnish (4 pcs)',
        labelAr: 'إضافة الهالبينو (٤ قطع)',
        detailEn: 'Add Jalapeño at the Prep Board to turn the sides box into Jalapeño Bites.',
        detailAr: 'أضف الهالبينو على لوح التحضير لإكمال هالبينو بايتس.',
        countNote: '4 pcs',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate Jalapeño Bites.',
        detailAr: 'اضغط F لتجهيز صينية هالبينو بايتس.',
      },
    ],
  },
  {
    uid: 'cheesy-bites',
    menuItemId: 'cheesy-bites',
    category: 'sides',
    titleEn: 'Cheesy Bites (4 pcs)',
    titleAr: 'تشيزي بايتس (٤ قطع)',
    subtitleEn: 'Golden fried appetizer bites stuffed & topped with melted cheddar',
    subtitleAr: 'مقبلات مقرمشة محشوة ومغطاة بجبن الشيدر الذائب',
    tipEn: 'Sides Box + Cheese Slice = Cheesy Bites; Sides Box + Mozzarella = Mozzarella Sticks.',
    tipAr: 'سلة المقبلات + شريحة جبن = تشيزي بايتس؛ أما + موزاريلا = أصابع موزاريلا.',
    steps: [
      {
        visualLayer: 'sides-box',
        station: 'fryer',
        labelEn: 'Fry Appetizer Sides Basket',
        labelAr: 'قلي سلة المقبلات',
        detailEn: 'Fry the Sides Basket until golden crisp.',
        detailAr: 'اقلِ سلة المقبلات حتى تصبح ذهبية مقرمشة.',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'Melted Cheddar (4 pcs)',
        labelAr: 'إضافة جبن الشيدر (٤ قطع)',
        detailEn: 'Add Cheese on the Prep Board to complete Cheesy Bites.',
        detailAr: 'أضف الجبن على لوح التحضير لإكمال تشيزي بايتس.',
        countNote: '4 pcs',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate Cheesy Bites.',
        detailAr: 'اضغط F لتجهيز صينية تشيزي بايتس.',
      },
    ],
  },
  {
    uid: 'mozzarella-sticks',
    menuItemId: 'mozzarella-sticks',
    category: 'sides',
    titleEn: 'Mozzarella Sticks (4 pcs)',
    titleAr: 'أصابع موزاريلا (٤ قطع)',
    subtitleEn: 'Crisp breaded mozzarella sticks with hot cheese stretch',
    subtitleAr: 'أصابع موزاريلا مقرمشة بالبقسماط مع جبن ذائب مطاطي',
    tipEn: 'Pair the fried Sides Box with Mozzarella on the Prep Board.',
    tipAr: 'اجمع علبة المقبلات المقلية مع الموزاريلا على طاولة التحضير.',
    steps: [
      {
        visualLayer: 'sides-box',
        station: 'fryer',
        labelEn: 'Fry Appetizer Sides Basket',
        labelAr: 'قلي سلة المقبلات',
        detailEn: 'Cook the Sides Basket at the Fryer station.',
        detailAr: 'اقلِ سلة المقبلات في محطة القلاية.',
      },
      {
        visualLayer: 'mozzarella',
        station: 'prep',
        labelEn: 'Mozzarella Cheese (4 pcs)',
        labelAr: 'جبن موزاريلا (٤ قطع)',
        detailEn: 'Add Mozzarella on the Prep Board to form crispy sticks.',
        detailAr: 'أضف الموزاريلا على لوح التحضير لتشكيل أصابع الموزاريلا.',
        countNote: '4 pcs',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate Mozzarella Sticks.',
        detailAr: 'اضغط F لتجهيز صينية أصابع الموزاريلا.',
      },
    ],
  },
  {
    uid: 'onion-rings',
    menuItemId: 'onion-rings',
    category: 'sides',
    titleEn: 'Onion Rings (6 pcs)',
    titleAr: 'حلقات البصل (٦ قطع)',
    subtitleEn: 'Golden crispy battered onion rings served straight from the sides fryer',
    subtitleAr: 'حلقات بصل مقرمشة ذهبية تُقدّم طازجة من القلاية',
    tipEn: 'A plain fried Sides Box with no extra toppings plates directly as Onion Rings.',
    tipAr: 'علبة المقبلات المقلية بدون إضافات إضافية تُقدّم مباشرة كحلقات البصل.',
    steps: [
      {
        visualLayer: 'sides-box',
        station: 'fryer',
        labelEn: 'Fry Sides Basket',
        labelAr: 'قلي سلة المقبلات',
        detailEn: 'Fry the Sides Basket until crunchy golden and place on the Prep Board.',
        detailAr: 'اقلِ سلة المقبلات حتى تصبح مقرمشة وضعها على لوح التحضير.',
        countNote: '6 pcs',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to serve crispy Onion Rings.',
        detailAr: 'اضغط F لتقديم حلقات البصل المقرمشة.',
      },
    ],
  },
  {
    uid: 'loaded-fries',
    menuItemId: 'loaded-fries',
    category: 'sides',
    titleEn: 'Spiced Crispy Fries',
    titleAr: 'بطاطس مقرمشة متبلة',
    subtitleEn: 'Classic Arbish seasoned golden fries',
    subtitleAr: 'بطاطس أربش الذهبية المقرمشة بتتبيلتها الخاصة',
    tipEn: 'Great foundation for Brisket Fries, Nashville Fries, Arbish Fries, and Combo Meals.',
    tipAr: 'الأساس الذهبي لبريسكت فرايز وناشفيل فرايز وأربش فرايز والوجبات الكاملة.',
    steps: [
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Fry Potato Basket',
        labelAr: 'قلي سلة البطاطس',
        detailEn: 'Fry a fresh potato basket until golden crisp and set on the Prep Board.',
        detailAr: 'اقلِ سلة البطاطس حتى تتحمر وتقرمش ثم ضعها على الطاولة.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate & Serve Tray [F]',
        labelAr: 'تجهيز الصينية [F]',
        detailEn: 'Press F to plate Spiced Fries.',
        detailAr: 'اضغط F لتجهيز صينية البطاطس.',
      },
    ],
  },

  // ── Signature Combo Meals ───────────────────────────────────────────
  {
    uid: 'bites-combo',
    menuItemId: 'bites-combo',
    category: 'meals',
    titleEn: 'Classic Combo Meal',
    titleAr: 'وجبة كومبو كلاسيك',
    subtitleEn: 'Full Arbish Classic burger paired with spiced fries & a cold Pepsi',
    subtitleAr: 'برجر أربش كلاسيك كامل مع بطاطس مقرمشة متبلة ومشروب بيبسي بارد',
    tipEn: 'Include Cheese + Lettuce on the burger alongside Fries & Pepsi for 100% Combo accuracy.',
    tipAr: 'أضف الجبن والخس مع البرجر بجانب البطاطس والبيبسي لتحصل على دقة ١٠٠٪.',
    steps: [
      {
        visualLayer: 'bottom-bun',
        station: 'prep',
        labelEn: 'Bottom Toasted Bun',
        labelAr: 'الخبز السفلي المحمص',
        detailEn: 'Start with a toasted bottom bun on the Prep Board.',
        detailAr: 'ابدأ بوضع الخبز السفلي المحمص على طاولة التحضير.',
      },
      {
        visualLayer: 'cooked-patty',
        station: 'grill',
        labelEn: 'Seared Beef Patty',
        labelAr: 'شريحة لحم مشوية',
        detailEn: 'Sear a beef patty on the grill and place onto the bun.',
        detailAr: 'اشوِ شريحة اللحم وضعها فوق الخبز.',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'Cheddar + Lettuce',
        labelAr: 'جبن شيدر + خس',
        detailEn: 'Layer Cheese and Crisp Lettuce onto the seared patty.',
        detailAr: 'أضف شريحة الجبن والخس الطازج فوق اللحم.',
      },
      {
        visualLayer: 'top-bun',
        station: 'prep',
        labelEn: 'Sesame Crown Bun',
        labelAr: 'الخبز العلوي بالسمسم',
        detailEn: 'Close the Arbish Classic burger with the crown bun.',
        detailAr: 'أغلق برجر أربش كلاسيك بالخبز العلوي.',
      },
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Add Spiced Crispy Fries',
        labelAr: 'إضافة البطاطس المقرمشة',
        detailEn: 'Fry a potato basket and place fries beside the burger.',
        detailAr: 'اقلِ سلة البطاطس وضعها بجانب البرجر على اللوح.',
      },
      {
        visualLayer: 'soda',
        station: 'drinks',
        labelEn: 'Add Cold Pepsi Can',
        labelAr: 'إضافة علبة بيبسي باردة',
        detailEn: 'Grab a cold Pepsi from the Drinks Fridge and add to the board.',
        detailAr: 'أحضر علبة بيبسي باردة من ثلاجة المشروبات وأضفها للطلب.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate Full Combo [F]',
        labelAr: 'تجهيز الوجبة الكاملة [F]',
        detailEn: 'Press F to plate the full Classic Combo tray.',
        detailAr: 'اضغط F لتجهيز صينية وجبة الكومبو الكلاسيكية.',
      },
    ],
  },
  {
    uid: 'double-smash-meal',
    menuItemId: 'double-smash-meal',
    category: 'meals',
    titleEn: 'Double Smash Meal',
    titleAr: 'وجبة دبل سماش',
    subtitleEn: 'Double-patty, double-cheese smash burger served with spiced fries & cold Pepsi',
    subtitleAr: 'برجر دبل سماش بشريحتي لحم ودبل جبن مع بطاطس مقرمشة وبيبسي بارد',
    tipEn: 'Double Smash Meal uses 2× Beef Patties + 2× Cheddar + Buns + Fries + Pepsi.',
    tipAr: 'وجبة دبل سماش تتطلب شريحتي لحم + طبقتي جبن + خبز + بطاطس + بيبسي.',
    steps: [
      {
        visualLayer: 'bottom-bun',
        station: 'prep',
        labelEn: 'Bottom Toasted Bun',
        labelAr: 'الخبز السفلي المحمص',
        detailEn: 'Set bottom bun on the Prep Board.',
        detailAr: 'ضع الخبز السفلي المحمص على لوح التحضير.',
      },
      {
        visualLayer: 'cooked-patty',
        station: 'grill',
        labelEn: 'Double Seared Patties (×2)',
        labelAr: 'شريحتا لحم سماش (×٢)',
        detailEn: 'Grill and stack two seared beef smash patties.',
        detailAr: 'اشوِ قطعتي لحم سماش وضعهما فوق بعضهما.',
        countNote: '×2',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'Double Cheddar (×2)',
        labelAr: 'دبل جبن شيدر (×٢)',
        detailEn: 'Add two slices of cheddar cheese over the patties.',
        detailAr: 'أضف شريحتين من جبن الشيدر فوق اللحم.',
        countNote: '×2',
      },
      {
        visualLayer: 'top-bun',
        station: 'prep',
        labelEn: 'Sesame Crown Bun',
        labelAr: 'الخبز العلوي بالسمسم',
        detailEn: 'Cap the double stack with the crown bun.',
        detailAr: 'أغلق الساندويتش بالخبز العلوي بالسمسم.',
      },
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Spiced Crispy Fries',
        labelAr: 'بطاطس مقرمشة متبلة',
        detailEn: 'Add hot crispy fries from the Fryer.',
        detailAr: 'أضف البطاطس المقرمشة الساخنة من القلاية.',
      },
      {
        visualLayer: 'soda',
        station: 'drinks',
        labelEn: 'Cold Pepsi Can',
        labelAr: 'علبة بيبسي باردة',
        detailEn: 'Place a cold Pepsi can beside the fries.',
        detailAr: 'ضع علبة بيبسي باردة بجانب البطاطس.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate Full Meal [F]',
        labelAr: 'تجهيز الوجبة [F]',
        detailEn: 'Press F to plate the complete Double Smash Meal.',
        detailAr: 'اضغط F لتجهيز صينية وجبة دبل سماش.',
      },
    ],
  },
  {
    uid: 'spicy-chicken-meal',
    menuItemId: 'spicy-chicken-meal',
    category: 'meals',
    titleEn: 'Nashville Strips Meal',
    titleAr: 'وجبة ناشفيل ستربس',
    subtitleEn: 'Crispy chicken strips combo with spiced fries & ice-cold Pepsi',
    subtitleAr: 'وجبة أصابع الدجاج المقرمشة مع البطاطس المتبلة ومشروب بيبسي بارد',
    tipEn: 'No buns needed — combine Chicken Box + Fries + Pepsi and press F!',
    tipAr: 'لا حاجة للخبز — اجمع علبة الدجاج + البطاطس + البيبسي واضغط F!',
    steps: [
      {
        visualLayer: 'chicken-box',
        station: 'fryer',
        labelEn: 'Crispy Chicken Strips Box',
        labelAr: 'علبة الدجاج المقرمش',
        detailEn: 'Fry chicken strips basket until golden and set on the Prep Board.',
        detailAr: 'اقلِ سلة الدجاج حتى تقرمش وضعها على لوح التحضير.',
      },
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Spiced Crispy Fries',
        labelAr: 'بطاطس مقرمشة متبلة',
        detailEn: 'Fry potato basket and place fries alongside the strips.',
        detailAr: 'اقلِ سلة البطاطس وضعها بجانب الدجاج.',
      },
      {
        visualLayer: 'soda',
        station: 'drinks',
        labelEn: 'Cold Pepsi Can',
        labelAr: 'علبة بيبسي باردة',
        detailEn: 'Add a cold Pepsi can from the Drinks Fridge.',
        detailAr: 'أحضر علبة بيبسي باردة من ثلاجة المشروبات.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate Full Meal [F]',
        labelAr: 'تجهيز الوجبة [F]',
        detailEn: 'Press F to plate Nashville Strips Meal.',
        detailAr: 'اضغط F لتجهيز صينية وجبة ناشفيل ستربس.',
      },
    ],
  },
  {
    uid: 'kids-meal',
    menuItemId: 'kids-meal',
    category: 'meals',
    titleEn: 'Kids Meal (with Surprise Toy)',
    titleAr: 'وجبة الأطفال (مع لعبة مفاجأة)',
    subtitleEn: 'Royal Kids Box + Surprise Toy + Mini Burger (or Strips) + Fries + Drink',
    subtitleAr: 'صندوق وجبة الأطفال + لعبة مفاجأة + ميني برجر (أو دجاج) + بطاطس + مشروب',
    tipEn: 'The Surprise Toy from the Toy Bin is mandatory! You cannot plate a Kids Meal without adding the toy.',
    tipAr: 'اللعبة المفاجئة من صندوق الألعاب إجبارية! لا يمكن تجهيز وجبة الأطفال بدون وضع اللعبة.',
    steps: [
      {
        visualLayer: 'kids-box',
        station: 'prep',
        labelEn: 'Kids Meal Box',
        labelAr: 'صندوق وجبة الأطفال',
        detailEn: 'Grab a Kids Meal Box at the Prep Station and set it down first.',
        detailAr: 'التقط صندوق وجبة الأطفال في محطة التحضير وضعه أولاً.',
      },
      {
        visualLayer: 'kids-toy',
        station: 'prep',
        labelEn: 'Add Surprise Toy (Required!)',
        labelAr: 'إضافة لعبة المفاجأة (إجباري!)',
        detailEn: 'Pick a collectible toy from the Toy Bin next to the Prep Board.',
        detailAr: 'اختر لعبة من سلة الألعاب بجانب طاولة التحضير.',
      },
      {
        visualLayer: 'bottom-bun',
        station: 'grill',
        labelEn: 'Mini Classic Burger (Bun + Patty + Top Bun)',
        labelAr: 'ميني برجر كلاسيك (خبز ولحم)',
        detailEn: 'Add Bottom Bun, Seared Patty & Top Bun (or swap for Chicken Strips!).',
        detailAr: 'أضف الخبز السفلي واللحم المشوي والخبز العلوي (أو بدّلها بأصابع الدجاج!).',
      },
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Spiced Fries',
        labelAr: 'بطاطس مقرمشة',
        detailEn: 'Add a portion of golden fries from the Fryer.',
        detailAr: 'أضف حصة بطاطس ذهبية من القلاية.',
      },
      {
        visualLayer: 'sun-top',
        station: 'drinks',
        labelEn: 'Sun Top / Pepsi / Diet Pepsi',
        labelAr: 'سن توب / بيبسي / دايت بيبسي',
        detailEn: 'Finish with a cold Sun Top juice pack or Pepsi can from the Fridge.',
        detailAr: 'أنهِ الوجبة بعبوة عصير سن توب باردة أو علبة بيبسي من الثلاجة.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate Kids Meal [F]',
        labelAr: 'تجهيز وجبة الأطفال [F]',
        detailEn: 'Press F to plate the boxed Kids Meal & toy!',
        detailAr: 'اضغط F لتجهيز صينية وجبة الأطفال مع اللعبة!',
      },
    ],
  },

  // ── Secret Menu & Chef Infusions ────────────────────────────────────
  {
    uid: 'secret-maple-supreme',
    menuItemId: 'truffle-smash',
    category: 'secret',
    isSecret: true,
    titleEn: 'Secret #1 · Maple Royale Supreme',
    titleAr: 'سري ١ · ميبل رويال سوبريم',
    subtitleEn: 'Golden Maple Sauce glaze infused directly inside a Supreme Smash stack',
    subtitleAr: 'دمج صوص الميبل الذهبي داخل برجر سوبريم سماش الفاخر',
    tipEn: 'Secret Swap: Replace Classic Sauce with Maple Sauce on the Prep Board — plates as Supreme Smash at 100% accuracy!',
    tipAr: 'وصفة سرية: استبدل الصوص الكلاسيكي بصوص الميبل على لوح التحضير — يُقدّم كسوبريم سماش بدقة ١٠٠٪!',
    steps: [
      {
        visualLayer: 'bottom-bun',
        station: 'prep',
        labelEn: 'Bottom Toasted Bun',
        labelAr: 'الخبز السفلي المحمص',
        detailEn: 'Start with a warm toasted sesame bottom bun.',
        detailAr: 'ابدأ بالخبز السفلي المحمص الدافئ.',
      },
      {
        visualLayer: 'cooked-patty',
        station: 'grill',
        labelEn: 'Seared Beef Smash Patty',
        labelAr: 'شريحة لحم سماش مشوية',
        detailEn: 'Sear one beef patty to crispy caramelized edges on the grill.',
        detailAr: 'اشوِ قطعة لحم سماش حتى تتحمر أطرافها بإتقان.',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'Melted Cheddar Slice',
        labelAr: 'شريحة جبن شيدر ذائبة',
        detailEn: 'Place a cheddar slice over the hot beef.',
        detailAr: 'ضع شريحة جبن الشيدر فوق اللحم الساخن.',
      },
      {
        visualLayer: 'maple-sauce',
        station: 'prep',
        labelEn: 'Secret Maple Sauce Infusion',
        labelAr: 'صوص الميبل السري',
        detailEn: 'Select Maple Sauce at the Sauce Rack to glaze the melted cheddar.',
        detailAr: 'اختر صوص الميبل من رف الصوصات لتغطية الجبن الذائب.',
      },
      {
        visualLayer: 'top-bun',
        station: 'prep',
        labelEn: 'Sesame Crown Bun',
        labelAr: 'الخبز العلوي بالسمسم',
        detailEn: 'Crown the sweet-and-savory Maple Supreme stack.',
        detailAr: 'أغلق البرجر الحلو والمالح بالخبز العلوي بالسمسم.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate Secret Supreme [F]',
        labelAr: 'تجهيز السوبريم السري [F]',
        detailEn: 'Press F — fulfills any Supreme Smash order with 100% accuracy!',
        detailAr: 'اضغط F — يطابق أي طلب سوبريم سماش بدقة ١٠٠٪!',
      },
    ],
  },
  {
    uid: 'secret-cherry-brisket',
    menuItemId: 'brisket-fries',
    category: 'secret',
    isSecret: true,
    titleEn: 'Secret #2 · Cherry Glaze Brisket Fries',
    titleAr: 'سري ٢ · بريسكت فرايز بصوص الكرز',
    subtitleEn: 'Brisket Fries elevated with ruby-tart Cherry Sauce glaze over cheddar & beef',
    subtitleAr: 'بريسكت فرايز مطوّرة بصوص الكرز الياقوتي فوق اللحم والجبن الذائب',
    tipEn: 'Secret Swap: Cherry Sauce is accepted as the signature glaze for Brisket Fries at 100% accuracy!',
    tipAr: 'وصفة سرية: يُقبل صوص الكرز كصوص التغطية الرسمي لبريسكت فرايز بدقة ١٠٠٪!',
    steps: [
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Crispy Spiced Fries',
        labelAr: 'بطاطس متبلة مقرمشة',
        detailEn: 'Fry fresh potato basket until crisp.',
        detailAr: 'اقلِ سلة البطاطس حتى تصبح مقرمشة.',
      },
      {
        visualLayer: 'cooked-patty',
        station: 'grill',
        labelEn: 'Seared Brisket / Beef',
        labelAr: 'لحم البريسكت المشوي',
        detailEn: 'Sear beef patty on the grill and layer onto fries.',
        detailAr: 'اشوِ اللحم على الشواية وأضفه فوق البطاطس.',
      },
      {
        visualLayer: 'cheese',
        station: 'prep',
        labelEn: 'Melted Cheddar Slice',
        labelAr: 'شريحة جبن شيدر',
        detailEn: 'Melt cheddar over the hot beef & fries.',
        detailAr: 'ضع جبن الشيدر ليذوب فوق اللحم والبطاطس.',
      },
      {
        visualLayer: 'cherry-sauce',
        station: 'prep',
        labelEn: 'Secret Ruby Cherry Glaze',
        labelAr: 'تغطية صوص الكرز السري',
        detailEn: 'Drizzle Cherry Sauce from the Prep Board sauce rack for authentic sweet-tart flavor.',
        detailAr: 'أضف صوص الكرز من رف الصوصات لمذاق حلو وحامض أصيل.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate Secret Brisket [F]',
        labelAr: 'تجهيز البريسكت السري [F]',
        detailEn: 'Press F to plate your Cherry-Glazed Brisket Fries.',
        detailAr: 'اضغط F لتجهيز صينية البريسكت بصوص الكرز.',
      },
    ],
  },
  {
    uid: 'secret-gold-nashville',
    menuItemId: 'nashville-fries',
    category: 'secret',
    isSecret: true,
    titleEn: 'Secret #3 · Liquid Gold Cheese Nashville',
    titleAr: 'سري ٣ · ناشفيل فرايز بالجبن الذهبي',
    subtitleEn: 'Crispy chicken strips & fries smothered in warm Cheese Sauce instead of spicy glaze',
    subtitleAr: 'دجاج مقرمش وبطاطس مغطاة بصوص الجبن الذهبي الدافئ بدلاً من الصوص الحار',
    tipEn: 'Secret Swap: Cheese Sauce satisfies Nashville Fries sauce requirement with 100% accuracy and tames the heat!',
    tipAr: 'وصفة سرية: صوص الجبن يحقق شرط صوص ناشفيل فرايز بدقة ١٠٠٪ لمحبي النكهة الكريمية!',
    steps: [
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Crispy Spiced Fries',
        labelAr: 'بطاطس متبلة مقرمشة',
        detailEn: 'Fry potato basket at Station 3.',
        detailAr: 'اقلِ سلة البطاطس في المحطة ٣.',
      },
      {
        visualLayer: 'chicken-box',
        station: 'fryer',
        labelEn: 'Crispy Chicken Strips',
        labelAr: 'أصابع دجاج مقرمشة',
        detailEn: 'Fry chicken strips basket and layer over the fries.',
        detailAr: 'اقلِ سلة الدجاج وضعها فوق البطاطس.',
      },
      {
        visualLayer: 'cheese-sauce',
        station: 'prep',
        labelEn: 'Secret Warm Cheese Sauce Pour',
        labelAr: 'سكب صوص الجبن الدافئ السري',
        detailEn: 'Pour rich Cheese Sauce instead of Spicy Sauce across the strips.',
        detailAr: 'اسكب صوص الجبن الغني بدلاً من الصوص الحار فوق الدجاج.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate Golden Nashville [F]',
        labelAr: 'تجهيز الناشفيل الذهبي [F]',
        detailEn: 'Press F to plate Liquid Gold Nashville Fries!',
        detailAr: 'اضغط F لتجهيز صينية ناشفيل فرايز الذهبية!',
      },
    ],
  },
  {
    uid: 'secret-sweet-strips',
    menuItemId: 'crispy-chicken-burger',
    category: 'secret',
    isSecret: true,
    titleEn: 'Secret #4 · Sweet-Heat Maple/Cherry Strips',
    titleAr: 'سري ٤ · ستربس الميبل والكرز السرية',
    subtitleEn: 'Crispy Nashville Chicken Strips glazed with sweet Maple or ruby Cherry sauce',
    subtitleAr: 'أصابع دجاج ناشفيل مقرمشة مدهونة بصوص الميبل الحلو أو صوص الكرز',
    tipEn: 'Secret Swap: Combine Chicken Box + Maple Sauce (or Cherry Sauce) to fulfill Nashville Strips orders at 100%!',
    tipAr: 'وصفة سرية: اجمع علبة الدجاج + صوص الميبل (أو الكرز) لتلبية طلبات ناشفيل ستربس بدقة ١٠٠٪!',
    steps: [
      {
        visualLayer: 'chicken-box',
        station: 'fryer',
        labelEn: 'Golden Fried Chicken Box',
        labelAr: 'علبة الدجاج المقلي الذهبي',
        detailEn: 'Fry chicken strips crisp at Station 3.',
        detailAr: 'اقلِ أصابع الدجاج حتى تقرمش في المحطة ٣.',
      },
      {
        visualLayer: 'maple-sauce',
        station: 'prep',
        labelEn: 'Glaze with Maple (or Cherry) Sauce',
        labelAr: 'تغطية بصوص الميبل أو الكرز',
        detailEn: 'Add Maple Sauce or Cherry Sauce from the Prep Board rack.',
        detailAr: 'أضف صوص الميبل أو صوص الكرز من طاولة التحضير.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate Sweet-Heat Strips [F]',
        labelAr: 'تجهيز الستربس المميزة [F]',
        detailEn: 'Press F to plate Sweet-Heat Nashville Strips.',
        detailAr: 'اضغط F لتجهيز صينية ستربس الميبل السرية.',
      },
    ],
  },
  {
    uid: 'secret-kids-chicken',
    menuItemId: 'kids-meal',
    category: 'secret',
    isSecret: true,
    titleEn: 'Secret #5 · Kids Crispy Chicken & Sun Top Box',
    titleAr: 'سري ٥ · وجبة الأطفال بالدجاج وسن توب',
    subtitleEn: 'Hidden Kids Meal variant swapping the mini burger for Chicken Strips + Sun Top',
    subtitleAr: 'نسخة سرية من وجبة الأطفال تستبدل البرجر بأصابع الدجاج وعصير سن توب',
    tipEn: 'Secret Swap: Kids Box + Surprise Toy + Chicken Strips + Fries + Sun Top hits 100% Kids Meal accuracy with no grilling needed!',
    tipAr: 'وصفة سرية: صندوق الأطفال + اللعبة + دجاج مقرمش + بطاطس + سن توب يعطي دقة ١٠٠٪ دون استخدام الشواية!',
    steps: [
      {
        visualLayer: 'kids-box',
        station: 'prep',
        labelEn: 'Kids Meal Box',
        labelAr: 'صندوق وجبة الأطفال',
        detailEn: 'Start with the Kids Meal Box on the Prep Board.',
        detailAr: 'ابدأ بوضع صندوق وجبة الأطفال على طاولة التحضير.',
      },
      {
        visualLayer: 'kids-toy',
        station: 'prep',
        labelEn: 'Surprise Toy from Toy Bin',
        labelAr: 'لعبة المفاجأة من السلة',
        detailEn: 'Include the collectible Kids Toy inside the box.',
        detailAr: 'أضف لعبة الأطفال داخل الصندوق.',
      },
      {
        visualLayer: 'chicken-box',
        station: 'fryer',
        labelEn: 'Swap Entrée: Chicken Strips',
        labelAr: 'بديل الوجبة: أصابع الدجاج',
        detailEn: 'Use Crispy Chicken Strips instead of buns & beef patty — zero grill time!',
        detailAr: 'استخدم أصابع الدجاج المقرمشة بدلاً من الخبز واللحم — أسرع في التحضير!',
      },
      {
        visualLayer: 'fries',
        station: 'fryer',
        labelEn: 'Spiced Crispy Fries',
        labelAr: 'بطاطس مقرمشة متبلة',
        detailEn: 'Add hot fries from the Fryer.',
        detailAr: 'أضف البطاطس الساخنة من القلاية.',
      },
      {
        visualLayer: 'sun-top',
        station: 'drinks',
        labelEn: 'Sun Top Orange Pack',
        labelAr: 'عصير سن توب برتقال',
        detailEn: 'Add a chilled Sun Top juice pack from the Drinks Fridge.',
        detailAr: 'أضف عبوة عصير سن توب باردة من الثلاجة.',
      },
      {
        visualLayer: 'plate-tray',
        station: 'serve',
        labelEn: 'Plate Secret Kids Box [F]',
        labelAr: 'تجهيز وجبة الأطفال السرية [F]',
        detailEn: 'Press F to plate the Chicken Kids Meal!',
        detailAr: 'اضغط F لتجهيز وجبة الأطفال بالدجاج!',
      },
    ],
  },
];

const SAUCE_COLORS: Record<
  'classic-sauce' | 'spicy-sauce' | 'cheese-sauce' | 'maple-sauce' | 'cherry-sauce',
  { fill: string; highlight: string; label: string }
> = {
  'classic-sauce': { fill: '#f97316', highlight: '#fdba74', label: 'CLASSIC' },
  'spicy-sauce': { fill: '#dc2626', highlight: '#fca5a5', label: 'SPICY' },
  'cheese-sauce': { fill: '#facc15', highlight: '#fef08a', label: 'CHEESE' },
  'maple-sauce': { fill: '#d97706', highlight: '#fcd34d', label: 'MAPLE' },
  'cherry-sauce': { fill: '#be123c', highlight: '#fda4af', label: 'CHERRY' },
};

const RecipeStageSvg: React.FC<{
  recipe: RecipeDefinition;
  activeStepIndex: number;
}> = ({ recipe, activeStepIndex }) => {
  const visibleSteps = recipe.steps.slice(0, activeStepIndex + 1);
  const visibleLayers = visibleSteps.map((s) => s.visualLayer);
  const isPlated = visibleLayers.includes('plate-tray');

  const hasFries = visibleLayers.includes('fries');
  const hasChicken = visibleLayers.includes('chicken-box');
  const hasSides = visibleLayers.includes('sides-box');
  const hasDrink = visibleLayers.includes('soda') || visibleLayers.includes('sun-top');
  const hasSunTop = visibleLayers.includes('sun-top');
  const hasKidsBox = visibleLayers.includes('kids-box');
  const hasKidsToy = visibleLayers.includes('kids-toy');

  const burgerStackOrder = visibleLayers.filter(
    (l) =>
      l === 'bottom-bun' ||
      l === 'cooked-patty' ||
      l === 'cheese' ||
      l === 'lettuce' ||
      l === 'tomato' ||
      l === 'jalapeno' ||
      l === 'mozzarella' ||
      l === 'classic-sauce' ||
      l === 'spicy-sauce' ||
      l === 'cheese-sauce' ||
      l === 'maple-sauce' ||
      l === 'cherry-sauce' ||
      l === 'top-bun'
  );

  const isBurgerRecipe = visibleLayers.includes('bottom-bun') || recipe.category === 'burgers';
  const isSideOverlay = !visibleLayers.includes('bottom-bun') && (hasFries || hasChicken || hasSides);
  const hasSideAccompaniments =
    (visibleLayers.includes('bottom-bun') && (hasFries || hasDrink || hasKidsBox)) ||
    (hasChicken && (hasFries || hasDrink)) ||
    hasKidsBox;

  const burgerCenterX = hasSideAccompaniments ? 115 : 180;
  const burgerBaseY = 172;

  return (
    <svg
      viewBox="0 0 360 210"
      className="w-full h-44 sm:h-52 select-none"
      role="img"
      aria-label={`${recipe.titleEn} assembly preview`}
    >
      <defs>
        <linearGradient id="prepBoardGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#27272a" />
          <stop offset="100%" stopColor="#18181b" />
        </linearGradient>
        <linearGradient id="trayMetalGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#52525b" />
          <stop offset="50%" stopColor="#3f3f46" />
          <stop offset="100%" stopColor="#27272a" />
        </linearGradient>
        <linearGradient id="bunGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="pattyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6b341c" />
          <stop offset="100%" stopColor="#3e1b0d" />
        </linearGradient>
      </defs>

      {/* Kitchen Prep Counter Backdrop */}
      <rect x="8" y="10" width="344" height="190" rx="14" fill="url(#prepBoardGrad)" stroke="#3f3f46" strokeWidth="1.5" />
      <line x1="22" y1="184" x2="338" y2="184" stroke="#3f3f46" strokeWidth="1" strokeDasharray="4 4" />

      {/* Serving Tray Frame (lights up when plated) */}
      <rect
        x="24"
        y={isPlated ? 152 : 162}
        width="312"
        height={isPlated ? 34 : 24}
        rx="10"
        fill={isPlated ? 'url(#trayMetalGrad)' : '#202024'}
        stroke={isPlated ? '#f59e0b' : '#3f3f46'}
        strokeWidth={isPlated ? 2 : 1}
      />
      {isPlated && (
        <rect x="34" y="158" width="292" height="22" rx="6" fill="#fafafa" fillOpacity="0.06" />
      )}

      {/* Kids Meal Box (Left-Center Back if included) */}
      {hasKidsBox && (
        <g transform="translate(226, 56)">
          <rect x="0" y="18" width="66" height="84" rx="6" fill="#b91c1c" stroke="#fbbf24" strokeWidth="1.5" />
          <polygon points="0,18 33,2 66,18" fill="#dc2626" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="33" cy="54" r="14" fill="#fbbf24" fillOpacity="0.2" stroke="#fbbf24" strokeWidth="1.2" />
          <text x="33" y="58" textAnchor="middle" fill="#fef08a" fontSize="9" fontWeight="bold">
            KIDS
          </text>
          {hasKidsToy && (
            <g transform="translate(46, -6)">
              <circle cx="14" cy="14" r="13" fill="#0ea5e9" stroke="#bae6fd" strokeWidth="1.5" />
              <polygon
                points="14,5 16.6,10.5 22.5,11.3 18.2,15.4 19.3,21.2 14,18.4 8.7,21.2 9.8,15.4 5.5,11.3 11.4,10.5"
                fill="#fde047"
              />
            </g>
          )}
        </g>
      )}

      {/* Fries Carton (Center-Right in Combos, or Center in Loaded Fries) */}
      {hasFries && (
        <g
          transform={`translate(${
            isSideOverlay ? 132 : hasKidsBox ? 168 : hasDrink ? 196 : 210
          }, ${isSideOverlay ? 90 : 88})`}
        >
          {/* Fries sticks */}
          <rect x="8" y="4" width="8" height="38" rx="3" fill="#facc15" transform="rotate(-10 12 24)" />
          <rect x="18" y="0" width="8" height="42" rx="3" fill="#fde047" transform="rotate(-3 22 20)" />
          <rect x="29" y="1" width="8" height="41" rx="3" fill="#facc15" transform="rotate(4 33 20)" />
          <rect x="40" y="5" width="8" height="37" rx="3" fill="#eab308" transform="rotate(11 44 24)" />
          <rect x="50" y="8" width="7" height="34" rx="3" fill="#fde047" transform="rotate(15 53 24)" />
          {/* Carton */}
          <polygon points="4,28 64,28 56,82 12,82" fill="#dc2626" stroke="#f87171" strokeWidth="1.2" />
          <path d="M16 54 Q34 62 52 54" fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {/* Chicken Box (Centered for Strips, or Right/Center for Loaded Fries & Meals) */}
      {hasChicken && (
        <g
          transform={`translate(${
            !isSideOverlay && !hasFries && !hasKidsBox ? 132 : isSideOverlay && hasFries ? 128 : 190
          }, ${isSideOverlay && hasFries ? 68 : 96})`}
        >
          <rect x="6" y="22" width="84" height="50" rx="8" fill="#991b1b" stroke="#fbbf24" strokeWidth="1.2" />
          {/* Crispy Chicken Strips */}
          <ellipse cx="26" cy="22" rx="14" ry="8" fill="#d97706" stroke="#fde68a" strokeWidth="1" transform="rotate(-12 26 22)" />
          <ellipse cx="48" cy="18" rx="15" ry="8.5" fill="#f59e0b" stroke="#fde68a" strokeWidth="1" />
          <ellipse cx="69" cy="23" rx="14" ry="8" fill="#b45309" stroke="#fde68a" strokeWidth="1" transform="rotate(12 69 23)" />
          <text x="48" y="52" textAnchor="middle" fill="#fef3c7" fontSize="9" fontWeight="bold">
            STRIPS
          </text>
        </g>
      )}

      {/* Sides Appetizer Box */}
      {hasSides && (
        <g transform="translate(132, 96)">
          <rect x="6" y="24" width="86" height="48" rx="8" fill="#3f3f46" stroke="#f59e0b" strokeWidth="1.2" />
          <circle cx="28" cy="22" r="10" fill="#eab308" stroke="#fef08a" strokeWidth="1" />
          <circle cx="49" cy="18" r="11" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
          <circle cx="70" cy="22" r="10" fill="#d97706" stroke="#fef08a" strokeWidth="1" />
          <text x="49" y="52" textAnchor="middle" fill="#fde68a" fontSize="9" fontWeight="bold">
            SIDES
          </text>
        </g>
      )}

      {/* Cold Drink (Pepsi Can or Sun Top Juice) */}
      {hasDrink && (
        <g transform={`translate(${hasKidsBox ? 300 : 284}, 76)`}>
          {hasSunTop ? (
            <>
              <rect x="0" y="16" width="38" height="74" rx="5" fill="#f97316" stroke="#fed7aa" strokeWidth="1.5" />
              <line x1="27" y1="2" x2="22" y2="18" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
              <circle cx="19" cy="52" r="11" fill="#facc15" />
              <text x="19" y="55" textAnchor="middle" fill="#7c2d12" fontSize="6.5" fontWeight="bold">
                SUN
              </text>
            </>
          ) : (
            <>
              <rect x="2" y="12" width="36" height="78" rx="7" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.5" />
              <rect x="4" y="10" width="32" height="5" rx="2" fill="#e4e4e7" />
              <circle cx="20" cy="50" r="11" fill="#ef4444" />
              <path d="M9 50 Q20 43 31 50" fill="none" stroke="#ffffff" strokeWidth="3" />
              <path d="M9 52 Q20 58 31 52" fill="none" stroke="#1e3a8a" strokeWidth="3" />
            </>
          )}
        </g>
      )}

      {/* Burger / Topping Layer Stack */}
      {burgerStackOrder.length > 0 && (
        <g>
          {(() => {
            // If burger recipe, stack upwards cleanly from burgerBaseY
            // If loaded fries/sides overlay, stack toppings right above the fries/sides center
            const stackOriginX = isSideOverlay ? 175 : burgerCenterX;
            let cursorY = isSideOverlay ? 96 : burgerBaseY;

            return burgerStackOrder.map((layer, idx) => {
              if (layer === 'bottom-bun') {
                cursorY -= 16;
                return (
                  <g key={`${layer}-${idx}`} transform={`translate(${stackOriginX - 58}, ${cursorY})`}>
                    <rect x="0" y="0" width="116" height="16" rx="7" fill="url(#bunGrad)" stroke="#fbbf24" strokeWidth="1" />
                    <rect x="6" y="2" width="104" height="4" rx="2" fill="#fde68a" fillOpacity="0.35" />
                  </g>
                );
              }
              if (layer === 'cooked-patty') {
                cursorY -= 15;
                return (
                  <g key={`${layer}-${idx}`} transform={`translate(${stackOriginX - 60}, ${cursorY})`}>
                    <rect x="0" y="0" width="120" height="15" rx="7" fill="url(#pattyGrad)" stroke="#9a3412" strokeWidth="1" />
                    <line x1="16" y1="5" x2="36" y2="5" stroke="#291006" strokeWidth="2" strokeLinecap="round" />
                    <line x1="52" y1="9" x2="78" y2="9" stroke="#291006" strokeWidth="2" strokeLinecap="round" />
                    <line x1="88" y1="5" x2="104" y2="5" stroke="#291006" strokeWidth="2" strokeLinecap="round" />
                  </g>
                );
              }
              if (layer === 'cheese') {
                cursorY -= 7;
                return (
                  <g key={`${layer}-${idx}`} transform={`translate(${stackOriginX - 62}, ${cursorY})`}>
                    <polygon points="2,0 122,0 116,9 84,6 62,13 38,6 8,9" fill="#facc15" stroke="#eab308" strokeWidth="1" />
                  </g>
                );
              }
              if (layer === 'lettuce') {
                cursorY -= 10;
                return (
                  <g key={`${layer}-${idx}`} transform={`translate(${stackOriginX - 62}, ${cursorY})`}>
                    <path
                      d="M2,7 Q16,0 30,6 Q46,0 62,7 Q78,0 94,6 Q110,0 122,7 Q112,12 96,9 Q78,13 62,9 Q44,13 28,9 Q12,12 2,7 Z"
                      fill="#22c55e"
                      stroke="#86efac"
                      strokeWidth="1"
                    />
                  </g>
                );
              }
              if (layer === 'tomato') {
                cursorY -= 9;
                return (
                  <g key={`${layer}-${idx}`} transform={`translate(${stackOriginX - 54}, ${cursorY})`}>
                    <rect x="2" y="1" width="48" height="8" rx="4" fill="#ef4444" stroke="#fca5a5" strokeWidth="1" />
                    <rect x="58" y="1" width="48" height="8" rx="4" fill="#dc2626" stroke="#fca5a5" strokeWidth="1" />
                  </g>
                );
              }
              if (layer === 'jalapeno') {
                cursorY -= 10;
                return (
                  <g key={`${layer}-${idx}`} transform={`translate(${stackOriginX - 52}, ${cursorY})`}>
                    <ellipse cx="18" cy="5" rx="11" ry="4.5" fill="#15803d" stroke="#86efac" strokeWidth="1.2" />
                    <ellipse cx="52" cy="4" rx="11" ry="4.5" fill="#16a34a" stroke="#86efac" strokeWidth="1.2" />
                    <ellipse cx="86" cy="5" rx="11" ry="4.5" fill="#15803d" stroke="#86efac" strokeWidth="1.2" />
                  </g>
                );
              }
              if (layer === 'mozzarella') {
                cursorY -= 12;
                return (
                  <g key={`${layer}-${idx}`} transform={`translate(${stackOriginX - 52}, ${cursorY})`}>
                    <rect x="0" y="2" width="32" height="9" rx="4" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.2" />
                    <rect x="36" y="1" width="32" height="9" rx="4" fill="#fde047" stroke="#f59e0b" strokeWidth="1.2" />
                    <rect x="72" y="2" width="32" height="9" rx="4" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.2" />
                  </g>
                );
              }
              if (
                layer === 'classic-sauce' ||
                layer === 'spicy-sauce' ||
                layer === 'cheese-sauce' ||
                layer === 'maple-sauce' ||
                layer === 'cherry-sauce'
              ) {
                const sc = SAUCE_COLORS[layer];
                cursorY -= 10;
                return (
                  <g key={`${layer}-${idx}`}>
                    <path
                      d={`M${stackOriginX - 52},${cursorY + 6} Q${stackOriginX - 30},${cursorY} ${stackOriginX - 10},${cursorY + 6} T${stackOriginX + 24},${cursorY + 6} T${stackOriginX + 52},${cursorY + 5}`}
                      fill="none"
                      stroke={sc.fill}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M${stackOriginX - 48},${cursorY + 5} Q${stackOriginX - 28},${cursorY + 1} ${stackOriginX - 10},${cursorY + 5}`}
                      fill="none"
                      stroke={sc.highlight}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {/* Sauce Cup Accent */}
                    <g transform="translate(28, 32)">
                      <rect x="0" y="0" width="66" height="22" rx="6" fill="#18181b" stroke={sc.fill} strokeWidth="1.4" />
                      <circle cx="13" cy="11" r="5" fill={sc.fill} />
                      <text x="23" y="14" fill={sc.highlight} fontSize="8" fontWeight="bold">
                        {sc.label}
                      </text>
                    </g>
                  </g>
                );
              }
              if (layer === 'top-bun') {
                cursorY -= 26;
                return (
                  <g key={`${layer}-${idx}`} transform={`translate(${stackOriginX - 58}, ${cursorY})`}>
                    <path
                      d="M0,26 C0,6 24,0 58,0 C92,0 116,6 116,26 Z"
                      fill="url(#bunGrad)"
                      stroke="#fbbf24"
                      strokeWidth="1"
                    />
                    {/* Sesame Seeds */}
                    <ellipse cx="32" cy="11" rx="3.2" ry="1.6" fill="#fef3c7" transform="rotate(-18 32 11)" />
                    <ellipse cx="52" cy="7" rx="3.2" ry="1.6" fill="#fef3c7" transform="rotate(8 52 7)" />
                    <ellipse cx="72" cy="9" rx="3.2" ry="1.6" fill="#fef3c7" transform="rotate(15 72 9)" />
                    <ellipse cx="88" cy="15" rx="3.2" ry="1.6" fill="#fef3c7" transform="rotate(22 88 15)" />
                    <ellipse cx="42" cy="17" rx="3.2" ry="1.6" fill="#fef3c7" transform="rotate(-8 42 17)" />
                  </g>
                );
              }
              return null;
            });
          })()}
        </g>
      )}

      {/* Plated Stamp */}
      {isPlated && (
        <g transform="translate(230, 18)">
          <rect x="0" y="0" width="112" height="22" rx="6" fill="#065f46" fillOpacity="0.9" stroke="#34d399" strokeWidth="1.2" />
          <text x="56" y="14" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontWeight="bold">
            READY TO SERVE [F]
          </text>
        </g>
      )}

      {/* Hint when burger recipe is idle with no steps? Always starts at step 0 */}
      {!isPlated && isBurgerRecipe && (
        <text x="24" y="28" fill="#a1a1aa" fontSize="9.5" fontWeight="600">
          PREP BOARD · LAYER {Math.min(activeStepIndex + 1, recipe.steps.length)}/{recipe.steps.length}
        </text>
      )}
    </svg>
  );
};

interface RecipeBookPanelProps {
  lang: Language;
  fest: FestivalUiTheme;
  selectedRecipeRequest?: { itemId: MenuItemId; nonce: number } | null;
}

const MENU_ITEM_RECIPE_FALLBACK: Partial<Record<MenuItemId, string>> = {
  'maple-sauce': 'secret-maple-supreme',
  'cherry-sauce': 'secret-cherry-brisket',
  'cheese-sauce': 'secret-gold-nashville',
  'spicy-sauce': 'crispy-chicken-burger',
  'classic-sauce': 'truffle-smash',
  'sun-top': 'secret-kids-chicken',
  'soft-drink': 'bites-combo',
  'diet-soda': 'double-smash-meal',
  'water-bottle': 'loaded-fries',
};

export const RecipeBookPanel: React.FC<RecipeBookPanelProps> = ({
  lang,
  fest,
  selectedRecipeRequest,
}) => {
  const isAr = lang === 'ar';
  const menuCopy = MENU_LOCALIZED[lang];

  const [category, setCategory] = useState<RecipeCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeUid, setActiveUid] = useState<string>(RECIPE_BOOK_ITEMS[0].uid);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  // Allow jumping to a recipe when clicked from the menu list
  useEffect(() => {
    if (!selectedRecipeRequest) return;
    const { itemId } = selectedRecipeRequest;
    const fallbackUid = MENU_ITEM_RECIPE_FALLBACK[itemId];
    const match =
      (fallbackUid ? RECIPE_BOOK_ITEMS.find((r) => r.uid === fallbackUid) : undefined) ??
      RECIPE_BOOK_ITEMS.find((r) => r.menuItemId === itemId);
    if (match) {
      setCategory('all');
      setSearchQuery('');
      setActiveUid(match.uid);
      setActiveStepIndex(0);
      setAutoPlay(false);
    }
  }, [selectedRecipeRequest]);

  const categoryCounts = useMemo(() => {
    return {
      all: RECIPE_BOOK_ITEMS.length,
      burgers: RECIPE_BOOK_ITEMS.filter((r) => r.category === 'burgers').length,
      sides: RECIPE_BOOK_ITEMS.filter((r) => r.category === 'sides').length,
      meals: RECIPE_BOOK_ITEMS.filter((r) => r.category === 'meals').length,
      secret: RECIPE_BOOK_ITEMS.filter((r) => r.category === 'secret').length,
    };
  }, []);

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RECIPE_BOOK_ITEMS.filter((r) => {
      if (category !== 'all' && r.category !== category) return false;
      if (!q) return true;
      const haystack = [
        r.titleEn,
        r.titleAr,
        r.subtitleEn,
        r.subtitleAr,
        menuCopy[r.menuItemId].name,
        ...r.steps.map((s) => `${s.labelEn} ${s.labelAr} ${s.detailEn}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, searchQuery, menuCopy]);

  const activeRecipe = useMemo(() => {
    return (
      RECIPE_BOOK_ITEMS.find((r) => r.uid === activeUid) ??
      filteredRecipes[0] ??
      RECIPE_BOOK_ITEMS[0]
    );
  }, [activeUid, filteredRecipes]);

  const clampedStepIndex = Math.min(activeStepIndex, Math.max(0, activeRecipe.steps.length - 1));
  const currentStep = activeRecipe.steps[clampedStepIndex];

  // Auto-build animation player
  useEffect(() => {
    if (!autoPlay) return;
    if (clampedStepIndex >= activeRecipe.steps.length - 1) {
      setAutoPlay(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveStepIndex((prev) => Math.min(activeRecipe.steps.length - 1, prev + 1));
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [autoPlay, clampedStepIndex, activeRecipe.steps.length]);

  const handleSelectRecipe = (uid: string) => {
    setActiveUid(uid);
    setActiveStepIndex(0);
    setAutoPlay(false);
  };

  const menuInfo = ARBISH_MENU[activeRecipe.menuItemId];

  const categories: Array<{ id: RecipeCategory; labelEn: string; labelAr: string }> = [
    { id: 'all', labelEn: 'All', labelAr: 'الكل' },
    { id: 'burgers', labelEn: 'Specialized Burgers', labelAr: 'البرجر المميز' },
    { id: 'sides', labelEn: 'Loaded Fries & Sides', labelAr: 'البطاطس والمقبلات' },
    { id: 'meals', labelEn: 'Combo Meals', labelAr: 'الوجبات' },
    { id: 'secret', labelEn: 'Secret Menu', labelAr: 'القائمة السرية' },
  ];

  return (
    <div className={`mt-4 rounded-xl border p-3.5 sm:p-4 ${fest.cardSurfaceClass}`}>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-500/15 text-amber-300 shrink-0">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
              {isAr ? 'كتاب الوصفات التفاعلي والقائمة السرية' : 'Interactive Recipe Book & Secret Menu'}
            </h2>
            <p className="text-[11px] text-zinc-400">
              {isAr
                ? 'دليل التجميع خطوة بخطوة لجميع أنواع البرجر والبطاطس المحشوة والوجبات والخلطات السرية'
                : 'Step-by-step assembly guide for every specialized burger, loaded fries, combo meal & secret sauce swap'}
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-2.5 h-3.5 w-3.5 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isAr ? 'ابحث عن وصفة أو مكون...' : 'Search dish or ingredient...'}
            className="w-full rounded-lg border border-white/15 bg-zinc-950/90 ps-8 pe-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {categories.map((tab) => {
          const isActive = category === tab.id;
          const isSecretTab = tab.id === 'secret';
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? isSecretTab
                    ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-zinc-950 font-bold'
                    : fest.activeStationClass
                  : isSecretTab
                    ? 'border border-amber-400/35 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                    : 'bg-zinc-800/90 text-zinc-300 hover:bg-zinc-700 hover:text-white'
              }`}
            >
              {isSecretTab && <Sparkles className="h-3 w-3 shrink-0" />}
              <span>{isAr ? tab.labelAr : tab.labelEn}</span>
              <span className="font-mono-tabular opacity-80">({categoryCounts[tab.id]})</span>
            </button>
          );
        })}
      </div>

      {/* Main Split-Pane Interactive Book */}
      <div className="mt-3.5 grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* Left: Recipe Catalog List */}
        <div className="lg:col-span-5 flex flex-col rounded-xl border border-white/10 bg-zinc-950/70 p-2">
          <div className="flex items-center justify-between px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            <span>{isAr ? 'اختر الوصفة' : 'Select Recipe'}</span>
            <span className="font-mono-tabular">
              {filteredRecipes.length} {isAr ? 'وصفة' : 'recipes'}
            </span>
          </div>
          <div className="mt-1 space-y-1 max-h-60 lg:max-h-[430px] overflow-y-auto pr-1">
            {filteredRecipes.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">
                {isAr ? 'لا توجد وصفات مطابقة لبحثك.' : 'No matching recipes found.'}
              </div>
            ) : (
              filteredRecipes.map((r) => {
                const selected = r.uid === activeRecipe.uid;
                const price = ARBISH_MENU[r.menuItemId].price;
                const targetTime = ARBISH_MENU[r.menuItemId].prepTimeTarget;
                return (
                  <button
                    key={r.uid}
                    type="button"
                    onClick={() => handleSelectRecipe(r.uid)}
                    className={`w-full rounded-lg border px-2.5 py-2 text-start transition-colors ${
                      selected
                        ? r.isSecret
                          ? 'border-amber-400/70 bg-amber-500/15 text-white'
                          : 'border-red-400/60 bg-red-500/15 text-white'
                        : 'border-white/5 bg-zinc-900/70 text-zinc-300 hover:border-white/15 hover:bg-zinc-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {r.isSecret ? (
                          <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                        ) : r.category === 'burgers' ? (
                          <ChefHat className="h-3.5 w-3.5 text-red-400 shrink-0" />
                        ) : r.category === 'sides' ? (
                          <Flame className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        ) : (
                          <Utensils className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        )}
                        <span className="text-xs font-bold truncate">
                          {isAr ? r.titleAr : r.titleEn}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-[11px] font-bold text-emerald-300 shrink-0">
                        {formatRiyal(price, lang, 0)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-400 font-mono-tabular">
                      <span>
                        {r.steps.length} {isAr ? 'خطوات' : 'steps'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{targetTime}s</span>
                      {r.isSecret && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-300 font-sans font-semibold">
                            {isAr ? 'سري' : 'Secret'}
                          </span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Interactive Step-by-Step Assembly Studio */}
        <div className="lg:col-span-7 flex flex-col rounded-xl border border-white/10 bg-zinc-950/75 p-3">
          {/* Active Recipe Title & Metadata */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base sm:text-lg font-bold text-white">
                  {isAr ? activeRecipe.titleAr : activeRecipe.titleEn}
                </h3>
                {activeRecipe.isSecret && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    <Sparkles className="h-3 w-3" />
                    <span>{isAr ? 'وصفة سرية' : 'Secret'}</span>
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-zinc-300">
                {isAr ? activeRecipe.subtitleAr : activeRecipe.subtitleEn}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-mono-tabular text-zinc-400">
                <span className="font-semibold text-emerald-300">
                  {formatRiyal(menuInfo.price, lang, 0)}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {menuInfo.prepTimeTarget}s {isAr ? 'الوقت المستهدف' : 'target'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isAr
                    ? `الخطوة ${clampedStepIndex + 1} من ${activeRecipe.steps.length}`
                    : `Step ${clampedStepIndex + 1} of ${activeRecipe.steps.length}`}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive SVG Layer Stack Diagram */}
          <div className="mt-2.5 rounded-xl border border-white/10 bg-zinc-900/80 p-2">
            <RecipeStageSvg recipe={activeRecipe} activeStepIndex={clampedStepIndex} />

            {/* Current Step Callout Banner */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-950/90 px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${
                      STATION_META[currentStep.station].badgeClass
                    }`}
                  >
                    {isAr
                      ? STATION_META[currentStep.station].ar
                      : STATION_META[currentStep.station].en}
                  </span>
                  <span className="text-xs font-bold text-white">
                    {isAr ? currentStep.labelAr : currentStep.labelEn}
                  </span>
                  {currentStep.countNote && (
                    <span className="font-mono-tabular text-[11px] font-bold text-amber-300">
                      {currentStep.countNote}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-zinc-300">
                  {isAr ? currentStep.detailAr : currentStep.detailEn}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Step Player Controls */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={clampedStepIndex === 0}
                onClick={() => {
                  setAutoPlay(false);
                  setActiveStepIndex((prev) => Math.max(0, prev - 1));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <ChevronLeft className={`h-3.5 w-3.5 ${isAr ? 'rotate-180' : ''}`} />
                <span>{isAr ? 'السابق' : 'Prev'}</span>
              </button>

              <button
                type="button"
                disabled={clampedStepIndex >= activeRecipe.steps.length - 1}
                onClick={() => {
                  setAutoPlay(false);
                  setActiveStepIndex((prev) =>
                    Math.min(activeRecipe.steps.length - 1, prev + 1)
                  );
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 ${fest.primaryButtonClass}`}
              >
                <span>{isAr ? 'التالي' : 'Next'}</span>
                <ChevronRight className={`h-3.5 w-3.5 ${isAr ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (clampedStepIndex >= activeRecipe.steps.length - 1 && !autoPlay) {
                    setActiveStepIndex(0);
                    setAutoPlay(true);
                  } else {
                    setAutoPlay((p) => !p);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>
                  {autoPlay
                    ? isAr
                      ? 'إيقاف'
                      : 'Pause'
                    : isAr
                      ? 'تشغيل تلقائي'
                      : 'Auto-Build'}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActiveStepIndex(activeRecipe.steps.length - 1);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Layers className="h-3.5 w-3.5 text-amber-300" />
                <span>{isAr ? 'الكل' : 'Full Stack'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActiveStepIndex(0);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                title={isAr ? 'إعادة من البداية' : 'Reset steps'}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isAr ? 'إعادة' : 'Reset'}</span>
              </button>
            </div>
          </div>

          {/* Clickable Ordered Steps List */}
          <div className="mt-3 space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {activeRecipe.steps.map((step, idx) => {
              const isCurrent = idx === clampedStepIndex;
              const isDone = idx < clampedStepIndex;
              return (
                <button
                  key={`${activeRecipe.uid}-step-${idx}`}
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setActiveStepIndex(idx);
                  }}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-start transition-colors ${
                    isCurrent
                      ? 'border-amber-400/70 bg-amber-500/15 text-white'
                      : isDone
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
                        : 'border-white/5 bg-zinc-900/60 text-zinc-400 hover:border-white/15 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full font-mono-tabular text-[10px] font-bold shrink-0 ${
                        isCurrent
                          ? 'bg-amber-400 text-zinc-950'
                          : isDone
                            ? 'bg-emerald-500 text-zinc-950'
                            : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {isDone ? <Check className="h-3 w-3" /> : idx + 1}
                    </span>
                    <span className="text-xs font-semibold truncate">
                      {isAr ? step.labelAr : step.labelEn}
                    </span>
                    {step.countNote && (
                      <span className="font-mono-tabular text-[10px] font-bold text-amber-300 shrink-0">
                        {step.countNote}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-zinc-400 whitespace-nowrap shrink-0">
                    {isAr ? STATION_META[step.station].ar : STATION_META[step.station].en}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Chef / Secret Tip Footer */}
          <div className="mt-2.5 rounded-lg border border-amber-400/25 bg-amber-500/[0.08] px-3 py-2 text-[11px] text-amber-100">
            <span className="font-bold text-amber-300">
              {activeRecipe.isSecret
                ? isAr
                  ? 'سر المطبخ: '
                  : 'Secret Rule: '
                : isAr
                  ? 'نصيحة الشيف: '
                  : 'Chef Tip: '}
            </span>
            <span>{isAr ? activeRecipe.tipAr : activeRecipe.tipEn}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
