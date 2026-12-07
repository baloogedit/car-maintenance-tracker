import {router, Tabs} from 'expo-router';
import {StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {Icon} from '@/components/atoms/Icon';
import {Radius, Spacing} from '@/constants/theme';
import {useTheme} from '@/hooks/useTheme';

// Also fulsav: Jarmuvek, kozepen a + (uj bejegyzes), Profil. A teljes terv
// (Fooldal, +, Penzugy, Diagnozis) a ui-terv.html-ben van; ide most csak a
// backenden mar kesz reszek kerultek.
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
        name="quick"
        options={{
          title: 'Új',
          tabBarLabel: () => null,
          tabBarAccessibilityLabel: 'Új bejegyzés',
          tabBarIcon: () => (
            <View style={[styles.plus, {backgroundColor: theme.primary}]}>
              <Icon
                name={{ios: 'plus', android: 'add', web: 'add'}}
                color={theme.onPrimary}
                size={22}
              />
            </View>
          ),
        }}
        listeners={{
          // nem a ful nyilik meg, hanem az "Uj bejegyzes" ablak a fulek folott
          tabPress: (event) => {
            event.preventDefault();
            router.push('/add');
          },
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

const styles = StyleSheet.create({
  // a + kiemelt, kerek gomb a ful kozepen
  plus: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
