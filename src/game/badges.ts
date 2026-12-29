import { CareerBadgeId, CareerStats, CreditPerkId } from './types';

export type CareerBadgeIconKey =
  | 'utensils'
  | 'award'
  | 'flame'
  | 'star'
  | 'moon'
  | 'crown'
  | 'zap'
  | 'sparkles'
  | 'shield'
  | 'trophy'
  | 'rocket'
  | 'gem'
  | 'target'
  | 'coins'
  | 'medal'
  | 'coffee'
  | 'footprints';

export type CareerBadgeCategory = 'milestone' | 'specialty';

export type CareerBadgeMetric =
  | 'orders'
  | 'burgers'
  | 'cleanups'
  | 'streak'
  | 'money'
  | 'bestShiftMoney'
  | 'shifts'
  | 'highestShift'
  | 'challenges'
  | 'dailyStreak'
  | 'bestSoloBurgers';

export interface CareerBadgeDef {
  id: CareerBadgeId;
  category: CareerBadgeCategory;
  metric: CareerBadgeMetric;
  requiredOrders: number;
  target: number;
  creditReward: number;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  unitEn: string;
  unitAr: string;
  icon: CareerBadgeIconKey;
  frameClass: string;
  iconClass: string;
  titleClass: string;
}

export const CAREER_BADGES: readonly CareerBadgeDef[] = [
  // =========================================================================
  // 18 CAREER ORDER RANK MILESTONES
  // =========================================================================
  {
    id: 'first-ticket',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 1,
    target: 1,
    creditReward: 25,
    nameEn: 'First Ticket',
    nameAr: 'أول تذكرة',
    descEn: 'Serve your very first order at Arbish Bites.',
    descAr: 'قدّم أول طلب لك في أربش بايتس.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'utensils',
    frameClass: 'border-stone-400/40 bg-stone-700/25',
    iconClass: 'text-stone-200',
    titleClass: 'text-stone-100',
  },
  {
    id: 'counter-rookie',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 5,
    target: 5,
    creditReward: 40,
    nameEn: 'Counter Rookie',
    nameAr: 'مبتدئ الكاونتر',
    descEn: 'Serve your first 5 orders at Arbish Bites.',
    descAr: 'قدّم أول ٥ طلبات في أربش بايتس.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'utensils',
    frameClass: 'border-zinc-400/40 bg-zinc-700/25',
    iconClass: 'text-zinc-200',
    titleClass: 'text-zinc-100',
  },
  {
    id: 'fryer-apprentice',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 12,
    target: 12,
    creditReward: 60,
    nameEn: 'Fryer Apprentice',
    nameAr: 'متدرب القلاية',
    descEn: 'Serve 12 total orders with golden fries & crisp wings.',
    descAr: 'قدّم ١٢ طلباً بالبطاطس الذهبية والأجنحة المقرمشة.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'flame',
    frameClass: 'border-amber-300/40 bg-amber-600/15',
    iconClass: 'text-amber-200',
    titleClass: 'text-amber-100',
  },
  {
    id: 'rush-regular',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 25,
    target: 25,
    creditReward: 85,
    nameEn: 'Rush Regular',
    nameAr: 'نجم الزحام',
    descEn: 'Serve 25 total orders across walk-ins and delivery apps.',
    descAr: 'قدّم ٢٥ طلباً بين زبائن المطعم وتطبيقات التوصيل.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'award',
    frameClass: 'border-sky-400/45 bg-sky-500/15',
    iconClass: 'text-sky-300',
    titleClass: 'text-sky-200',
  },
  {
    id: 'sauce-alchemist',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 45,
    target: 45,
    creditReward: 110,
    nameEn: 'Sauce Alchemist',
    nameAr: 'صانع الصوص',
    descEn: 'Serve 45 total orders layered with signature Arbish sauces.',
    descAr: 'قدّم ٤٥ طلباً مع صوصات أربش المميزة.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'sparkles',
    frameClass: 'border-rose-400/45 bg-rose-500/15',
    iconClass: 'text-rose-300',
    titleClass: 'text-rose-200',
  },
  {
    id: 'grill-master',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 75,
    target: 75,
    creditReward: 150,
    nameEn: 'Grill Master',
    nameAr: 'سيد الشواية',
    descEn: 'Serve 75 total orders with precision flat-top timing.',
    descAr: 'قدّم ٧٥ طلباً بإتقان على الشواية.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'flame',
    frameClass: 'border-orange-400/50 bg-orange-500/15',
    iconClass: 'text-orange-300',
    titleClass: 'text-orange-200',
  },
  {
    id: 'app-courier-ace',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 110,
    target: 110,
    creditReward: 190,
    nameEn: 'App Courier Ace',
    nameAr: 'نجم التوصيل',
    descEn: 'Serve 110 total orders across Jahez, HungerStation & walk-ins.',
    descAr: 'قدّم ١١٠ طلبات عبر تطبيقات التوصيل والزبائن.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'zap',
    frameClass: 'border-cyan-400/45 bg-cyan-500/15',
    iconClass: 'text-cyan-300',
    titleClass: 'text-cyan-200',
  },
  {
    id: 'naseem-favorite',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 150,
    target: 150,
    creditReward: 240,
    nameEn: 'Naseem Favorite',
    nameAr: 'محبوب النسيم',
    descEn: 'Serve 150 total orders across Al-Naseem Square.',
    descAr: 'قدّم ١٥٠ طلباً في ساحة حي النسيم.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'star',
    frameClass: 'border-emerald-400/45 bg-emerald-500/15',
    iconClass: 'text-emerald-300',
    titleClass: 'text-emerald-200',
  },
  {
    id: 'twin-station-pro',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 220,
    target: 220,
    creditReward: 300,
    nameEn: 'Twin-Station Pro',
    nameAr: 'محترف المحطتين',
    descEn: 'Serve 220 total orders balancing front counter & hot kitchen.',
    descAr: 'قدّم ٢٢٠ طلباً بتوازن مثالي بين الكاونتر والمطبخ.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'shield',
    frameClass: 'border-indigo-400/45 bg-indigo-500/15',
    iconClass: 'text-indigo-300',
    titleClass: 'text-indigo-200',
  },
  {
    id: 'late-night-legend',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 300,
    target: 300,
    creditReward: 375,
    nameEn: 'Late Night Legend',
    nameAr: 'أسطورة آخر الليل',
    descEn: 'Serve 300 total orders through the 3:00 AM Makkah rush.',
    descAr: 'قدّم ٣٠٠ طلب خلال ذروة مكة حتى ٣:٠٠ صباحاً.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'moon',
    frameClass: 'border-amber-400/55 bg-amber-500/15',
    iconClass: 'text-amber-300',
    titleClass: 'text-amber-200',
  },
  {
    id: 'velvet-lounge-captain',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 450,
    target: 450,
    creditReward: 460,
    nameEn: 'Velvet Lounge Captain',
    nameAr: 'قائد صالة فيلفت',
    descEn: 'Serve 450 total orders keeping upstairs & patio diners happy.',
    descAr: 'قدّم ٤٥٠ طلباً لإسعاد ضيوف الصالة والجلسات الخارجية.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'coffee',
    frameClass: 'border-purple-400/50 bg-purple-500/15',
    iconClass: 'text-purple-300',
    titleClass: 'text-purple-200',
  },
  {
    id: 'arbish-grandmaster',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 600,
    target: 600,
    creditReward: 550,
    nameEn: 'Arbish Grandmaster',
    nameAr: 'كبير أربش',
    descEn: 'Serve 600 total orders to cement Makkah culinary mastery.',
    descAr: 'قدّم ٦٠٠ طلب لتحقق القمة في مطبخ أربش.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'crown',
    frameClass: 'border-yellow-300/60 bg-yellow-500/20',
    iconClass: 'text-yellow-300',
    titleClass: 'text-yellow-200',
  },
  {
    id: 'makkah-plaza-icon',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 850,
    target: 850,
    creditReward: 650,
    nameEn: 'Makkah Plaza Icon',
    nameAr: 'أيقونة ساحة مكة',
    descEn: 'Serve 850 total orders as the star chef of the whole plaza.',
    descAr: 'قدّم ٨٥٠ طلباً لتصبح نجم الطهاة في الساحة.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'gem',
    frameClass: 'border-teal-400/55 bg-teal-500/15',
    iconClass: 'text-teal-300',
    titleClass: 'text-teal-200',
  },
  {
    id: 'boulevard-tycoon',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 1200,
    target: 1200,
    creditReward: 750,
    nameEn: 'Boulevard Tycoon',
    nameAr: 'قطب البوليفارد',
    descEn: 'Serve 1,200 total orders running the busiest line in town.',
    descAr: 'قدّم ١٢٠٠ طلب في أكثر خطوط المطبخ ازدحاماً.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'trophy',
    frameClass: 'border-amber-300/60 bg-amber-500/20',
    iconClass: 'text-amber-300',
    titleClass: 'text-amber-200',
  },
  {
    id: 'midnight-sovereign',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 1750,
    target: 1750,
    creditReward: 850,
    nameEn: 'Midnight Sovereign',
    nameAr: 'سلطان منتصف الليل',
    descEn: 'Serve 1,750 total orders dominating every late-night surge.',
    descAr: 'قدّم ١٧٥٠ طلباً وسيطر على كل ذروة ليلية.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'moon',
    frameClass: 'border-violet-400/60 bg-violet-500/20',
    iconClass: 'text-violet-300',
    titleClass: 'text-violet-200',
  },
  {
    id: 'royal-chef-supreme',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 2500,
    target: 2500,
    creditReward: 1000,
    nameEn: 'Royal Chef Supreme',
    nameAr: 'الشيف الملكي',
    descEn: 'Serve 2,500 total orders with unmatched hospitality.',
    descAr: 'قدّم ٢٥٠٠ طلب بضيافة وإتقان لا مثيل لهما.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'crown',
    frameClass: 'border-rose-400/60 bg-rose-500/20',
    iconClass: 'text-rose-300',
    titleClass: 'text-rose-200',
  },
  {
    id: 'immortal-flame',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 4000,
    target: 4000,
    creditReward: 1250,
    nameEn: 'Immortal Flame',
    nameAr: 'الشعلة الخالدة',
    descEn: 'Serve 4,000 total orders — the flat-top grill never cools.',
    descAr: 'قدّم ٤٠٠٠ طلب — شواية أربش لا تنطفئ أبداً.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'rocket',
    frameClass: 'border-orange-400/65 bg-orange-500/25',
    iconClass: 'text-orange-300',
    titleClass: 'text-orange-200',
  },
  {
    id: 'eternal-arbish-mythic',
    category: 'milestone',
    metric: 'orders',
    requiredOrders: 6000,
    target: 6000,
    creditReward: 1500,
    nameEn: 'Eternal Arbish Mythic',
    nameAr: 'أسطورة أربش الأبدية',
    descEn: 'Serve 6,000 total orders to etch your name into Arbish history.',
    descAr: 'قدّم ٦٠٠٠ طلب لتُخلّد اسمك في تاريخ أربش بايتس.',
    unitEn: 'orders',
    unitAr: 'طلب',
    icon: 'gem',
    frameClass: 'border-cyan-300/70 bg-cyan-500/25',
    iconClass: 'text-cyan-200',
    titleClass: 'text-cyan-100',
  },

  // =========================================================================
  // 12 SPECIALTY ACHIEVEMENT BADGES
  // =========================================================================
  {
    id: 'burger-specialist',
    category: 'specialty',
    metric: 'burgers',
    requiredOrders: 0,
    target: 50,
    creditReward: 120,
    nameEn: 'Smash Specialist',
    nameAr: 'خبير السماش',
    descEn: 'Serve 50 signature burgers and smash meals.',
    descAr: 'قدّم ٥٠ وجبة وبرجر سماش مميز.',
    unitEn: 'burgers',
    unitAr: 'برجر',
    icon: 'utensils',
    frameClass: 'border-red-400/50 bg-red-500/15',
    iconClass: 'text-red-300',
    titleClass: 'text-red-200',
  },
  {
    id: 'patty-architect',
    category: 'specialty',
    metric: 'burgers',
    requiredOrders: 0,
    target: 250,
    creditReward: 320,
    nameEn: 'Patty Architect',
    nameAr: 'مهندس البرجر',
    descEn: 'Serve 250 burgers across classic, double & truffle stacks.',
    descAr: 'قدّم ٢٥٠ برجر بين الكلاسيك والدبل والترفل.',
    unitEn: 'burgers',
    unitAr: 'برجر',
    icon: 'flame',
    frameClass: 'border-rose-400/55 bg-rose-500/20',
    iconClass: 'text-rose-300',
    titleClass: 'text-rose-200',
  },
  {
    id: 'streak-spark',
    category: 'specialty',
    metric: 'streak',
    requiredOrders: 0,
    target: 10,
    creditReward: 100,
    nameEn: 'Hot Hand 10x',
    nameAr: 'سلسلة ١٠x النارية',
    descEn: 'Reach a 10x consecutive perfect-order streak.',
    descAr: 'حقق سلسلة من ١٠ طلبات مثالية متتالية.',
    unitEn: 'streak',
    unitAr: 'سلسلة',
    icon: 'zap',
    frameClass: 'border-amber-400/50 bg-amber-500/15',
    iconClass: 'text-amber-300',
    titleClass: 'text-amber-200',
  },
  {
    id: 'streak-inferno',
    category: 'specialty',
    metric: 'streak',
    requiredOrders: 0,
    target: 25,
    creditReward: 260,
    nameEn: 'Unstoppable Flow 25x',
    nameAr: 'تدفق ٢٥x لا يتوقف',
    descEn: 'Reach a blazing 25x consecutive combo streak.',
    descAr: 'حقق سلسلة متتالية مذهلة تصل إلى ٢٥x.',
    unitEn: 'streak',
    unitAr: 'سلسلة',
    icon: 'sparkles',
    frameClass: 'border-orange-400/60 bg-orange-500/20',
    iconClass: 'text-orange-300',
    titleClass: 'text-orange-200',
  },
  {
    id: 'riyal-rainmaker',
    category: 'specialty',
    metric: 'money',
    requiredOrders: 0,
    target: 5000,
    creditReward: 200,
    nameEn: 'Riyal Rainmaker',
    nameAr: 'صانع الريالات',
    descEn: 'Earn 5,000 SAR in lifetime kitchen revenue & tips.',
    descAr: 'اجمع ٥٬٠٠٠ ر.س من أرباح المطبخ والإكراميات.',
    unitEn: 'SAR',
    unitAr: 'ر.س',
    icon: 'coins',
    frameClass: 'border-emerald-400/50 bg-emerald-500/15',
    iconClass: 'text-emerald-300',
    titleClass: 'text-emerald-200',
  },
  {
    id: 'naseem-mogul',
    category: 'specialty',
    metric: 'money',
    requiredOrders: 0,
    target: 25000,
    creditReward: 480,
    nameEn: 'Naseem Mogul',
    nameAr: 'قطب النسيم المالي',
    descEn: 'Earn 25,000 SAR in total career earnings at Arbish Bites.',
    descAr: 'اجمع ٢٥٬٠٠٠ ر.س في إجمالي أرباح مسيرتك.',
    unitEn: 'SAR',
    unitAr: 'ر.س',
    icon: 'gem',
    frameClass: 'border-emerald-300/60 bg-emerald-500/20',
    iconClass: 'text-emerald-200',
    titleClass: 'text-emerald-100',
  },
  {
    id: 'golden-register',
    category: 'specialty',
    metric: 'bestShiftMoney',
    requiredOrders: 0,
    target: 1500,
    creditReward: 220,
    nameEn: 'Golden Register',
    nameAr: 'الصندوق الذهبي',
    descEn: 'Reach 1,500 SAR register balance during a single shift.',
    descAr: 'اوصل رصيد الصندوق إلى ١٬٥٠٠ ر.س في وردية واحدة.',
    unitEn: 'SAR',
    unitAr: 'ر.س',
    icon: 'crown',
    frameClass: 'border-yellow-400/55 bg-yellow-500/15',
    iconClass: 'text-yellow-300',
    titleClass: 'text-yellow-200',
  },
  {
    id: 'dedicated-crew',
    category: 'specialty',
    metric: 'shifts',
    requiredOrders: 0,
    target: 10,
    creditReward: 250,
    nameEn: 'Dedicated Crew',
    nameAr: 'طاقم مخلص',
    descEn: 'Complete 10 full shifts from opening prep to closing.',
    descAr: 'أكمل ١٠ ورديات كاملة من التحضير حتى الإغلاق.',
    unitEn: 'shifts',
    unitAr: 'وردية',
    icon: 'shield',
    frameClass: 'border-sky-400/50 bg-sky-500/15',
    iconClass: 'text-sky-300',
    titleClass: 'text-sky-200',
  },
  {
    id: 'shift-veteran',
    category: 'specialty',
    metric: 'shifts',
    requiredOrders: 0,
    target: 30,
    creditReward: 550,
    nameEn: 'Iron Shift Veteran',
    nameAr: 'مخضرم الورديات',
    descEn: 'Complete 30 shifts with steady discipline and speed.',
    descAr: 'أكمل ٣٠ وردية بانضباط وسرعة عالية.',
    unitEn: 'shifts',
    unitAr: 'وردية',
    icon: 'medal',
    frameClass: 'border-indigo-400/55 bg-indigo-500/20',
    iconClass: 'text-indigo-300',
    titleClass: 'text-indigo-200',
  },
  {
    id: 'quarter-century-shift',
    category: 'specialty',
    metric: 'highestShift',
    requiredOrders: 0,
    target: 25,
    creditReward: 500,
    nameEn: 'Shift 25 Pioneer',
    nameAr: 'رائد الوردية ٢٥',
    descEn: 'Unlock and reach Shift #25 in standard progression.',
    descAr: 'افتح واصل إلى الوردية رقم ٢٥ في التقدم العادي.',
    unitEn: 'shift',
    unitAr: 'وردية',
    icon: 'rocket',
    frameClass: 'border-violet-400/55 bg-violet-500/20',
    iconClass: 'text-violet-300',
    titleClass: 'text-violet-200',
  },
  {
    id: 'challenge-crusher',
    category: 'specialty',
    metric: 'challenges',
    requiredOrders: 0,
    target: 15,
    creditReward: 300,
    nameEn: 'Rush Crusher',
    nameAr: 'قاهر التحديات',
    descEn: 'Complete 15 Daily Rush Challenges for bonus payouts.',
    descAr: 'أنجز ١٥ تحدياً يومياً للحصول على مكافآت إضافية.',
    unitEn: 'challenges',
    unitAr: 'تحدي',
    icon: 'target',
    frameClass: 'border-fuchsia-400/55 bg-fuchsia-500/20',
    iconClass: 'text-fuchsia-300',
    titleClass: 'text-fuchsia-200',
  },
  {
    id: 'seven-day-regular',
    category: 'specialty',
    metric: 'dailyStreak',
    requiredOrders: 0,
    target: 7,
    creditReward: 400,
    nameEn: '7-Day Regular',
    nameAr: 'بطل ٧ أيام متتالية',
    descEn: 'Play and serve orders 7 consecutive days in a row.',
    descAr: 'العب وقدّم الطلبات لمدة ٧ أيام متتالية.',
    unitEn: 'days',
    unitAr: 'أيام',
    icon: 'trophy',
    frameClass: 'border-amber-400/60 bg-amber-500/20',
    iconClass: 'text-amber-300',
    titleClass: 'text-amber-200',
  },
  {
    id: 'spotless-sweep',
    category: 'specialty',
    metric: 'cleanups',
    requiredOrders: 0,
    target: 5,
    creditReward: 40,
    nameEn: 'First Sweep',
    nameAr: 'أول تنظيف',
    descEn: 'Clean 5 customer footprints, dust marks, or leftover food trays.',
    descAr: 'نظّف ٥ آثار أقدام أو غبار أو صواني طعام متبقية.',
    unitEn: 'cleanups',
    unitAr: 'تنظيف',
    icon: 'sparkles',
    frameClass: 'border-teal-400/50 bg-teal-500/15',
    iconClass: 'text-teal-300',
    titleClass: 'text-teal-200',
  },
  {
    id: 'footprint-tracker',
    category: 'specialty',
    metric: 'cleanups',
    requiredOrders: 0,
    target: 20,
    creditReward: 100,
    nameEn: 'Footprint Sweeper',
    nameAr: 'كناس الآثار',
    descEn: 'Sweep 20 dusty footprints and dining leftovers across Arbish Bites.',
    descAr: 'نظّف ٢٠ أثر قدم وغبار وبقايا طعام في أربش بايتس.',
    unitEn: 'cleanups',
    unitAr: 'تنظيف',
    icon: 'footprints',
    frameClass: 'border-cyan-400/50 bg-cyan-500/15',
    iconClass: 'text-cyan-300',
    titleClass: 'text-cyan-200',
  },
  {
    id: 'dining-room-keeper',
    category: 'specialty',
    metric: 'cleanups',
    requiredOrders: 0,
    target: 60,
    creditReward: 240,
    nameEn: 'Dining Room Keeper',
    nameAr: 'حارس نظافة الصالة',
    descEn: 'Clean 60 eaten trays, footprints, and dust trails to keep tables spotless.',
    descAr: 'نظّف ٦٠ صينية متبقية وآثار أقدام وغبار لإبقاء الصالة لامعة.',
    unitEn: 'cleanups',
    unitAr: 'تنظيف',
    icon: 'shield',
    frameClass: 'border-emerald-400/55 bg-emerald-500/20',
    iconClass: 'text-emerald-300',
    titleClass: 'text-emerald-200',
  },
  {
    id: 'hygiene-grandmaster',
    category: 'specialty',
    metric: 'cleanups',
    requiredOrders: 0,
    target: 150,
    creditReward: 500,
    nameEn: 'Hygiene Grandmaster',
    nameAr: 'أسطورة النظافة',
    descEn: 'Complete 150 cleanups — the cleanest burger joint in Al-Naseem.',
    descAr: 'أنجز ١٥٠ عملية تنظيف لتصبح أنظف مطعم في حي النسيم.',
    unitEn: 'cleanups',
    unitAr: 'تنظيف',
    icon: 'crown',
    frameClass: 'border-lime-300/60 bg-lime-500/20',
    iconClass: 'text-lime-200',
    titleClass: 'text-lime-100',
  },
  {
    id: 'solo-burger-100',
    category: 'specialty',
    metric: 'bestSoloBurgers',
    requiredOrders: 0,
    target: 100,
    creditReward: 250,
    nameEn: 'Solo Burger Century (15% Coupon)',
    nameAr: 'مئوية البرجر الفردي (كوبون ١٥٪)',
    descEn:
      'Serve 100 burgers in a single solo game to unlock the foldable 15% OFF Arbish Bites burger coupon card!',
    descAr:
      'قدّم ١٠٠ برجر في لعبة فردية واحدة لفتح بطاقة كوبون أربش بايتس القابلة للطي بخصم ١٥٪!',
    unitEn: 'solo burgers',
    unitAr: 'برجر فردي',
    icon: 'trophy',
    frameClass: 'border-rose-400/65 bg-rose-600/25',
    iconClass: 'text-amber-300',
    titleClass: 'text-rose-100',
  },
] as const;

