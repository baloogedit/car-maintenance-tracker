import {Tabs} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {Icon} from '@/components/atoms/Icon';
import {Spacing} from '@/constants/theme';
import {useTheme} from '@/hooks/useTheme';

// Also fulsav: Jarmuvek es Profil. A teljes terv (Fooldal, +, Penzugy, Diagnozis)
// a ui-terv.html-ben van; ide most csak a backenden mar kesz reszek kerultek.
export default function TabsLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      // Edge-to-edge Androidon rejtett gesztussavval az also inset 0, ilyenkor a felirat
      // a kijelzo szelere kerulne. Legalabb 8 px also hely mindig legyen; ahol a rendszer
      // nagyobbat ad (iPhone, haromgombos Android), ott az marad, nem duplazodik.
      safeAreaInsets={{bottom: Math.max(insets.bottom, Spacing.two)}}
      screenOptions={{
        headerShown: false, // a fuleken a kepernyo maga rajzolja a cimet
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {backgroundColor: theme.surface, borderTopColor: theme.line},
        tabBarLabelStyle: {fontSize: 12, fontWeight: '600'},
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Járművek',
          tabBarIcon: ({color}) => (
            <Icon
              name={{ios: 'car.fill', android: 'directions_car', web: 'directions_car'}}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({color}) => (
            <Icon
              name={{
                ios: 'person.crop.circle',
                android: 'account_circle',
                web: 'account_circle',
              }}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
