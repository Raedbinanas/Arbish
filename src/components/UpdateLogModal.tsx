import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Crown,
  Expand,
  History,
  Image as ImageIcon,
  Lock,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import {
  LATEST_GAME_VERSION,
  PLAYABLE_VERSIONS,
  PlayableGameVersionId,
  VERSION_ERA_TABS,
  VersionEraId,
  VersionTravelState,
  formatCountdownMmSs,
} from '../game/gameVersions';
import { Language, UI_TEXT } from '../game/i18n';
import { isRtlLanguage } from '../game/languages';
import { SHERU_BHAI_PORTRAIT_SRC } from '../game/types';
import sheruEntourageImg from '../assets/images/sheru_entourage_arrival_1797068812394.jpg';
import sheruBodyguardsImg from '../assets/images/sheru_bodyguards_duo_1797068812669.jpg';
import sheruBitesTakeoverImg from '../assets/images/sheru_bites_takeover_1797068814121.jpg';

interface UpdateLogEntry {
  version: string;
  tagEn: string;
  tagAr: string;
  accent: 'amber' | 'emerald' | 'sky' | 'red';
  titleEn: string;
  titleAr: string;
  itemsEn: string[];
  itemsAr: string[];
}

interface GalleryPhoto {
  id: string;
  src: string;
  titleEn: string;
  titleAr: string;
  metaEn: string;
  metaAr: string;
  captionEn: string;
  captionAr: string;
  bentoClass: string;
  objectPositionClass?: string;
}

const SHERU_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'entourage-arrival',
    src: sheruEntourageImg,
    titleEn: 'Shift 25 · Plaza Convoy Arrival',
    titleAr: 'الوردية ٢٥ · وصول موكب الساحة',
    metaEn: '35mm · Naseem Square Plaza · Entourage Detail',
    metaAr: '٣٥ مم · ساحة النسيم سكوير · الموكب الكامل',
    captionEn:
      'Sheru Bhai steps out onto Naseem Square Plaza in his tailored three-piece ivory suit flanked by his two dark-suited bodyguards.',
    captionAr:
      'شيرو بهاي يتقدم في ساحة النسيم سكوير ببدلته البيضاء الثلاثية المخصصة برفقة حارسيه الشخصيين بالبدلات السوداء.',
    bentoClass: 'md:col-span-2 aspect-video',
    objectPositionClass: 'object-center',
  },
  {
    id: 'executive-portrait',
    src: SHERU_BHAI_PORTRAIT_SRC,
    titleEn: 'Sheru Bhai · Executive Portrait',
    titleAr: 'شيرو بهاي · البورتريه التنفيذي',
    metaEn: 'Showroom · Ivory Waistcoat · Amber Aviators',
    metaAr: 'المعرض · صدرية عاجية · نظارة عنبرية',
    captionEn:
      'Signature portrait of Sheru Bhai adjusting his gold-framed amber aviators before making the 10,000 Arban Tarban Dollar buyout offer.',
    captionAr:
      'الصورة الرسمية لشيرو بهاي وهو يعدّل نظارته الذهبية قبل تقديم عرض الشراء بقيمة ١٠,٠٠٠ أربان تاربـان دولار.',
    bentoClass: 'md:row-span-2 aspect-[3/4] md:aspect-auto md:min-h-[340px]',
    objectPositionClass: 'object-top',
  },
  {
    id: 'sheru-bites-takeover',
    src: sheruBitesTakeoverImg,
    titleEn: 'SHERU BITES · Storefront Rebrand',
    titleAr: 'شيرو بايتس · مراسم تغيير اللوحة',
    metaEn: 'Evening · Illuminated Gold Fascia · Takeover Cutscene',
    metaAr: 'مساءً · واجهة ذهبية مضيئة · مشهد الاستحواذ',
    captionEn:
      'Following an accepted buyout deal, Sheru Bhai and his bodyguards pose proudly beneath the newly illuminated SHERU BITES facade sign.',
    captionAr:
      'بعد قبول عرض الشراء، يقف شيرو بهاي وحراسه بفخر أمام واجهة المطعم المضيئة بالاسم الجديد شيرو بايتس.',
    bentoClass: 'aspect-[4/3]',
    objectPositionClass: 'object-center',
  },
  {
    id: 'bodyguard-detail',
    src: sheruBodyguardsImg,
    titleEn: 'Elite Bodyguard Security Detail',
    titleAr: 'فريق الحراسة الخاصة النخبوي',
    metaEn: '50mm · Twin Tailored Suits · Perimeter Escort',
    metaAr: '٥٠ مم · بدلات سوداء رسمية · حماية الواجهة',
    captionEn:
      'Twin dark-suited security officers standing watch outside the double glass storefront doors with tactical earpieces and dark sunglasses.',
    captionAr:
      'حارسا الأمن الشخصي ببدلاتهما الداكنة وسماعات التواصل يقفان لتأمين مدخل المطعم الزجاجي المزدوج.',
    bentoClass: 'aspect-[4/3]',
    objectPositionClass: 'object-top',
  },
];

