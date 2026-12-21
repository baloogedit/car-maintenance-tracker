import {HeaderHeightContext} from 'expo-router/react-navigation';
import {type ReactNode, useContext} from 'react';
import {KeyboardAvoidingView, RefreshControl, ScrollView, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {AppText} from '@/components/atoms/AppText';
import {Spacing} from '@/constants/theme';
import {useTheme} from '@/hooks/common/useTheme';

interface ScreenContainerProps {
  children: ReactNode;
  // A fuleken nincs navigacios fejlec: ott a kepernyo maga rajzolja ki a cimet
  // (es a jobb oldali gombot), a felso biztonsagi savval egyutt.
  title?: string;
  headerRight?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}

// Gorgetheto kepernyo-keret egyseges hatterrel es margoval; lehuzasra frissit.
// A KeyboardAvoidingView a billentyuzet magassagaval osszehuzza a gorgetheto reszt,
// igy az also mezok (pl. VIN) nem kerulnek a billentyuzet ala (edge-to-edge Androidon sem).
export function ScreenContainer({
  children,
  title,
  headerRight,
  refreshing = false,
  onRefresh,
}: ScreenContainerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // a navigacios fejlec magassaga (fulek alatt 0): ennyivel lejjebb kezdodik a kepernyo
  const headerHeight = useContext(HeaderHeightContext) ?? 0;
  return (
    <KeyboardAvoidingView
      // Fejlec nelkul (fulek) a felso biztonsagi sav a gorgetheto reszen KIVUL van: ha
      // a ScrollView tartalmaba kerulne, gorgeteskor a tartalom becsuszna az allapotsor
      // (ora, ertesitesi ikonok) ala, mert edge-to-edge Androidon az atlatszo.
      style={[
        styles.flex,
        {backgroundColor: theme.background},
        title ? {paddingTop: insets.top} : undefined,
      ]}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <ScrollView
        style={{backgroundColor: theme.background}}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior={title ? 'never' : 'automatic'}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.primary}
              colors={[theme.primary]}
            />
          ) : undefined
        }
      >
        {title ? (
          <View style={styles.header}>
            <AppText variant="title">{title}</AppText>
            {headerRight}
          </View>
        ) : null}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  content: {padding: Spacing.four, gap: Spacing.four, paddingBottom: Spacing.six},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
});