export function getBadgeMetricValue(
  badge: CareerBadgeDef,
  statsOrOrders: number | Partial<CareerStats>
): number {
  if (typeof statsOrOrders === 'number') {
    return badge.metric === 'orders' ? statsOrOrders : 0;
  }
  switch (badge.metric) {
    case 'orders':
      return Math.max(0, Math.round(statsOrOrders.totalOrdersServed ?? 0));
    case 'burgers':
      return Math.max(0, Math.round(statsOrOrders.totalBurgersServed ?? 0));
    case 'cleanups':
      return Math.max(0, Math.round(statsOrOrders.totalCleanups ?? 0));
    case 'streak':
      return Math.max(0, Math.round(statsOrOrders.highestStreak ?? 0));
    case 'money':
      return Math.max(0, Math.floor(statsOrOrders.totalMoneyEarned ?? 0));
    case 'bestShiftMoney':
      return Math.max(0, Math.floor(statsOrOrders.highestShiftScore ?? 0));
    case 'shifts':
      return Math.max(0, Math.round(statsOrOrders.shiftsCompleted ?? 0));
    case 'highestShift':
      return Math.max(1, Math.round(statsOrOrders.highestShiftReached ?? 1));
    case 'challenges':
      return Math.max(0, Math.round(statsOrOrders.challengesCompleted ?? 0));
    case 'dailyStreak':
      return Math.max(
        0,
        Math.round(
          Math.max(statsOrOrders.dailyStreak ?? 0, statsOrOrders.bestDailyStreak ?? 0)
        )
      );
    case 'bestSoloBurgers':
      return Math.max(0, Math.round(statsOrOrders.bestSoloBurgersInOneGame ?? 0));
    default:
      return 0;
  }
}

