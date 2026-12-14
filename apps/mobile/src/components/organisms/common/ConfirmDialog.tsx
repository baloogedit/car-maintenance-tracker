import {useTranslation} from 'react-i18next';
import {Modal, Pressable, StyleSheet, View} from 'react-native';

import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {Radius, Spacing} from '@/constants/theme';
import {useTheme} from '@/hooks/common/useTheme';
import {useConfirmStore} from '@/store/useConfirmStore';

// Sajat megerosito ablak (a rendszer Alert-je helyett), a tema szineivel.
// A gyoker _layout-ban egyszer van kirajzolva; a confirmAction() (utils/confirm.ts) nyitja.
export function ConfirmDialog() {
  const {t} = useTranslation();
  const theme = useTheme();
  const request = useConfirmStore((state) => state.request);
  const answer = useConfirmStore((state) => state.answer);

  return (
    <Modal
      visible={request !== null}
      transparent
      animationType="fade"
      // edge-to-edge Androidon a sotet hatter az allapotsavra is rakerul
      statusBarTranslucent
      // Android vissza gomb = Mege
      onRequestClose={() => answer(false)}
    >
      <View style={styles.backdrop}>
        {/* a hatterre koppintas is "Mege" */}
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityLabel={t('common.close')}
          onPress={() => answer(false)}
        />
        <View
          accessibilityViewIsModal
          style={[styles.card, {backgroundColor: theme.surface, borderColor: theme.line}]}
        >
          <AppText variant="subtitle">{request?.title}</AppText>
          <AppText variant="muted">{request?.message}</AppText>
          <View style={styles.buttons}>
            <Button
              title={request?.confirmLabel ?? ''}
              variant="danger"
              onPress={() => answer(true)}
            />
            <Button title={t('common.cancel')} variant="secondary" onPress={() => answer(false)} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.five,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.medium + 4,
    padding: Spacing.five,
    gap: Spacing.three,
  },
  buttons: {gap: Spacing.two, marginTop: Spacing.two},
});
