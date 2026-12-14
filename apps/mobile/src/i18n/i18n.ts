import {createInstance} from 'i18next';
import {initReactI18next, useTranslation} from 'react-i18next';

import {
  FUEL_LOG_MAX_COST,
  FUEL_LOG_MAX_QUANTITY,
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
  VEHICLE_MAX_YEAR,
  VEHICLE_MIN_YEAR,
  VIN_LENGTH,
} from '@/constants/validation.constants';
import {getSecureItem, setSecureItem} from '@/utils/storage/secureStorage';

import {en} from './locales/en';
import {hu} from './locales/hu';

// A tamogatott nyelvek. Az alapnyelv a magyar: ha egy kulcs angolul hianyozna,
// a magyar szoveg latszik (fallbackLng).
export const LANGUAGES = ['hu', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

// A szamok es datumok formazasa nyelvenkent (utils/formatters.ts).
const LOCALES: Record<Language, string> = {hu: 'hu-HU', en: 'en-GB'};

const LANGUAGE_KEY = 'language';

// Sajat peldany (nem a globalis i18next): a react-i18next ezt kapja meg.
const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: {hu: {translation: hu}, en: {translation: en}},
  lng: 'hu',
  fallbackLng: 'hu',
  interpolation: {
    escapeValue: false, // React Native nem HTML, nincs mit escape-elni
    // a validacios korlatok minden szovegben elerhetok, pl. {{passwordMin}}
    defaultVariables: {
      passwordMin: PASSWORD_MIN_LENGTH,
      passwordMaxBytes: PASSWORD_MAX_BYTES,
      yearMin: VEHICLE_MIN_YEAR,
      yearMax: VEHICLE_MAX_YEAR,
      vinLength: VIN_LENGTH,
      quantityMax: FUEL_LOG_MAX_QUANTITY,
      costMax: FUEL_LOG_MAX_COST,
    },
  },
});

export function currentLanguage(): Language {
  return (LANGUAGES as readonly string[]).includes(i18n.language)
    ? (i18n.language as Language)
    : 'hu';
}

export function currentLocale(): string {
  return LOCALES[currentLanguage()];
}

// Nyelvvaltas a Profil fulon: azonnal atvalt (a useTranslation-t hasznalo
// komponensek ujrarajzolodnak), es elmentjuk a kovetkezo inditasra.
export async function changeLanguage(language: Language): Promise<void> {
  await i18n.changeLanguage(language);
  await setSecureItem(LANGUAGE_KEY, language);
}

// Inditaskor a mentett nyelv visszaallitasa (a gyoker _layout hivja).
export async function restoreLanguage(): Promise<void> {
  const saved = await getSecureItem(LANGUAGE_KEY);
  if (saved && (LANGUAGES as readonly string[]).includes(saved) && saved !== i18n.language) {
    await i18n.changeLanguage(saved);
  }
}

// Kodbol jovo kulcs forditasa (pl. a zod hibauzenete 'validation.required', vagy
// a backend hibakodja 'errors.VEHICLE_NOT_FOUND'). Ha nincs ilyen kulcs, a
// fallback (vagy maga a szoveg) marad. A tipusos t() csak ismert kulcsot fogad,
// ezert itt egyszer, egy helyen kerul at a string.
export function translateKey(key: string, fallback?: string): string {
  if (!i18n.exists(key)) {
    return fallback ?? key;
  }
  return i18n.t(key as 'common.error');
}

// Ugyanez komponensben: a nyelv valtasakor a komponens ujrarajzolodik.
export function useTranslateKey() {
  const {t, i18n: instance} = useTranslation();
  return (key: string, fallback?: string): string =>
    instance.exists(key) ? t(key as 'common.error') : (fallback ?? key);
}

export default i18n;
