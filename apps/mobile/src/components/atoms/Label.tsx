import {StyleSheet, Text} from 'react-native';

import {useTheme} from '@/hooks/common/useTheme';

type LabelVariant = 'section' | 'field';

// section: kis, nagybetus felirat a kartyak szekcioi folott (pl. SZINKRONIZALAS).
// field: a beviteli mezok felirata, normal betumerettel, hogy ne "kiabaljon".
export function Label({children, variant = 'section'}: {children: string; variant?: LabelVariant}) {
  const theme = useTheme();
  const color = variant === 'field' ? theme.text : theme.textSecondary;
  return <Text style={[styles[variant], {color}]}>{children}</Text>;
}

const styles = StyleSheet.create({
  section: {fontSize: 13, lineHeight: 18, fontWeight: '600', textTransform: 'uppercase'},
  field: {fontSize: 14, lineHeight: 20, fontWeight: '600'},
});
