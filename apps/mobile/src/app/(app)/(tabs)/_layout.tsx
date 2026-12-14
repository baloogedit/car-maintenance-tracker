import {router, Tabs} from 'expo-router';
import {useTranslation} from 'react-i18next';
import {Pressable, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {Icon} from '@/components/atoms/Icon';
import {Radius, Spacing} from '@/constants/theme';
import {useTheme} from '@/hooks/common/useTheme';

// Also fulsav: Jarmuvek, kozepen a + (uj bejegyzes), Profil. A teljes terv
// (Fooldal, +, Penzugy, Diagnozis) a ui-terv.html-ben van; ide most csak a
// backenden mar kesz reszek kerultek.
export default function TabsLayout() {
  const {t} = useTranslation();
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
          title: t('nav.vehicles'),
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
          title: t('nav.newEntry'),
          tabBarLabel: () => null,
          tabBarAccessibilityLabel: t('nav.newEntry'),
          // sajat gomb: nagy, kerek, a fulsav fole emelkedik, halvany gyuruvel
          tabBarButton: (props) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('nav.newEntry')}
              onPress={props.onPress}
              style={styles.plusSlot}
            >
              <View
                style={[
                  styles.plusRing,
                  {backgroundColor: theme.primarySoft, borderColor: theme.line},
                ]}
              >
                <View style={[styles.plus, {backgroundColor: theme.primary}]}>
                  <Icon
                    name={{ios: 'plus', android: 'add', web: 'add'}}
                    color={theme.onPrimary}
                    size={30}
                  />
                </View>
              </View>
            </Pressable>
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
          title: t('nav.profile'),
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
  // a ful helye a savban: a gyuru a sav folott kezdodik, a + gomb kozepen van
  plusSlot: {flex: 1, alignItems: 'center', justifyContent: 'flex-start'},
  plusRing: {
    width: 72,
    height: 72,
    marginTop: -38,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: {
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    // arnyek (iOS / web), elevation (Android)
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 3},
    elevation: 6,
  },
});
