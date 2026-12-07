import {Appearance, Platform} from 'react-native';
import {create} from 'zustand';

// 'system' = a telefon beallitasat koveti; a Profil fulon kezzel is valthato.
export type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>()((set) => ({
  mode: 'system',
  setMode: (mode) => {
    // A rendszer ablakai (pl. a datumvalaszto) is a valasztott temat kovessek, ne a
    // telefonet. Weben nincs ilyen beallitas.
    if (Platform.OS !== 'web') {
      Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
    }
    set({mode});
  },
}));
