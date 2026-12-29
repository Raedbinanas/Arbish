export type LanguageRegion =
  | 'Middle East & Africa'
  | 'Europe'
  | 'Asia'
  | 'Americas & Pacific'
  | 'Global & Classical';

export interface LanguageMeta {
  code: string;
  name: string;
  nativeName: string;
  short: string;
  speechLocale: string;
  rtl?: boolean;
  region: LanguageRegion;
}

export const SUPPORTED_LANGUAGES = [
  // Primary & Middle East / Africa
  { code: 'en', name: 'English', nativeName: 'English', short: 'EN', speechLocale: 'en-US', region: 'Global & Classical' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', short: 'AR', speechLocale: 'ar-SA', rtl: true, region: 'Middle East & Africa' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', short: 'UR', speechLocale: 'ur-PK', rtl: true, region: 'Middle East & Africa' },
  { code: 'fa', name: 'Persian', nativeName: 'فارسی', short: 'FA', speechLocale: 'fa-IR', rtl: true, region: 'Middle East & Africa' },
  { code: 'ps', name: 'Pashto', nativeName: 'پښتو', short: 'PS', speechLocale: 'ps-AF', rtl: true, region: 'Middle East & Africa' },
  { code: 'ku', name: 'Kurdish (Sorani)', nativeName: 'کوردی', short: 'KU', speechLocale: 'ckb-IQ', rtl: true, region: 'Middle East & Africa' },
  { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي', short: 'SD', speechLocale: 'sd-PK', rtl: true, region: 'Asia' },
  { code: 'ug', name: 'Uyghur', nativeName: 'ئۇيغۇرچە', short: 'UG', speechLocale: 'ug-CN', rtl: true, region: 'Asia' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית', short: 'HE', speechLocale: 'he-IL', rtl: true, region: 'Middle East & Africa' },
  { code: 'yi', name: 'Yiddish', nativeName: 'ייִדיש', short: 'YI', speechLocale: 'yi', rtl: true, region: 'Europe' },
  { code: 'dv', name: 'Dhivehi', nativeName: 'ދިވެހި', short: 'DV', speechLocale: 'dv-MV', rtl: true, region: 'Asia' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', short: 'TR', speechLocale: 'tr-TR', region: 'Middle East & Africa' },
  { code: 'az', name: 'Azerbaijani', nativeName: 'Azərbaycanca', short: 'AZ', speechLocale: 'az-AZ', region: 'Middle East & Africa' },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', short: 'SW', speechLocale: 'sw-KE', region: 'Middle East & Africa' },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', short: 'AM', speechLocale: 'am-ET', region: 'Middle East & Africa' },
  { code: 'ti', name: 'Tigrinya', nativeName: 'ትግርኛ', short: 'TI', speechLocale: 'ti-ET', region: 'Middle East & Africa' },
  { code: 'om', name: 'Oromo', nativeName: 'Afaan Oromoo', short: 'OM', speechLocale: 'om-ET', region: 'Middle East & Africa' },
  { code: 'so', name: 'Somali', nativeName: 'Soomaali', short: 'SO', speechLocale: 'so-SO', region: 'Middle East & Africa' },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa', short: 'HA', speechLocale: 'ha-NG', region: 'Middle East & Africa' },
  { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá', short: 'YO', speechLocale: 'yo-NG', region: 'Middle East & Africa' },
  { code: 'ig', name: 'Igbo', nativeName: 'Igbo', short: 'IG', speechLocale: 'ig-NG', region: 'Middle East & Africa' },
  { code: 'zu', name: 'Zulu', nativeName: 'isiZulu', short: 'ZU', speechLocale: 'zu-ZA', region: 'Middle East & Africa' },
  { code: 'xh', name: 'Xhosa', nativeName: 'isiXhosa', short: 'XH', speechLocale: 'xh-ZA', region: 'Middle East & Africa' },
  { code: 'af', name: 'Afrikaans', nativeName: 'Afrikaans', short: 'AF', speechLocale: 'af-ZA', region: 'Middle East & Africa' },
  { code: 'sn', name: 'Shona', nativeName: 'chiShona', short: 'SN', speechLocale: 'sn-ZW', region: 'Middle East & Africa' },
  { code: 'rw', name: 'Kinyarwanda', nativeName: 'Kinyarwanda', short: 'RW', speechLocale: 'rw-RW', region: 'Middle East & Africa' },
  { code: 'ny', name: 'Chichewa', nativeName: 'Chichewa', short: 'NY', speechLocale: 'ny-MW', region: 'Middle East & Africa' },
  { code: 'mg', name: 'Malagasy', nativeName: 'Malagasy', short: 'MG', speechLocale: 'mg-MG', region: 'Middle East & Africa' },
  { code: 'ln', name: 'Lingala', nativeName: 'Lingála', short: 'LN', speechLocale: 'ln-CD', region: 'Middle East & Africa' },
  { code: 'lg', name: 'Luganda', nativeName: 'Luganda', short: 'LG', speechLocale: 'lg-UG', region: 'Middle East & Africa' },
  { code: 'wo', name: 'Wolof', nativeName: 'Wolof', short: 'WO', speechLocale: 'wo-SN', region: 'Middle East & Africa' },
  { code: 'st', name: 'Sesotho', nativeName: 'Sesotho', short: 'ST', speechLocale: 'st-ZA', region: 'Middle East & Africa' },
  { code: 'tn', name: 'Tswana', nativeName: 'Setswana', short: 'TN', speechLocale: 'tn-ZA', region: 'Middle East & Africa' },

  // Europe
  { code: 'fr', name: 'French', nativeName: 'Français', short: 'FR', speechLocale: 'fr-FR', region: 'Europe' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', short: 'ES', speechLocale: 'es-ES', region: 'Europe' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', short: 'DE', speechLocale: 'de-DE', region: 'Europe' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', short: 'IT', speechLocale: 'it-IT', region: 'Europe' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', short: 'PT', speechLocale: 'pt-BR', region: 'Europe' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', short: 'NL', speechLocale: 'nl-NL', region: 'Europe' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', short: 'PL', speechLocale: 'pl-PL', region: 'Europe' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', short: 'RU', speechLocale: 'ru-RU', region: 'Europe' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', short: 'UK', speechLocale: 'uk-UA', region: 'Europe' },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', short: 'EL', speechLocale: 'el-GR', region: 'Europe' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', short: 'SV', speechLocale: 'sv-SE', region: 'Europe' },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk', short: 'NO', speechLocale: 'nb-NO', region: 'Europe' },
  { code: 'da', name: 'Danish', nativeName: 'Dansk', short: 'DA', speechLocale: 'da-DK', region: 'Europe' },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi', short: 'FI', speechLocale: 'fi-FI', region: 'Europe' },
  { code: 'is', name: 'Icelandic', nativeName: 'Íslenska', short: 'IS', speechLocale: 'is-IS', region: 'Europe' },
  { code: 'cs', name: 'Czech', nativeName: 'Čeština', short: 'CS', speechLocale: 'cs-CZ', region: 'Europe' },
  { code: 'sk', name: 'Slovak', nativeName: 'Slovenčina', short: 'SK', speechLocale: 'sk-SK', region: 'Europe' },
  { code: 'hu', name: 'Hungarian', nativeName: 'Magyar', short: 'HU', speechLocale: 'hu-HU', region: 'Europe' },
  { code: 'ro', name: 'Romanian', nativeName: 'Română', short: 'RO', speechLocale: 'ro-RO', region: 'Europe' },
  { code: 'bg', name: 'Bulgarian', nativeName: 'Български', short: 'BG', speechLocale: 'bg-BG', region: 'Europe' },
  { code: 'sr', name: 'Serbian', nativeName: 'Српски', short: 'SR', speechLocale: 'sr-RS', region: 'Europe' },
  { code: 'hr', name: 'Croatian', nativeName: 'Hrvatski', short: 'HR', speechLocale: 'hr-HR', region: 'Europe' },
  { code: 'bs', name: 'Bosnian', nativeName: 'Bosanski', short: 'BS', speechLocale: 'bs-BA', region: 'Europe' },
  { code: 'sl', name: 'Slovenian', nativeName: 'Slovenščina', short: 'SL', speechLocale: 'sl-SI', region: 'Europe' },
  { code: 'sq', name: 'Albanian', nativeName: 'Shqip', short: 'SQ', speechLocale: 'sq-AL', region: 'Europe' },
  { code: 'mk', name: 'Macedonian', nativeName: 'Македонски', short: 'MK', speechLocale: 'mk-MK', region: 'Europe' },
  { code: 'be', name: 'Belarusian', nativeName: 'Беларуская', short: 'BE', speechLocale: 'be-BY', region: 'Europe' },
  { code: 'lt', name: 'Lithuanian', nativeName: 'Lietuvių', short: 'LT', speechLocale: 'lt-LT', region: 'Europe' },
  { code: 'lv', name: 'Latvian', nativeName: 'Latviešu', short: 'LV', speechLocale: 'lv-LV', region: 'Europe' },
  { code: 'et', name: 'Estonian', nativeName: 'Eesti', short: 'ET', speechLocale: 'et-EE', region: 'Europe' },
  { code: 'ga', name: 'Irish', nativeName: 'Gaeilge', short: 'GA', speechLocale: 'ga-IE', region: 'Europe' },
  { code: 'cy', name: 'Welsh', nativeName: 'Cymraeg', short: 'CY', speechLocale: 'cy-GB', region: 'Europe' },
  { code: 'gd', name: 'Scottish Gaelic', nativeName: 'Gàidhlig', short: 'GD', speechLocale: 'gd-GB', region: 'Europe' },
  { code: 'mt', name: 'Maltese', nativeName: 'Malti', short: 'MT', speechLocale: 'mt-MT', region: 'Europe' },
  { code: 'eu', name: 'Basque', nativeName: 'Euskara', short: 'EU', speechLocale: 'eu-ES', region: 'Europe' },
  { code: 'ca', name: 'Catalan', nativeName: 'Català', short: 'CA', speechLocale: 'ca-ES', region: 'Europe' },
  { code: 'gl', name: 'Galician', nativeName: 'Galego', short: 'GL', speechLocale: 'gl-ES', region: 'Europe' },
  { code: 'lb', name: 'Luxembourgish', nativeName: 'Lëtzebuergesch', short: 'LB', speechLocale: 'lb-LU', region: 'Europe' },
  { code: 'fy', name: 'Frisian', nativeName: 'Frysk', short: 'FY', speechLocale: 'fy-NL', region: 'Europe' },
  { code: 'co', name: 'Corsican', nativeName: 'Corsu', short: 'CO', speechLocale: 'co-FR', region: 'Europe' },

  // Asia
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', short: 'HI', speechLocale: 'hi-IN', region: 'Asia' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', short: 'BN', speechLocale: 'bn-BD', region: 'Asia' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', short: 'PA', speechLocale: 'pa-IN', region: 'Asia' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', short: 'GU', speechLocale: 'gu-IN', region: 'Asia' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', short: 'MR', speechLocale: 'mr-IN', region: 'Asia' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', short: 'TA', speechLocale: 'ta-IN', region: 'Asia' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', short: 'TE', speechLocale: 'te-IN', region: 'Asia' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', short: 'KN', speechLocale: 'kn-IN', region: 'Asia' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', short: 'ML', speechLocale: 'ml-IN', region: 'Asia' },
  { code: 'si', name: 'Sinhala', nativeName: 'සිංහල', short: 'SI', speechLocale: 'si-LK', region: 'Asia' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', short: 'NE', speechLocale: 'ne-NP', region: 'Asia' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', short: 'OR', speechLocale: 'or-IN', region: 'Asia' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', short: 'AS', speechLocale: 'as-IN', region: 'Asia' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', short: 'SA', speechLocale: 'sa-IN', region: 'Global & Classical' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', short: 'ID', speechLocale: 'id-ID', region: 'Asia' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', short: 'MS', speechLocale: 'ms-MY', region: 'Asia' },
  { code: 'jv', name: 'Javanese', nativeName: 'Basa Jawa', short: 'JV', speechLocale: 'jv-ID', region: 'Asia' },
  { code: 'su', name: 'Sundanese', nativeName: 'Basa Sunda', short: 'SU', speechLocale: 'su-ID', region: 'Asia' },
  { code: 'tl', name: 'Filipino', nativeName: 'Filipino', short: 'TL', speechLocale: 'fil-PH', region: 'Asia' },
  { code: 'ceb', name: 'Cebuano', nativeName: 'Cebuano', short: 'CEB', speechLocale: 'ceb-PH', region: 'Asia' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', nativeName: '中文 (简体)', short: 'ZH', speechLocale: 'zh-CN', region: 'Asia' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', nativeName: '中文 (繁體)', short: 'ZHT', speechLocale: 'zh-TW', region: 'Asia' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', short: 'JA', speechLocale: 'ja-JP', region: 'Asia' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', short: 'KO', speechLocale: 'ko-KR', region: 'Asia' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', short: 'VI', speechLocale: 'vi-VN', region: 'Asia' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', short: 'TH', speechLocale: 'th-TH', region: 'Asia' },
  { code: 'lo', name: 'Lao', nativeName: 'ລາວ', short: 'LO', speechLocale: 'lo-LA', region: 'Asia' },
  { code: 'km', name: 'Khmer', nativeName: 'ខ្មែរ', short: 'KM', speechLocale: 'km-KH', region: 'Asia' },
  { code: 'my', name: 'Myanmar (Burmese)', nativeName: 'မြန်မာ', short: 'MY', speechLocale: 'my-MM', region: 'Asia' },
  { code: 'kk', name: 'Kazakh', nativeName: 'Қазақша', short: 'KK', speechLocale: 'kk-KZ', region: 'Asia' },
  { code: 'uz', name: 'Uzbek', nativeName: 'Oʻzbekcha', short: 'UZ', speechLocale: 'uz-UZ', region: 'Asia' },
  { code: 'ky', name: 'Kyrgyz', nativeName: 'Кыргызча', short: 'KY', speechLocale: 'ky-KG', region: 'Asia' },
  { code: 'tg', name: 'Tajik', nativeName: 'Тоҷикӣ', short: 'TG', speechLocale: 'tg-TJ', region: 'Asia' },
  { code: 'tk', name: 'Turkmen', nativeName: 'Türkmençe', short: 'TK', speechLocale: 'tk-TM', region: 'Asia' },
  { code: 'mn', name: 'Mongolian', nativeName: 'Монгол', short: 'MN', speechLocale: 'mn-MN', region: 'Asia' },
  { code: 'ka', name: 'Georgian', nativeName: 'ქართული', short: 'KA', speechLocale: 'ka-GE', region: 'Europe' },
  { code: 'hy', name: 'Armenian', nativeName: 'Հայերեն', short: 'HY', speechLocale: 'hy-AM', region: 'Europe' },

  // Americas, Pacific & Classical
  { code: 'ht', name: 'Haitian Creole', nativeName: 'Kreyòl Ayisyen', short: 'HT', speechLocale: 'ht-HT', region: 'Americas & Pacific' },
  { code: 'qu', name: 'Quechua', nativeName: 'Runasimi', short: 'QU', speechLocale: 'qu-PE', region: 'Americas & Pacific' },
  { code: 'gn', name: 'Guarani', nativeName: "Avañe'ẽ", short: 'GN', speechLocale: 'gn-PY', region: 'Americas & Pacific' },
  { code: 'mi', name: 'Maori', nativeName: 'Te Reo Māori', short: 'MI', speechLocale: 'mi-NZ', region: 'Americas & Pacific' },
  { code: 'haw', name: 'Hawaiian', nativeName: 'ʻŌlelo Hawaiʻi', short: 'HAW', speechLocale: 'haw-US', region: 'Americas & Pacific' },
  { code: 'sm', name: 'Samoan', nativeName: 'Gagana Samoa', short: 'SM', speechLocale: 'sm-WS', region: 'Americas & Pacific' },
  { code: 'eo', name: 'Esperanto', nativeName: 'Esperanto', short: 'EO', speechLocale: 'eo', region: 'Global & Classical' },
  { code: 'la', name: 'Latin', nativeName: 'Latina', short: 'LA', speechLocale: 'la', region: 'Global & Classical' },
] as const satisfies readonly LanguageMeta[];

export type SupportedLanguageCode = (typeof SUPPORTED_LANGUAGES)[number]['code'];

const LANGUAGE_MAP = new Map<string, LanguageMeta>(
  SUPPORTED_LANGUAGES.map((entry) => [entry.code, entry])
);

const ENGLISH_FALLBACK = SUPPORTED_LANGUAGES[0];

export const LANGUAGE_REGIONS: readonly LanguageRegion[] = [
  'Middle East & Africa',
  'Europe',
  'Asia',
  'Americas & Pacific',
  'Global & Classical',
];

export function isSupportedLanguage(code: unknown): code is SupportedLanguageCode {
  return typeof code === 'string' && LANGUAGE_MAP.has(code);
}

export function getLanguageMeta(code: string): LanguageMeta {
  return LANGUAGE_MAP.get(code) ?? ENGLISH_FALLBACK;
}

export function isRtlLanguage(code: string): boolean {
  return Boolean(LANGUAGE_MAP.get(code)?.rtl);
}

export function getLanguageSpeechLocale(code: string): string {
  return LANGUAGE_MAP.get(code)?.speechLocale ?? 'en-US';
}