export function isBadgeUnlocked(
  badge: CareerBadgeDef,
  statsOrOrders: number | Partial<CareerStats>,
  unlockedList?: CareerBadgeId[]
): boolean {
  const effectiveUnlocked =
    unlockedList ?? (typeof statsOrOrders === 'object' ? statsOrOrders.unlockedBadges : undefined);
  if (effectiveUnlocked && effectiveUnlocked.includes(badge.id)) {
    return true;
  }
  return getBadgeMetricValue(badge, statsOrOrders) >= badge.target;
}

export function getBadgeProgress(
  badge: CareerBadgeDef,
  stats: Partial<CareerStats>
): { current: number; target: number; pct: number; remaining: number; unlocked: boolean } {
  const unlocked = isBadgeUnlocked(badge, stats);
  const raw = getBadgeMetricValue(badge, stats);
  const current = unlocked ? badge.target : Math.min(badge.target, raw);
  const pct = unlocked ? 100 : Math.min(100, Math.round((raw / Math.max(1, badge.target)) * 100));
  const remaining = unlocked ? 0 : Math.max(0, badge.target - raw);
  return { current, target: badge.target, pct, remaining, unlocked };
}

export function syncBadgesForCareer(
  stats: Partial<CareerStats>,
  existing?: unknown
): CareerBadgeId[] {
  const validIds = new Set<CareerBadgeId>(CAREER_BADGES.map((b) => b.id));
  const merged = new Set<CareerBadgeId>();
  const sourceList = Array.isArray(existing)
    ? existing
    : Array.isArray(stats.unlockedBadges)
      ? stats.unlockedBadges
      : [];

  for (const item of sourceList) {
    if (typeof item === 'string' && validIds.has(item as CareerBadgeId)) {
      merged.add(item as CareerBadgeId);
    }
  }
  for (const badge of CAREER_BADGES) {
    if (getBadgeMetricValue(badge, stats) >= badge.target) {
      merged.add(badge.id);
    }
  }
  return CAREER_BADGES.filter((b) => merged.has(b.id)).map((b) => b.id);
}

