import {Alert, Platform} from 'react-native';

import i18n from '@/i18n/i18n';
import {useConfirmStore} from '@/store/useConfirmStore';

// Megerosito kerdes sajat ablakkal (components/organisms/common/ConfirmDialog.tsx, a gyoker
// _layout-ban). true = a felhasznalo megerositette, false = Mege / hatter / vissza.
export function confirmAction(
  title: string,
  message: string,
  confirmLabel: string,
): Promise<boolean> {
  return new Promise((resolve) => {
    useConfirmStore.getState().open({title, message, confirmLabel, resolve});
  });
}

export function showError(message: string) {
  if (Platform.OS === 'web') {
    window.alert(message);
    return;
  }
  Alert.alert(i18n.t('common.error'), message);
}