const UPDATE_ENTRIES: UpdateLogEntry[] = [
  {
    version: 'v3.8',
    tagEn: 'New Update',
    tagAr: 'تحديث جديد',
    accent: 'emerald',
    titleEn: '100 Solo Burgers 15% Coupon Card & Owner Pending Update Center',
    titleAr: 'كوبون ١٠٠ برجر فردي (١٥٪ خصم) ومركز التحديثات المعلقة للمالك',
    itemsEn: [
      'Added the new Solo Burger Century achievement badge: serve 100 burgers in a single solo game to earn +250 Credits and unlock the official foldable 15% OFF Arbish Bites burger coupon card.',
      'Interactive folding burger coupon works just like the Kids Meal Card: click the closed burger card to open it and reveal the 15% OFF coupon, QR code, and @arbish_bites inside — with Download PNG, Clean Screenshot mode, Copy Code, and Copy Address.',
      'Added live solo-run burger progress (X/100) in the Shift Summary, Achievements modal, and Burger Coupon modal; joining multiplayer pauses solo-run tracking so the achievement stays truly solo.',
      'Added the new Owner Pending Update Center (Updates tab) inside the Owner Admin Panel: every update now waits for owner review, letting the owner check/preview the update on ONLY their server first or publish it live to ALL servers.',
      'Kept all existing visuals, saved player progress, Delivery Rider mode, Makkah city map, Friends system, verified G5 links, and the official Discord link intact.',
    ],
    itemsAr: [
      'إضافة إنجاز مئوية البرجر الفردي الجديد: قدّم ١٠٠ برجر في لعبة فردية واحدة لتحصل على +٢٥٠ كريدتس وتفتح بطاقة كوبون أربش بايتس القابلة للطي بخصم ١٥٪.',
      'بطاقة الكوبون التفاعلية تعمل مثل بطاقة وجبة الأطفال: اضغط على بطاقة البرجر المغلقة لفتحها وإظهار خصم ١٥٪ ورمز QR وحساب @arbish_bites بالداخل مع حفظ الصورة ووضع لقطة الشاشة ونسخ الكود والعنوان.',
      'إضافة عداد تقدم البرجر الفردي المباشر (من ١٠٠) في ملخص الوردية ونافذة الإنجازات ونافذة الكوبون.',
      'إضافة تبويب التحديثات المعلقة (Updates) داخل لوحة تحكم المالك: كل تحديث ينتظر موافقة المالك لاختباره على سيرفره فقط أولاً أو نشره لجميع السيرفرات.',
      'الحفاظ على جميع المزايا والتصاميم السابقة وبيانات اللاعبين ووضع التوصيل ومدينة مكة ونظام الأصدقاء ورابط ديسكورد الرسمي.',
    ],
  },
  {
    version: 'v3.7',
    tagEn: 'Final Release',
    tagAr: 'الإصدار النهائي',
    accent: 'emerald',
    titleEn: 'Delivery Rider, Bigger Makkah City, Friends, Verified Links & Official Discord',
    titleAr: 'وضع عامل التوصيل، مدينة مكة الأكبر، الأصدقاء، الروابط الموثقة وديسكورد الرسمي',
    itemsEn: [
      'Added Delivery Rider mode with home doorstep deliveries, custom moped/bike customization, custom horn & bicycle bell sound effects, leaning turns, spinning wheels, headlights, and a rear Urban Spice menu QR code.',
      'Added unique 1-per-player custom bike plates (no duplicate plates allowed) and a fast delivery tip bonus multiplier (up to 2x Credits) with live customer patience tracking.',
      'Expanded Makkah city side-to-side with more apartments and buildings, a more realistic clock tower, compact City GPS, dynamic traffic lights, pedestrian crosswalks, and solid car/building collisions.',
      'Added Friends player search by name with live invites for both solo and party modes (auto-creates a party when inviting from solo) plus a Friend & Party Invites toggle in Settings.',
      'Added mandatory real-game bio verification before creating any link or QR code, rotated to fresh G4 QR links, and fixed public share links so they open cleanly on other phones without reload loops.',
      'Added the official "Join Discord Now." button in the main menu, HUD tools drawer, and Friends modal linking to the My shift at Arbish Bites Discord server.',
    ],
    itemsAr: [
      'إضافة وضع عامل التوصيل لتسليم الطلبات حتى باب المنزل، مع تخصيص الدراجة والموبيد، أصوات البوري وجرس الدراجة المخصصة، ورمز QR لقائمة Urban Spice خلف الصندوق.',
      'إضافة لوحة دراجة مخصصة فريدة لكل لاعب (بدون تكرار)، ومضاعف إكرامية للتوصيل السريع (حتى ٢× كريدت) مع شريط صبر الزبون المباشر.',
      'توسيع مدينة مكة بمزيد من المباني والشقق المتلاصقة، وبرج ساعة أكثر واقعية، وخريطة GPS أصغر، وإشارات مرور وممرات مشاة ديناميكية، وتصادمات حقيقية مع السيارات والمباني.',
      'إضافة نظام الأصدقاء مع البحث بالاسم والدعوات المباشرة حتى في اللعب الفردي أو البارتي، وخيار إيقاف الدعوات من الإعدادات.',
      'إضافة فحص وصف الرابط قبل إنشاء أي رابط أو رمز QR للتأكد أنه اللعبة الحقيقية، مع تحديث روابط المشاركة العامة G4 وإصلاح مشكلة عدم فتحها على الجوالات الأخرى.',
      'إضافة زر «انضم إلى ديسكورد الآن.» الرسمي في القائمة الرئيسية وشريط الأدوات ونافذة الأصدقاء للانضمام إلى مجتمع My shift at Arbish Bites.',
    ],
  },
  {
    version: 'v3.6',
    tagEn: 'Languages & Studio',
    tagAr: 'اللغات والاستوديو',
    accent: 'sky',
    titleEn: '105+ Languages, Spoken Customers, Player Accounts & Time Machine',
    titleAr: 'أكثر من ١٠٥ لغات، أصوات الزبائن، حسابات اللاعبين وآلة الزمن',
    itemsEn: [
      'Expanded localization to 105+ languages with live translation support and spoken customer orders.',
      'Added username/password player accounts and the Profile Picture Studio for custom avatars.',
      'Introduced Burger’s studio & Dev: Raed’s studio branding alongside the playable version Time Machine.',
    ],
    itemsAr: [
      'توسيع دعم اللغات لأكثر من ١٠٥ لغات مع ترجمة فورية وأصوات الزبائن.',
      'إضافة حسابات اللاعبين باسم المستخدم وكلمة المرور واستوديو الصورة الشخصية.',
      'إطلاق هوية Burger’s studio & Dev: Raed’s studio مع آلة الزمن لتجربة الإصدارات السابقة.',
    ],
  },
  {
    version: 'v3.5',
    tagEn: 'Royal & Recipes',
    tagAr: 'الزي الملكي والوصفات',
    accent: 'amber',
    titleEn: 'Owner Royal Uniform & Interactive Recipe Book',
    titleAr: 'الزي الملكي للمالك وكتاب الوصفات التفاعلي',
    itemsEn: [
      'Added the Royal Crimson & 24k Gold Owner Uniform for exclusive Raed020160 styling.',
      'Added the step-by-step Interactive Recipe Book right inside the in-game Guide.',
    ],
    itemsAr: [
      'إضافة الزي الملكي القرمزي والذهبي الحصري للمالك Raed020160.',
      'إضافة كتاب الوصفات التفاعلي خطوة بخطوة داخل دليل اللعبة.',
    ],
  },
  {
    version: 'v3.4',
    tagEn: 'Story Finale',
    tagAr: 'خاتمة القصة',
    accent: 'emerald',
    titleEn: 'Sheru Bhai Farewell Cutscene & Updated v3.4 Game QR Code',
    titleAr: 'مشهد رحيل شيرو بهاي النهائي وتحديث رمز QR للعبة v3.4',
    itemsEn: [
      'Added the 3D Sheru Bhai Farewell Cutscene: trigger "Say Goodbye" from the Boss banner (or Admin Console) to watch Sheru Bhai and his bodyguards restore the ARBISH BITES sign and leave permanently — after which there is no Sheru Bhai anymore.',
      'Updated the Game Share QR Code & downloadable QR poster card to v3.4 with refreshed live build stamps and Arbish Bites brand links.',
    ],
    itemsAr: [
      'إضافة مشهد الوداع ثلاثي الأبعاد لرحيل شيرو بهاي: عند تشغيل «مشهد الوداع» يعود شعار المطعم إلى أربش بايتس ويغادر شيرو بهاي وحراسه نهائياً ولن يظهر مجدداً.',
      'تحديث رمز QR للعبة وبطاقة التحميل الرسمية إلى الإصدار v3.4 مع روابط البث والمشاركة المحدثة.',
    ],
  },
  {
    version: 'v3.3',
    tagEn: 'Major Update',
    tagAr: 'تحديث رئيسي',
    accent: 'amber',
    titleEn: 'Sheru Bhai Visual Overhaul, SHERU BITES Takeover Cutscene & Photo Archive',
    titleAr: 'تطوير مظهر شيرو بهاي، مشهد شيرو بايتس، وأرشيف الصور',
    itemsEn: [
      'Upgraded Sheru Bhai 3D anatomy with a sculpted white lion face, 3-layer swept mane, gold-rimmed amber aviators, three-piece ivory suit, and cognac dress shoes.',
      'Accepting Sheru Bhai’s Shift 25 buyout deal triggers a dedicated exterior takeover cutscene transforming the glowing storefront signage to SHERU BITES and restarting progression from Shift 1 (one-time career milestone).',
      'Added the Sheru Bhai & Bodyguards Photo Gallery right inside this Updates modal and a Spawn Sheru Bhai command in the Owner Admin Console.',
    ],
    itemsAr: [
      'تطوير نموذج شيرو بهاي ثلاثي الأبعاد بوجه أسد أبيض منحوت، لبدة ثلاثية الطبقات، نظارة عنبرية بإطار ذهبي، بدلة عاجية ثلاثية القطع، وأحذية رسمية بنية.',
      'قبول صفقة شيرو بهاي في الوردية ٢٥ يفعّل مشهداً سينمائياً لتغيير واجهة المطعم المضيئة إلى شيرو بايتس وإعادة التقدم للوردية ١ (مرة واحدة بالمسيرة).',
      'إضافة معرض صور شيرو بهاي وحراسه داخل هذه النافذة مع خيار استدعاء شيرو بهاي في لوحة الإدارة.',
    ],
  },
  {
    version: 'v3.2',
    tagEn: 'Shift 5 Deal',
    tagAr: 'عرض الوردية ٥',
    accent: 'emerald',
    titleEn: 'Shift 5 Businessman Deal, Interactive Kids Meal Card & Fresh v3.2 QR Code',
    titleAr: 'عرض رجل الأعمال في الوردية ٥، بطاقة وجبة الأطفال التفاعلية، ورمز QR المحدّث v3.2',
    itemsEn: [
      'On Shift 5, suited Businessman Anas Azad arrives offering +200 Credits plus a collectible Kids Meal card for serving 10 Kids Meals.',
      'Tap your unlocked Kids Meal card anytime in the HUD, Start Screen, or Shift Summary to flip/open it from its closed cover to the full inside spread.',
      'Upgraded Game Share QR codes, PWA/Dock versions, and auto-updater links to v3.2 with instant QR version detection.',
    ],
    itemsAr: [
      'في الوردية الخامسة يصل رجل الأعمال أنس آزاد ويعرض ٢٠٠ كريدت مع بطاقة وجبة الأطفال التذكارية مقابل تقديم ١٠ وجبات أطفال.',
      'اضغط على بطاقة وجبة الأطفال لفتحها من الغلاف المغلق إلى التصميم الداخلي الكامل مثل الكوبون مع إمكانية الحفظ.',
      'تحديث رموز QR وإصدار الويب وتطبيق Mac Dock والتحديث التلقائي إلى v3.2.',
    ],
  },
  {
    version: 'v3.1',
    tagEn: 'Web & Dock Refresh',
    tagAr: 'تحديث الويب والـ Dock',
    accent: 'emerald',
    titleEn: '3D Spatial Kitchen Audio, Updated Dock & Web Icons, Live Versioned QR Codes',
    titleAr: 'صوتيات مطبخ ثلاثية الأبعاد، تحديث أيقونة الويب والـ Dock، ورموز QR محدثة تلقائياً',
    itemsEn: [
      'Added true 3D positional audio for flat-top grill sizzling & grease crackles, deep fryer oil bubbling, and customer satisfaction chimes.',
      'Updated My Shift at Arbish Bites Mac Dock bundle and Web PWA icons/manifest cache-busting to v3.1.',
      'Upgraded Game Share QR, TV Cast QR, and Party invite links to update synchronously with live build tags and preview URL selection.',
    ],
    itemsAr: [
      'إضافة صوتيات ثلاثية الأبعاد واقعية لصاج الشوي وتقلي القلاية وأجراس رضا الزبائن حسب موقعك في المطعم.',
      'تحديث حزمة Mac Dock وإصدار الويب والأيقونات والشعار الجديد إلى v3.1.',
      'تطوير رموز QR للعبة والبث ودعوات البارتي لتتحدث فورياً برقم البناء الحالي وتدعم رابط المعاينة المباشرة.',
    ],
  },
  {
    version: 'v3.0',
    tagEn: 'Launch Edition',
    tagAr: 'الإطلاق الكامل',
    accent: 'emerald',
    titleEn: 'PS5 / Xbox Free Console Play, Role Uniforms, 60 FPS & Store Download Hub',
    titleAr: 'اللعب مجاناً على PS5 و Xbox، أزياء الأدوار، ٦٠ إطاراً، ومركز التنزيل والمتاجر',
    itemsEn: [
      'Play 100% free on PlayStation 5, Xbox Series X|S / Xbox One (Edge), and TVs with full D-Pad & Left-Stick UI navigation, Options/Menu Console Quick Menu, On-Screen Controller Keyboard, 10-ft TV safe-zone HUD, and thumbstick aim-assist.',
      'Added role-themed uniforms (Chef toque & apron, Delivery Rider jacket & cap, Barista, Fry Cook, Manager, Cashier, Waiter) plus dynamic role-specific HUD toolbars.',
      'Added green ping & pop animation on the Orders Served counter whenever an order is delivered, smooth 60 FPS mobile performance tuning, and a Store-Ready PWA Download Hub.',
    ],
    itemsAr: [
      'اللعب مجاناً ١٠٠٪ على PlayStation 5 و Xbox و Smart TVs مع تنقل كامل في القوائم بيد التحكم، وقائمة الكونسول السريعة، ولوحة مفاتيح على الشاشة، ومساعدة التصويب بالعصا اليمنى.',
      'أزياء مخصصة لكل وظيفة (شيف، توصيل/رايدر، باريستا، قلاية، مدير، كاشير، نادل) مع شريط أدوات ديناميكي لكل دور.',
      'تأثير وميض أخضر عند تسليم كل طلب، وتحسين الأداء لـ ٦٠ إطاراً على الجوال والكونسول، ومركز تنزيل وتجهيز حزم المتاجر.',
    ],
  },
  {
    version: 'v2.8',
    tagEn: 'UI & Lobby',
    tagAr: 'الواجهة والصالة',
    accent: 'sky',
    titleEn: 'Upgraded Mobile Experience, Larger Logo & Cleaner Lobby',
    titleAr: 'تحسين تجربة الجوال، تكبير الشعار، وتنظيف الصالة',
    itemsEn: [
      'Added a smooth 360° analog thumb joystick, multi-touch camera look, center aim crosshair on touch screens, compact top HUD/ticket limits, and a slim single-row mobile dock with a Tools drawer.',
      'Enlarged the storefront Arbish Bites · BURGERS AND MORE fascia signage for a bolder entrance presence.',
      'Removed the ground-floor framed poster, wall sconces, ordering kiosk stand, and interior café table set to open up the lobby.',
    ],
    itemsAr: [
      'تطوير نسخة الجوال بعصا تحكم تناظرية سلسة ٣٦٠ درجة، ودعم اللمس المتعدد للكاميرا، ونقطة تصويب وسط الشاشة، مع واجهة علوية مدمجة وشريط سفلي أنيق.',
      'تكبير شعار Arbish Bites · BURGERS AND MORE على واجهة المطعم الرئيسية.',
      'إزالة الملصق المؤطر ومصابيح الجدار وكشك الطلبات والطاولة الداخلية في الدور الأرضي لمساحة أوسع.',
    ],
  },
  {
    version: 'v2.7',
    tagEn: 'Accounts',
    tagAr: 'الحسابات',
    accent: 'amber',
    titleEn: 'Unique Locked Usernames, Owner Crown Badge & Update Log',
    titleAr: 'أسماء مستخدمين فريدة ومقفلة، شارة المالك، وسجل التحديثات',
    itemsEn: [
      'Added mandatory Username entry with a dedicated Save button — once saved, usernames are permanently locked and cannot be changed or duplicated by anyone else.',
      'Assigned exclusive Owner status and a gold OWNER crown badge directly after the name for raed020160 across the HUD, party list, chat, admin roster, and 3D nameplates.',
      'Daily Challenges now lock in until the active challenge finishes (completed or time up) before switching to a new one.',
      'Added this interactive Update Log modal accessible from both the start screen and in-game dock.',
    ],
    itemsAr: [
      'إضافة حقل اسم المستخدم الإلزامي مع زر حفظ مخصص — بمجرد الحفظ يُقفل الاسم بشكل دائم ولا يمكن تغييره أو تكراره من أي لاعب آخر.',
      'منح حالة المالك وشارة OWNER الذهبية بعد الاسم مباشرة لحساب raed020160 فقط في الشاشة الرئيسية والبارتي والمحادثة وقائمة الإدارة واللوحة ثلاثية الأبعاد.',
      'تقييد تغيير التحدي اليومي بحيث لا يمكن استبداله إلا بعد انتهاء التحدي الحالي.',
      'إضافة سجل التحديثات هذا مع إمكانية فتحه من شاشة البداية وشريط التحكم داخل اللعبة.',
    ],
  },
  {
    version: 'v2.6',
    tagEn: 'Visuals',
    tagAr: 'رسوميات',
    accent: 'emerald',
    titleEn: 'Realistic 3D Characters, Anatomy & Storefront Clarity',
    titleAr: 'شخصيات ثلاثية الأبعاد واقعية، تفاصيل أدق، وواجهة أوضح',
    itemsEn: [
      'Upgraded all 3D customers, kitchen staff, and online players with 512px detailed faces (irises, brows, nose bridges, skin pores, and natural shading), strand-textured hair in 5 sculpted styles, jointed fingers, tailored collars, belts, multi-part sneakers, and curved staff aprons.',
      'Fixed the storefront Arbish Bites · BURGERS AND MORE fascia proportions for sharp 1:1 readability and restored BURGERS AND MORE branding everywhere.',
      'Removed extra window fairy lights, 2nd-floor linear ceiling strips, and the hanging ring chandelier for a cleaner interior look.',
    ],
    itemsAr: [
      'تطوير جميع الشخصيات (الزبائن والطاقم واللاعبين أونلاين) بوجوه عالية الدقة 512px مع قزحية وحواجب وأنف منحوت وشعر بخصلات واقعية وأصابع مفصلية وملابس وأحذية متعددة الأجزاء ومآزر للطاقم.',
      'إصلاح أبعاد لوحة الواجهة Arbish Bites · BURGERS AND MORE لتظهر بوضوح تام واستعادة شعار BURGERS AND MORE في كل القوائم واللوحات.',
      'إزالة أضواء الزينة المعلقة على الزجاج وأشرطة السقف الإضافية والثريا الدائرية في الطابق الثاني لمظهر أنظف.',
    ],
  },
  {
    version: 'v2.5',
    tagEn: 'Multiplayer',
    tagAr: 'جماعي',
    accent: 'sky',
    titleEn: 'Real-Time Online Co-op, Private Parties & Server Moderation',
    titleAr: 'لعب جماعي مباشر، غرف بارتي خاصة، وإدارة السيرفر',
    itemsEn: [
      'Added Public Online Makkah server and Private Party rooms (ARB-XXXX invite codes and shareable invite links) with synced 3D player avatars and held trays.',
      'Added real-time Party Chat, Host indicators, and synced kitchen economy, supplies, weather, and hired staff.',
      'Expanded the Owner Admin Console with a /command terminal, Fly Mode, Noclip, 4x Super Speed, Super Jump, Full Bright Lights, VIP Car spawn, Server Broadcasts, and player moderation (Kick, Ban/Unban, Freeze, Mute, TP, Bring, Gift Tray).',
    ],
    itemsAr: [
      'إضافة السيرفر العام وغرف البارتي الخاصة (أكواد دعوة ARB-XXXX وروابط مباشرة) مع مزامنة حركة اللاعبين وما يحملونه.',
      'إضافة محادثة البارتي المباشرة ومزامنة الأرباح والمخزون والطقس والطاقم بين أعضاء الفريق.',
      'توسيع لوحة الإدارة بأوامر /command والطيران واختراق الجدران والسرعة ٤× والقفز العالي والإضاءة الكاملة وإعلانات السيرفر وإدارة اللاعبين.',
    ],
  },
  {
    version: 'v2.0',
    tagEn: 'World & HUD',
    tagAr: 'العالم',
    accent: 'red',
    titleEn: 'Sprint Mode, Gallery Portrait, Weather & Daily Challenges',
    titleAr: 'الركض السريع، اللوحة الجدارية، الطقس، والتحديات اليومية',
    itemsEn: [
      'Added Sprint mode (hold Shift or toggle via HUD / mobile Sprint button), dynamic Sunny/Cloudy/Rainy weather affecting walk-ins and app orders, and timed Daily Challenges with SAR bonuses.',
      'Added the framed gallery wall portrait with picture light in the dining area, fixed Z-fighting wall seams, and added AFK Autopilot (K) + Career Statistics inside Reports.',
    ],
    itemsAr: [
      'إضافة وضع الركض السريع (زر Shift أو من الشاشة)، ونظام الطقس المتغير (مشمس / غائم / ممطر)، والتحديات اليومية بمكافآت مالية.',
      'إضافة لوحة الصالة المؤطرة مع إضاءة فنية وإصلاح تداخل الجدران، مع وضع AFK التلقائي (K) وإحصائيات المسيرة في نافذة البلاغات.',
    ],
  },
  {
    version: 'v1.0',
    tagEn: 'Launch',
    tagAr: 'الإطلاق',
    accent: 'amber',
    titleEn: 'Arbish Bites Makkah 3D Kitchen Simulator',
    titleAr: 'محاكي مطعم أربش بايتس مكة ثلاثي الأبعاد',
    itemsEn: [
      'Built the two-story Naseem Square, Makkah restaurant with flat-top grill, bun toaster, deep fryers, prep assembly board, 5 signature sauces, Pepsi & Diet Pepsi cooler, 2nd-floor lounge, and restrooms.',
      'Added 100 Day-to-Night shifts, 10-step guided Tutorial, HungerStation / Jahez / Arbish App deliveries, Kitchen Supply Market, 8 hireable staff roles, bilingual EN/AR support, and spatial kitchen audio.',
    ],
    itemsAr: [
      'بناء مطعم النسيم سكوير مكة من طابقين مع صاج الشوي، محمصة البريوش، القلايات، طاولة التجهيز، ٥ صوصات، ثلاجة البيبسي، وصالة الطابق الثاني.',
      'إضافة ١٠٠ وردية ليل ونهار، وضع تعليمي من ١٠ خطوات، طلبات هنقرستيشن وجاهز وتطبيق أربش، سوق التوريد، ٨ موظفين، ودعم كامل للغتين العربية والإنجليزية.',
    ],
  },
];