export function syncBadgesForOrders(
  totalOrdersServed: number,
  existing?: unknown
): CareerBadgeId[] {
  return syncBadgesForCareer({ totalOrdersServed }, existing);
}

export function getHighestUnlockedBadge(
  statsOrOrders: number | Partial<CareerStats>,
  unlockedList?: CareerBadgeId[]
): CareerBadgeDef | null {
  let highestMilestone: CareerBadgeDef | null = null;
  let highestAny: CareerBadgeDef | null = null;
  for (const badge of CAREER_BADGES) {
    if (isBadgeUnlocked(badge, statsOrOrders, unlockedList)) {
      highestAny = badge;
      if (badge.category === 'milestone') {
        highestMilestone = badge;
      }
    }
  }
  return highestMilestone ?? highestAny;
}

export function getNextMilestoneBadge(
  statsOrOrders: number | Partial<CareerStats>,
  unlockedList?: CareerBadgeId[]
): CareerBadgeDef | null {
  return (
    CAREER_BADGES.find(
      (b) =>
        b.category === 'milestone' && !isBadgeUnlocked(b, statsOrOrders, unlockedList)
    ) ??
    CAREER_BADGES.find((b) => !isBadgeUnlocked(b, statsOrOrders, unlockedList)) ??
    null
  );
}

