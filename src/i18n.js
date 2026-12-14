import de from './locales/de.js';
import en from './locales/en.js';
import es from './locales/es.js';
import fr from './locales/fr.js';
import ja from './locales/ja.js';
import ko from './locales/ko.js';
import pt from './locales/pt.js';
import ru from './locales/ru.js';
import zh from './locales/zh.js';
import zhHant from './locales/zh-Hant.js';

// UI strings live in src/locales/<code>.js and use {name} placeholders for interpolation.
const messages = { zh, 'zh-Hant': zhHant, en, ja, ko, es, fr, de, pt, ru };
const FALLBACK_LANGUAGE = 'en';

// Labels are shown in their own language so every visitor can find theirs.
export const LANGUAGES = [
  { code: 'zh', label: '简体中文', htmlLang: 'zh-CN' },
  { code: 'zh-Hant', label: '繁體中文', htmlLang: 'zh-Hant' },
  { code: 'en', label: 'English', htmlLang: 'en' },
  { code: 'ja', label: '日本語', htmlLang: 'ja' },
  { code: 'ko', label: '한국어', htmlLang: 'ko' },
  { code: 'es', label: 'Español', htmlLang: 'es' },
  { code: 'fr', label: 'Français', htmlLang: 'fr' },
  { code: 'de', label: 'Deutsch', htmlLang: 'de' },
  { code: 'pt', label: 'Português', htmlLang: 'pt' },
  { code: 'ru', label: 'Русский', htmlLang: 'ru' }
];

const STORAGE_KEY = 'myqrcode-lang';
let currentLanguage = detectLanguage();

function isSupported(code) {
  return LANGUAGES.some((language) => language.code === code);
}

// Map a BCP 47 tag such as "zh-TW", "pt-BR" or "en-US" to a supported language code.
function matchLanguageTag(tag) {
  if (!tag) return null;
  const normalized = tag.toLowerCase();

  if (normalized.startsWith('zh')) {
    return /^zh-(hant|tw|hk|mo)\b/.test(normalized) ? 'zh-Hant' : 'zh';
  }

  const primary = normalized.split('-')[0];
  return isSupported(primary) ? primary : null;
}

// Priority: ?lang= in the URL, then the saved choice, then the browser's preferred languages.
function detectLanguage() {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (isSupported(fromUrl)) return fromUrl;
  const matchedUrl = matchLanguageTag(fromUrl);
  if (matchedUrl) return matchedUrl;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isSupported(saved)) return saved;
  } catch {
    // Storage can be unavailable (e.g. privacy mode); fall through to the browser language.
  }

  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of preferred) {
    const match = matchLanguageTag(tag);
    if (match) return match;
  }

  return FALLBACK_LANGUAGE;
}

export function getLanguage() {
  return currentLanguage;
}

export function setLanguage(code) {
  if (!isSupported(code)) return;
  currentLanguage = code;
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Ignore storage failures; the choice still applies for this visit.
  }
}

export function t(key, params = {}) {
  const template = messages[currentLanguage][key] ?? messages[FALLBACK_LANGUAGE][key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}
