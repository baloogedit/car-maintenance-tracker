import {getLocales} from 'expo-localization';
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
import {useLanguageStore} from '@/store/useLanguageStore';
import {getSecureItem, setSecureItem} from '@/utils/storage/secureStorage';

import {en} from './locales/en';
import {hu} from './locales/hu';

// A tamogatott nyelvek. Az alapnyelv a magyar: ha egy kulcs angolul hianyozna,
// a magyar szoveg latszik (fallbackLng).
export const LANGUAGES = ['hu', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

// A Profilban valaszthato beallitas: egy nyelv, vagy 'system' = a telefon nyelve.
export type LanguageSetting = Language | 'system';

// A szamok es datumok formazasa nyelvenkent (utils/formatters.ts).
const LOCALES: Record<Language, string> = {hu: 'hu-HU', en: 'en-GB'};

const LANGUAGE_KEY = 'language';

function isLanguage(value: string | null): value is Language {
  return value !== null && (LANGUAGES as readonly string[]).includes(value);
}

// A telefon nyelve, ha tamogatjuk; minden mas nyelvu telefonon (pl. roman) a
// magyar, mert az az alapnyelv. A getLocales() a telefon nyelveit adja
// fontossagi sorrendben, weben a bongeszoet.
export function deviceLanguage(): Language {
  const code = getLocales()[0]?.languageCode ?? null;
  return isLanguage(code) ? code : 'hu';
}

// Sajat peldany (nem a globalis i18next): a react-i18next ezt kapja meg.
const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: {hu: {translation: hu}, en: {translation: en}},
  // mar az elso kepernyo a telefon nyelven jelenik meg; a mentett kezi
  // valasztast a restoreLanguage tolti vissza
  lng: deviceLanguage(),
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
  return isLanguage(i18n.language) ? i18n.language : 'hu';
}

export function currentLocale(): string {
  return LOCALES[currentLanguage()];
}

async function applySetting(setting: LanguageSetting): Promise<void> {
  useLanguageStore.getState().setSetting(setting);
  const language = setting === 'system' ? deviceLanguage() : setting;
  if (language !== i18n.language) {
    await i18n.changeLanguage(language);
  }
}

// Nyelvvaltas a Profil fulon: azonnal atvalt (a useTranslation-t hasznalo
// komponensek ujrarajzolodnak), es elmentjuk a kovetkezo inditasra.
export async function changeLanguage(setting: LanguageSetting): Promise<void> {
  await applySetting(setting);
  await setSecureItem(LANGUAGE_KEY, setting);
}

// Inditaskor a mentett beallitas visszaallitasa (a gyoker _layout hivja). Ha
// meg nincs mentve (vagy 'system'), a telefon nyelve marad.
export async function restoreLanguage(): Promise<void> {
  const saved = await getSecureItem(LANGUAGE_KEY);
  await applySetting(isLanguage(saved) ? saved : 'system');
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