export function calculateShiftCompletionCredits(
  shiftNumber: number,
  totalShiftsCompleted: number,
  shiftOrdersServed: number
): {
  baseCredits: number;
  milestoneBonus: number;
  milestoneLabelEn: string | null;
  milestoneLabelAr: string | null;
  totalCredits: number;
} {
  const baseCredits = Math.max(
    15,
    Math.round(15 + shiftOrdersServed * 2 + Math.min(40, shiftNumber * 2))
  );
  let milestoneBonus = 0;
  let milestoneLabelEn: string | null = null;
  let milestoneLabelAr: string | null = null;

  if (totalShiftsCompleted === 1) {
    milestoneBonus = 50;
    milestoneLabelEn = 'First Shift Completed';
    milestoneLabelAr = 'إنجاز أول وردية';
  } else if (totalShiftsCompleted === 3) {
    milestoneBonus = 75;
    milestoneLabelEn = '3 Shifts Completed';
    milestoneLabelAr = 'إنجاز ٣ ورديات';
  } else if (totalShiftsCompleted > 0 && totalShiftsCompleted % 50 === 0) {
    milestoneBonus = 1000;
    milestoneLabelEn = `${totalShiftsCompleted} Shifts Milestone`;
    milestoneLabelAr = `إنجاز ${totalShiftsCompleted} وردية`;
  } else if (totalShiftsCompleted > 0 && totalShiftsCompleted % 25 === 0) {
    milestoneBonus = 500;
    milestoneLabelEn = `${totalShiftsCompleted} Shifts Milestone`;
    milestoneLabelAr = `إنجاز ${totalShiftsCompleted} وردية`;
  } else if (totalShiftsCompleted > 0 && totalShiftsCompleted % 10 === 0) {
    milestoneBonus = 250;
    milestoneLabelEn = `${totalShiftsCompleted} Shifts Milestone`;
    milestoneLabelAr = `إنجاز ${totalShiftsCompleted} وردية`;
  } else if (totalShiftsCompleted > 0 && totalShiftsCompleted % 5 === 0) {
    milestoneBonus = 120;
    milestoneLabelEn = `${totalShiftsCompleted} Shifts Milestone`;
    milestoneLabelAr = `إنجاز ${totalShiftsCompleted} وردية`;
  }

  return {
    baseCredits,
    milestoneBonus,
    milestoneLabelEn,
    milestoneLabelAr,
    totalCredits: baseCredits + milestoneBonus,
  };
}