interface UpdateLogModalProps {
  open: boolean;
  lang: Language;
  initialTab?: 'notes' | 'gallery' | 'versions';
  versionTravelState?: VersionTravelState;
  versionRemainingMs?: number;
  unlimitedVersionTravel?: boolean;
  onSelectGameVersion?: (version: PlayableGameVersionId) => { ok: boolean; expired: boolean };
  onClose: () => void;
}

export const UpdateLogModal: React.FC<UpdateLogModalProps> = ({
  open,
  lang,
  initialTab = 'notes',
  versionTravelState = {
    activeVersion: LATEST_GAME_VERSION,
    windowStartedAt: null,
    windowExpired: false,
  },
  versionRemainingMs = 0,
  unlimitedVersionTravel = false,
  onSelectGameVersion,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'notes' | 'gallery' | 'versions'>(initialTab);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [versionNotice, setVersionNotice] = useState<string | null>(null);
  const [selectedEra, setSelectedEra] = useState<VersionEraId | 'all'>('all');
  const [versionQuery, setVersionQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setVersionNotice(null);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) {
      setLightboxIndex(null);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % SHERU_GALLERY_PHOTOS.length
        );
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + SHERU_GALLERY_PHOTOS.length) % SHERU_GALLERY_PHOTOS.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, lightboxIndex]);

  if (!open) return null;

  const t = UI_TEXT[lang];
  const isRtl = isRtlLanguage(lang);
  const countdownText = formatCountdownMmSs(versionRemainingMs);
  const isExpiredLocked = versionTravelState.windowExpired && !unlimitedVersionTravel;
  const isTimeTravelActive =
    !unlimitedVersionTravel &&
    versionTravelState.windowStartedAt !== null &&
    !versionTravelState.windowExpired;

  const markBroken = (id: string) => {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = text;
        el.setAttribute('readonly', '');
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      } catch {
        return;
      }
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const formatEntryText = (entry: UpdateLogEntry) => {
    const title = lang === 'ar' ? entry.titleAr : entry.titleEn;
    const tag = lang === 'ar' ? entry.tagAr : entry.tagEn;
    const items = lang === 'ar' ? entry.itemsAr : entry.itemsEn;
    return [
      `${entry.version} (${tag}) — ${title}`,
      ...items.map((line) => `• ${line}`),
    ].join('\n');
  };

  const handleCopyAllUpdates = () => {
    const header =
      lang === 'ar'
        ? 'سجل تحديثات My Shift at Arbish Bites'
        : 'My Shift at Arbish Bites — Update Log';
    const body = UPDATE_ENTRIES.map(formatEntryText).join('\n\n');
    void copyText(`${header}\n\n${body}`, 'all');
  };

  const handleVersionPick = (verId: PlayableGameVersionId) => {
    if (!onSelectGameVersion) return;
    const res = onSelectGameVersion(verId);
    if (!res.ok && res.expired) {
      setVersionNotice(
        lang === 'ar'
          ? 'انتهت مدة الـ 10 دقائق — تم قفل الرجوع للإصدارات القديمة وبقيت على v3.7.'
          : 'Your 10-minute Time Machine expired — classic versions are now permanently locked on v3.7.'
      );
    } else if (verId === LATEST_GAME_VERSION) {
      setVersionNotice(
        lang === 'ar'
          ? 'تمت العودة إلى أحدث إصدار v3.7.'
          : 'Returned to Final release v3.7.'
      );
    } else if (unlimitedVersionTravel) {
      setVersionNotice(
        lang === 'ar'
          ? `تم تشغيل الإصدار v${verId} — وقت غير محدود لحساب المالك Raed020160.`
          : `Switched to v${verId} — Unlimited Time Machine active for Raed020160.`
      );
    } else {
      setVersionNotice(
        lang === 'ar'
          ? `تم تشغيل الإصدار الكلاسيكي v${verId} — الوقت المتبقي: ${countdownText || '10:00'}`
          : `Switched to classic v${verId}! You have 10 minutes total before locking back to v3.7.`
      );
    }
  };

  const getBadgeStyle = (accent: UpdateLogEntry['accent']) => {
    switch (accent) {
      case 'amber':
        return 'border-amber-400/50 bg-amber-500/20 text-amber-300';
      case 'emerald':
        return 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300';
      case 'sky':
        return 'border-sky-400/50 bg-sky-500/20 text-sky-300';
      case 'red':
        return 'border-red-400/50 bg-red-500/20 text-red-300';
    }
  };

  const getIcon = (version: string) => {
    if (version === 'v3.7') return <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />;
    if (version === 'v3.6') return <Sparkles className="h-4 w-4 text-sky-400 shrink-0" />;
    if (version === 'v3.5') return <Crown className="h-4 w-4 text-amber-300 shrink-0" />;
    if (version === 'v3.3') return <Crown className="h-4 w-4 text-amber-300 shrink-0" />;
    if (version === 'v3.2' || version === 'v3.1' || version === 'v3.0') {
      return <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />;
    }
    if (version === 'v2.7') return <Crown className="h-4 w-4 text-amber-400 shrink-0" />;
    if (version === 'v2.6') return <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />;
    if (version === 'v2.5') return <Users className="h-4 w-4 text-sky-400 shrink-0" />;
    if (version === 'v2.0') return <Shield className="h-4 w-4 text-red-400 shrink-0" />;
    return <Utensils className="h-4 w-4 text-amber-300 shrink-0" />;
  };

  const activePhoto = lightboxIndex !== null ? SHERU_GALLERY_PHOTOS[lightboxIndex] : null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/80 p-3 sm:p-4">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border fest-modal-surface p-4 sm:p-5 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-400/35 bg-sky-500/15 text-sky-300">
              {activeTab === 'gallery' ? (
                <Camera className="h-4 w-4" />
              ) : activeTab === 'versions' ? (
                <Clock className="h-4 w-4 text-amber-300" />
              ) : (
                <History className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-white truncate">
                {activeTab === 'gallery'
                  ? t.sheruGalleryTitle
                  : activeTab === 'versions'
                    ? lang === 'ar'
                      ? 'آلة الزمن · تبديل الإصدارات (١٠ دقائق)'
                      : 'Time Machine · Playable Versions (10 Min)'
                    : t.updateLogTitle}
              </h2>
              <p className="text-xs text-zinc-400 truncate">
                {activeTab === 'gallery'
                  ? t.sheruGallerySubtitle
                  : activeTab === 'versions'
                    ? lang === 'ar'
                      ? 'ارجع بالزمن لتجربة أي إصدار من v0.01 و v0.1 و v0.3.1 حتى v3.7 لمدة ١٠ دقائق قبل القفل التلقائي'
                      : 'Play any version from v0.01, v0.1, v0.2, v0.3.1 up to v3.7 for 10 minutes before locking back to Latest'
                    : t.updateLogSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg bg-zinc-900 p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* View Switcher Tabs */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                activeTab === 'notes'
                  ? 'border-sky-400/60 bg-sky-500/20 text-white'
                  : 'border-white/10 bg-zinc-900/90 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              }`}
            >
              <History className="h-3.5 w-3.5 shrink-0" />
              <span>{t.updateLogTabNotes}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('versions')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                activeTab === 'versions'
                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/10 bg-zinc-900/90 text-zinc-300 hover:border-emerald-400/40 hover:bg-emerald-950/30 hover:text-emerald-200'
              }`}
            >
              {isExpiredLocked ? (
                <Lock className="h-3.5 w-3.5 shrink-0 text-red-400" />
              ) : (
                <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
              )}
              <span>{lang === 'ar' ? 'الإصدارات' : 'Versions'}</span>
              <span className="font-mono-tabular rounded bg-black/40 px-1.5 py-0.5 text-[10px] font-bold">
                {unlimitedVersionTravel
                  ? `v${versionTravelState.activeVersion} · ∞`
                  : versionTravelState.activeVersion !== LATEST_GAME_VERSION && isTimeTravelActive
                    ? `v${versionTravelState.activeVersion} · ${countdownText}`
                    : isExpiredLocked
                      ? lang === 'ar'
                        ? 'مقفل'
                        : 'Locked'
                      : `v${versionTravelState.activeVersion}`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('gallery')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                activeTab === 'gallery'
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                  : 'border-white/10 bg-zinc-900/90 text-zinc-300 hover:border-amber-400/40 hover:bg-amber-950/30 hover:text-amber-200'
              }`}
            >
              <Camera className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>{t.updateLogTabGallery}</span>
              <span className="font-mono-tabular text-[11px] text-amber-300/90">(4)</span>
            </button>
          </div>
          {activeTab === 'gallery' && (
            <span className="text-[11px] text-zinc-400">{t.sheruGalleryTapHint}</span>
          )}
        </div>

        {/* Body */}
        {activeTab === 'notes' ? (
          <div className="mt-4 space-y-3 overflow-y-auto pr-1 flex-1">
            {/* Quick Spotlight Card to Open Sheru Bhai & Bodyguards Photo Gallery */}
            <button
              type="button"
              onClick={() => setActiveTab('gallery')}
              className="group w-full flex items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-gradient-to-r from-amber-950/45 via-zinc-900/95 to-zinc-900/95 p-3 text-start hover:border-amber-300/65 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-amber-400/30 bg-zinc-900">
                  {!brokenImages['thumb-preview'] ? (
                    <img
                      src={sheruEntourageImg}
                      alt="Sheru Bhai and bodyguards preview"
                      referrerPolicy="no-referrer"
                      onError={() => markBroken('thumb-preview')}
                      className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-900/50 to-zinc-900 text-amber-300">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-amber-200 truncate">
                    {t.sheruGalleryTitle}
                  </p>
                  <p className="text-xs text-zinc-300 line-clamp-1">{t.sheruGallerySubtitle}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 whitespace-nowrap shrink-0">
                <Camera className="h-3.5 w-3.5 shrink-0" />
                <span>{t.updateLogTabGallery}</span>
              </span>
            </button>

            {UPDATE_ENTRIES.map((entry) => {
              const title = lang === 'ar' ? entry.titleAr : entry.titleEn;
              const tag = lang === 'ar' ? entry.tagAr : entry.tagEn;
              const items = lang === 'ar' ? entry.itemsAr : entry.itemsEn;
              return (
                <div
                  key={entry.version}
                  className="rounded-xl border border-white/10 bg-zinc-900/90 p-4 space-y-2 select-text"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {getIcon(entry.version)}
                      <span className="font-mono-tabular text-xs font-extrabold text-white">
                        {entry.version}
                      </span>
                      <h3 className="font-display text-sm font-bold text-zinc-100">{title}</h3>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getBadgeStyle(
                          entry.accent
                        )}`}
                      >
                        {tag}
                      </span>
                      <button
                        type="button"
                        onClick={() => void copyText(formatEntryText(entry), entry.version)}
                        className="inline-flex items-center gap-1 rounded border border-white/15 bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors whitespace-nowrap select-none"
                        title={lang === 'ar' ? 'نسخ هذا التحديث' : 'Copy this update'}
                      >
                        {copiedKey === entry.version ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" />
                            <span className="text-emerald-300">
                              {lang === 'ar' ? 'تم النسخ' : 'Copied'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>{lang === 'ar' ? 'نسخ' : 'Copy'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-300">
                    {items.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-zinc-500 shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ) : activeTab === 'versions' ? (
          <div className="mt-4 space-y-3 overflow-y-auto pr-1 flex-1">
            {/* 10-Minute Time Machine Status Banner */}
            <div
              className={`rounded-xl border p-3.5 ${
                isExpiredLocked
                  ? 'border-red-500/45 bg-red-950/35'
                  : unlimitedVersionTravel
                    ? 'border-amber-400/55 bg-amber-950/30'
                    : isTimeTravelActive
                      ? 'border-amber-400/55 bg-amber-950/35'
                      : 'border-emerald-400/45 bg-emerald-950/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {isExpiredLocked ? (
                    <Lock className="h-5 w-5 text-red-400 shrink-0" />
                  ) : unlimitedVersionTravel ? (
                    <Crown className="h-5 w-5 text-amber-300 shrink-0" />
                  ) : (
                    <Clock className="h-5 w-5 text-amber-300 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-white">
                      {isExpiredLocked
                        ? lang === 'ar'
                          ? 'انتهت مهلة الـ 10 دقائق — العودة للإصدارات القديمة مقفلة'
                          : '10-Minute Window Expired — Classic Versions Locked'
                        : unlimitedVersionTravel
                          ? lang === 'ar'
                            ? 'آلة الزمن بدون وقت محدد · المالك Raed020160'
                            : 'Unlimited Time Machine · Owner Raed020160'
                          : isTimeTravelActive
                            ? lang === 'ar'
                              ? `آلة الزمن نشطة · المتبقي: ${countdownText}`
                              : `Time Machine Active · Time Left: ${countdownText}`
                            : lang === 'ar'
                              ? 'آلة الزمن جاهزة (١٠ دقائق إجمالاً)'
                              : '10-Minute Time Machine Ready'}
                    </p>
                    <p className="text-xs text-zinc-300">
                      {isExpiredLocked
                        ? lang === 'ar'
                          ? 'انتهى وقت تجربة الإصدارات القديمة. أنت تلعب الآن الإصدار النهائي v3.7 بشكل دائم.'
                          : 'Your 10 minutes to revisit older builds have ended. The game is now locked on Final v3.7.'
                        : unlimitedVersionTravel
                          ? lang === 'ar'
                            ? 'يمكنك التنقل بحرية بين جميع الإصدارات من v0.01 إلى v3.7 بدون أي مؤقت أو قفل.'
                            : 'Switch freely between every version from v0.01 to v3.7 with no timer and no lock.'
                          : isTimeTravelActive
                            ? lang === 'ar'
                              ? 'عند انتهاء الـ 10 دقائق، ستعود اللعبة تلقائياً إلى v3.7 ولن يمكنك الرجوع مجدداً.'
                              : 'When the 10-minute timer hits 00:00, you automatically return to v3.7 and cannot go back.'
                            : lang === 'ar'
                              ? 'اختر v0.1 أو v1.0 أو v2.0 لتشغيله! يبدأ عداد الـ 10 دقائق بمجرد اختيار أول إصدار قديم.'
                              : 'Pick v0.1, v1.0, v2.0, or any past era to play it live! The 10-minute countdown starts when you first go back.'}
                    </p>
                  </div>
                </div>
                {versionTravelState.activeVersion !== LATEST_GAME_VERSION && (
                  <button
                    type="button"
                    onClick={() => handleVersionPick(LATEST_GAME_VERSION)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'العودة إلى v3.7' : 'Return to v3.7'}</span>
                  </button>
                )}
              </div>
              {versionNotice && (
                <p className="mt-2 text-[11px] font-semibold text-amber-200">{versionNotice}</p>
              )}
            </div>

            {/* Era Filter & Quick Version Search */}
            <div className="space-y-2.5 rounded-xl border border-white/10 bg-zinc-900/75 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {VERSION_ERA_TABS.map((eraTab) => {
                    const active = selectedEra === eraTab.id;
                    return (
                      <button
                        key={eraTab.id}
                        type="button"
                        onClick={() => setSelectedEra(eraTab.id)}
                        className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                            : 'border-white/10 bg-zinc-950/80 text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                        }`}
                      >
                        {lang === 'ar' ? eraTab.labelAr : eraTab.labelEn}
                      </button>
                    );
                  })}
                </div>
                <div className="relative w-full sm:w-44">
                  <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={versionQuery}
                    onChange={(e) => setVersionQuery(e.target.value)}
                    placeholder={lang === 'ar' ? 'ابحث مثل 0.3.1' : 'Search e.g. 0.3.1'}
                    className="w-full rounded-lg border border-white/12 bg-zinc-950 py-1.5 ps-8 pe-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-400/60 focus:outline-none"
                  />
                </div>
              </div>

              {/* Compact Quick-Pick Matrix of All Filtered Versions */}
              {(() => {
                const q = versionQuery.trim().toLowerCase().replace(/^v/, '');
                const quickList = PLAYABLE_VERSIONS.filter((v) => {
                  if (selectedEra !== 'all' && v.era !== selectedEra) return false;
                  if (!q) return true;
                  return (
                    v.id.toLowerCase().includes(q) ||
                    v.title.toLowerCase().includes(q) ||
                    v.tag.toLowerCase().includes(q)
                  );
                });
                return (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {quickList.map((ver) => {
                      const isActive = versionTravelState.activeVersion === ver.id;
                      const isLatest = ver.id === LATEST_GAME_VERSION;
                      const isLocked = isExpiredLocked && !isLatest;
                      return (
                        <button
                          key={`quick-${ver.id}`}
                          type="button"
                          disabled={isLocked}
                          onClick={() => handleVersionPick(ver.id)}
                          title={`${ver.label} — ${ver.title}`}
                          className={`rounded-md border px-2 py-1 font-mono-tabular text-[11px] font-bold transition-colors whitespace-nowrap ${
                            isActive
                              ? 'border-emerald-400 bg-emerald-500 text-zinc-950'
                              : isLocked
                                ? 'border-white/5 bg-zinc-900/50 text-zinc-600 cursor-not-allowed'
                                : isLatest
                                  ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/30'
                                  : 'border-white/12 bg-zinc-950 text-zinc-200 hover:border-amber-400/60 hover:bg-amber-500/15 hover:text-amber-200'
                          }`}
                        >
                          {ver.label}
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Playable Version Cards */}
            <div className="space-y-2.5">
              {(() => {
                const q = versionQuery.trim().toLowerCase().replace(/^v/, '');
                const filteredVersions = PLAYABLE_VERSIONS.filter((v) => {
                  if (selectedEra !== 'all' && v.era !== selectedEra) return false;
                  if (!q) return true;
                  return (
                    v.id.toLowerCase().includes(q) ||
                    v.title.toLowerCase().includes(q) ||
                    v.description.toLowerCase().includes(q) ||
                    v.tag.toLowerCase().includes(q)
                  );
                });
                if (filteredVersions.length === 0) {
                  return (
                    <div className="rounded-xl border border-white/10 bg-zinc-900/70 p-6 text-center text-xs text-zinc-400">
                      {lang === 'ar'
                        ? 'لا يوجد إصدار مطابق لهذا البحث.'
                        : 'No matching version found — try 0.01, 0.1, 0.3.1, 1.0, 2.0, or 3.7.'}
                    </div>
                  );
                }
                return filteredVersions.map((ver) => {
                const isActive = versionTravelState.activeVersion === ver.id;
                const isLatest = ver.id === LATEST_GAME_VERSION;
                const isLocked = isExpiredLocked && !isLatest;
                return (
                  <div
                    key={ver.id}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      isActive
                        ? 'border-emerald-400/70 bg-emerald-950/25'
                        : isLocked
                          ? 'border-white/5 bg-zinc-900/50 opacity-65'
                          : 'border-white/10 bg-zinc-900/90 hover:border-white/20'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2.5">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tabular text-xs font-extrabold text-white">
                            {ver.label}
                          </span>
                          <span
                            className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getBadgeStyle(
                              ver.accent
                            )}`}
                          >
                            {ver.tag}
                          </span>
                          <h3 className="font-display text-sm font-bold text-zinc-100">
                            {ver.title}
                          </h3>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">{ver.description}</p>
                        <ul className="pt-1 space-y-1 text-[11px] text-zinc-400">
                          {ver.highlights.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-zinc-500 shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="shrink-0 pt-0.5">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/60 bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-200 whitespace-nowrap">
                            <Check className="h-3.5 w-3.5" />
                            <span>{lang === 'ar' ? 'نشط الآن' : 'Active'}</span>
                          </span>
                        ) : isLocked ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-red-500/35 bg-red-950/40 px-3 py-2 text-xs font-semibold text-red-300 whitespace-nowrap">
                            <Lock className="h-3.5 w-3.5" />
                            <span>{lang === 'ar' ? 'مقفل (انتهى الوقت)' : 'Locked (10m Used)'}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleVersionPick(ver.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                              isLatest
                                ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
                                : 'border border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                            }`}
                          >
                            {isLatest ? (
                              <RotateCcw className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {isLatest
                                ? lang === 'ar'
                                  ? 'العودة إلى v3.7'
                                  : 'Switch to v3.7'
                                : lang === 'ar'
                                  ? `تشغيل ${ver.label}`
                                  : `Play ${ver.label}`}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
                });
              })()}
            </div>
          </div>
        ) : (
          <div className="mt-4 overflow-y-auto pr-1 flex-1 space-y-4">
            {/* Editorial Bento Photo Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {SHERU_GALLERY_PHOTOS.map((photo, idx) => {
                const title = isRtl ? photo.titleAr : photo.titleEn;
                const meta = isRtl ? photo.metaAr : photo.metaEn;
                const isBroken = Boolean(brokenImages[photo.id]);
                const numLabel = String(idx + 1).padStart(2, '0');
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`group relative overflow-hidden rounded-xl border border-white/12 bg-zinc-950 text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${photo.bentoClass}`}
                  >
                    {!isBroken ? (
                      <img
                        src={photo.src}
                        alt={title}
                        referrerPolicy="no-referrer"
                        onError={() => markBroken(photo.id)}
                        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                          photo.objectPositionClass ?? 'object-center'
                        }`}
                      />
                    ) : (
                      <div className="flex h-full w-full min-h-[180px] flex-col items-center justify-center gap-2 bg-gradient-to-br from-amber-950/60 via-zinc-900 to-zinc-950 p-4 text-center">
                        <Crown className="h-7 w-7 text-amber-400/80" />
                        <span className="text-xs font-semibold text-zinc-300">{title}</span>
                      </div>
                    )}

                    {/* Clean Scrim Overlay — Zero Pill Clutter */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                    <div className="absolute top-3 end-3 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/55 text-white/80 opacity-85 group-hover:border-amber-300/60 group-hover:text-amber-200 transition-colors">
                      <Expand className="h-3.5 w-3.5" />
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-3.5 space-y-1">
                      <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-amber-300/95">
                        <span>{numLabel}</span>
                        <span className="text-white/40">·</span>
                        <span className="truncate text-white/70">{meta}</span>
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-white leading-snug">
                        {title}
                      </h3>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3 shrink-0">
          <span className="font-mono-tabular text-[11px] text-zinc-400">
            {activeTab === 'gallery'
              ? `01 – 0${SHERU_GALLERY_PHOTOS.length} · Sheru Bhai & Bodyguards`
              : activeTab === 'versions'
                ? `Active v${versionTravelState.activeVersion} · ${
                    unlimitedVersionTravel
                      ? '∞ Unlimited (0.01–3.7)'
                      : isExpiredLocked
                        ? 'Time Machine Locked'
                        : isTimeTravelActive
                          ? `${countdownText} left`
                          : '10:00 available'
                  }`
                : `${UPDATE_ENTRIES[0].version} · ${UPDATE_ENTRIES.length} Releases`}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {activeTab === 'notes' && (
              <button
                type="button"
                onClick={handleCopyAllUpdates}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-zinc-100 hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                {copiedKey === 'all' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-300">
                      {lang === 'ar' ? 'تم نسخ الكل' : 'Copied All'}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'نسخ كل التحديثات' : 'Copy All Updates'}</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-500 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {t.close}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Fullscreen Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 p-3 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Top Lightbox Header */}
          <div
            className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono-tabular text-xs font-bold text-amber-300 shrink-0">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(SHERU_GALLERY_PHOTOS.length).padStart(2, '0')}
              </span>
              <span className="text-white/30">·</span>
              <p className="truncate text-xs sm:text-sm font-semibold text-white">
                {isRtl ? activePhoto.titleAr : activePhoto.titleEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label={t.close}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Center Image Stage */}
          <div
            className="relative mx-auto my-3 flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-zinc-950/90 p-2 sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            {!brokenImages[activePhoto.id] ? (
              <img
                src={activePhoto.src}
                alt={isRtl ? activePhoto.titleAr : activePhoto.titleEn}
                referrerPolicy="no-referrer"
                onError={() => markBroken(activePhoto.id)}
                className="max-h-[64vh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 py-16 text-zinc-400">
                <Crown className="h-10 w-10 text-amber-400" />
                <span className="text-sm font-semibold text-white">
                  {isRtl ? activePhoto.titleAr : activePhoto.titleEn}
                </span>
              </div>
            )}
          </div>

          {/* Bottom Caption & Navigation Controls */}
          <div
            className="mx-auto flex w-full max-w-5xl flex-col sm:flex-row sm:items-end justify-between gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1 max-w-2xl">
              <p className="font-mono-tabular text-[11px] text-amber-300/90">
                {isRtl ? activePhoto.metaAr : activePhoto.metaEn}
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-zinc-200">
                {isRtl ? activePhoto.captionAr : activePhoto.captionEn}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + SHERU_GALLERY_PHOTOS.length) %
                      SHERU_GALLERY_PHOTOS.length
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <ChevronLeft className="h-4 w-4 shrink-0" />
                <span>{t.sheruGalleryPrevious}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % SHERU_GALLERY_PHOTOS.length)
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/30 transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>{t.sheruGalleryNext}</span>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
