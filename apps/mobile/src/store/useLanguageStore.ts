import {create} from 'zustand';

import type {LanguageSetting} from '@/i18n/i18n';

// A Profilban valasztott nyelv-beallitas: 'system' = a telefon nyelvet koveti.
// A tenyleges nyelv az i18n peldanyban van (i18n.language); ez csak azt tarolja,
// mit valasztott a felhasznalo, hogy a valaszto a "Rendszer" gombot jelolje.
interface LanguageState {
  setting: LanguageSetting;
  setSetting: (setting: LanguageSetting) => void;
}

export const useLanguageStore = create<LanguageState>()((set) => ({
  setting: 'system',
  setSetting: (setting) => set({setting}),
}));