export interface CreditPerkDef {
  id: CreditPerkId;
  cost: number;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
}

export const CREDIT_PERKS: readonly CreditPerkDef[] = [
  {
    id: 'cash-500',
    cost: 100,
    titleEn: '+500 SAR Register Boost',
    titleAr: '+٥٠٠ ر.س تعزيز للصندوق',
    descEn: 'Add 500 SAR directly to your active shift register.',
    descAr: 'أضف ٥٠٠ ر.س مباشرة إلى رصيد الوردية الحالية.',
  },
  {
    id: 'max-stock',
    cost: 150,
    titleEn: 'Full 99x Pantry Restock',
    titleAr: 'تعبئة المخزون ٩٩x',
    descEn: 'Refill all 9 kitchen ingredients to 99 packs immediately.',
    descAr: 'تعبئة جميع مكونات المطبخ التسعة إلى ٩٩ عبوة فوراً.',
  },
  {
    id: 'double-pay',
    cost: 300,
    titleEn: '2x Order Payouts',
    titleAr: 'مضاعفة أرباح الطلبات ٢x',
    descEn: 'Double all walk-in & delivery payouts for this session.',
    descAr: 'ضاعف أرباح جميع الطلبات المحلية والتوصيل.',
  },
  {
    id: 'hire-saud',
    cost: 450,
    titleEn: 'Recruit VIP Chef Saud',
    titleAr: 'توظيف الشيف الملكي سعود',
    descEn: 'Deploy Golden Chef Saud (1.5x payouts + auto-kitchen).',
    descAr: 'استدعِ الشيف سعود الذهبي (١.٥x أرباح + مساعدة شاملة).',
  },
  {
    id: 'skip-shift',
    cost: 600,
    titleEn: 'Unlock +1 Shift Tier',
    titleAr: 'فتح وردية أعلى +١',
    descEn: 'Permanently unlock the next highest career shift level.',
    descAr: 'افتح مستوى الوردية التالي بشكل دائم في مسيرتك.',
  },
] as const;

