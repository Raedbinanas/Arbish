import { soundEngine } from './audio';
import { getCachedTranslation, translatePhrasesBatch } from './domTranslator';
import { getLanguageSpeechLocale, SupportedLanguageCode } from './languages';

export type CustomerSpeechMood = 'order' | 'happy' | 'eating' | 'impatient' | 'angry';

const LAST_SPEAK_COOLDOWN_MS = 2400;
let lastSpokenAtMs = 0;

export function buildCustomerOrderPhrase(
  itemName: string,
  lang: SupportedLanguageCode,
  opts?: { isKid?: boolean; isVip?: boolean; isBusinessman?: boolean }
): string {
  if (lang === 'ar') {
    if (opts?.isBusinessman) return 'أهلاً! نحتاج ١٠ وجبات أطفال لو سمحت!';
    if (opts?.isVip) return `مرحباً، أريد ${itemName} من فضلك.`;
    if (opts?.isKid) return `مرحباً! أريد ${itemName} لو سمحت!`;
    return `السلام عليكم! واحد ${itemName} من فضلك.`;
  }
  const raw = opts?.isBusinessman
    ? 'Hello! We need 10 Kids Meals, please!'
    : opts?.isVip
      ? `Good day, one ${itemName}, please.`
      : opts?.isKid
        ? `Hi! Can I have ${itemName}, please!`
        : `Hi there! One ${itemName}, please.`;
  return getCachedTranslation(lang, raw) ?? raw;
}

export function buildCustomerPhrase(
  mood: Exclude<CustomerSpeechMood, 'order'>,
  lang: SupportedLanguageCode,
  seed: number,
  opts?: { isKid?: boolean; isVip?: boolean; isWrongDish?: boolean }
): string {
  if (lang === 'ar') {
    if (mood === 'happy') {
      const pool = opts?.isKid
        ? ['يمي! شكراً جزيلاً!', 'أحب هذا كثيراً!', 'رائع! خمس نجوم!']
        : opts?.isVip
          ? ['خدمة ممتازة! خمس نجوم!', 'شكراً، طعام رائع وسريع!', 'أحسنت يا شيف!']
          : ['شكراً لك! لذيذ جداً!', 'أفضل برجر في مكة!', 'خدمة سريعة، خمس نجوم!'];
      return pool[Math.abs(seed) % pool.length];
    }
    if (mood === 'eating') {
      const pool = ['اممم، مقرمش وساخن!', 'الصوص لذيذ جداً!', 'طعم رائع فعلاً!'];
      return pool[Math.abs(seed) % pool.length];
    }
    if (mood === 'impatient') {
      const pool = ['لو سمحت، هل طلبي جاهز؟', 'أنتظر منذ فترة...', 'كم بقي من الوقت؟'];
      return pool[Math.abs(seed) % pool.length];
    }
    if (opts?.isWrongDish) {
      return 'عفواً، هذا ليس الطلب الذي طلبته!';
    }
    return 'الانتظار طويل جداً! سأغادر الآن!';
  }

  const enPool =
    mood === 'happy'
      ? opts?.isKid
        ? ['Yay! Thank you so much!', 'So yummy! Five stars!', 'Awesome burger, thank you!']
        : opts?.isVip
          ? ['Five-star service! Bravo!', 'Superb quality and fast!', 'Best kitchen in Makkah!']
          : ['Delicious! Thank you so much!', 'Best burger in Makkah!', 'Fast service, five stars!']
      : mood === 'eating'
        ? ['Mmm, so crispy and hot!', 'Love this signature sauce!', 'Fresh off the grill!']
        : mood === 'impatient'
          ? ['Excuse me, is my order ready?', 'Waiting a bit long here...', 'How much longer, chef?']
          : opts?.isWrongDish
            ? ["Sorry, that's not what I ordered!"]
            : ["Way too slow! I'm leaving!"];

  const chosen = enPool[Math.abs(seed) % enPool.length];
  return getCachedTranslation(lang, chosen) ?? chosen;
}

const PREWARMED_PHRASES = [
  'Delicious! Thank you so much!',
  'Best burger in Makkah!',
  'Fast service, five stars!',
  'Five-star service! Bravo!',
  'Yay! Thank you so much!',
  'Mmm, so crispy and hot!',
  'Excuse me, is my order ready?',
  'Waiting a bit long here...',
  "Sorry, that's not what I ordered!",
  "Way too slow! I'm leaving!",
  'Hello! We need 10 Kids Meals, please!',
  'Thank you! Heading upstairs!',
];

export function prewarmCustomerPhrases(lang: SupportedLanguageCode): void {
  if (lang === 'en' || lang === 'ar') return;
  void translatePhrasesBatch(lang, PREWARMED_PHRASES);
}

let cachedVoices: SpeechSynthesisVoice[] = [];
function getVoicesSafe(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) cachedVoices = list;
  } catch {
    // ignore speechSynthesis access errors
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      getVoicesSafe();
    });
  } catch {
    // ignore
  }
}

export function speakCustomerUtterance(
  _text: string,
  _lang: SupportedLanguageCode,
  _opts?: {
    isKid?: boolean;
    isVip?: boolean;
    isBusinessman?: boolean;
    mood?: CustomerSpeechMood;
    priority?: boolean;
    seed?: number;
    enabled?: boolean;
  }
): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speech synthesis errors in restricted iframe/headless contexts
    }
  }
}