export const COUPON_CREDIT_MILESTONE = 10_000;
export const COUPON_DISCOUNT_RATE = 0.15;
export const CREDIT_PACK_AMOUNT = 100;
export const CREDIT_PACK_SAR_COST = 10_000;

export function generateCoupon25Code(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `ARB15-${suffix}`;
}

export interface CouponMilestoneProgress {
  couponsAvailable: number;
  latestCode: string | null;
  tiersClaimed: number;
  nextMilestoneCredits: number;
  currentIntoTier: number;
  remainingCredits: number;
  pct: number;
}

export function getCouponMilestoneProgress(stats: CareerStats): CouponMilestoneProgress {
  const credits = Math.max(0, stats.credits ?? 0);
  const couponsAvailable = Math.max(0, Math.round(stats.coupons25 ?? 0));
  const codes = Array.isArray(stats.coupon25Codes) ? stats.coupon25Codes : [];
  const latestCode = codes.length > 0 ? codes[codes.length - 1] : null;
  const tiersClaimed = Math.max(
    0,
    Math.round(stats.coupon10kTiersClaimed ?? Math.floor(credits / COUPON_CREDIT_MILESTONE))
  );
  const nextMilestoneCredits = (tiersClaimed + 1) * COUPON_CREDIT_MILESTONE;
  const prevMilestoneCredits = tiersClaimed * COUPON_CREDIT_MILESTONE;
  const currentIntoTier = Math.max(0, credits - prevMilestoneCredits);
  const remainingCredits = Math.max(0, nextMilestoneCredits - credits);
  const pct = Math.max(
    0,
    Math.min(100, Math.round((currentIntoTier / COUPON_CREDIT_MILESTONE) * 100))
  );
  return {
    couponsAvailable,
    latestCode,
    tiersClaimed,
    nextMilestoneCredits,
    currentIntoTier,
    remainingCredits,
    pct,
  };
}


