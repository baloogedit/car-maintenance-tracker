import {useTranslation} from 'react-i18next';

import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {Label} from '@/components/atoms/Label';
import {InfoRow} from '@/components/molecules/common/InfoRow';
import {LanguageSelector} from '@/components/molecules/profile/LanguageSelector';
import {ThemeSelector} from '@/components/molecules/profile/ThemeSelector';
import {SyncPanel} from '@/components/organisms/sync/SyncPanel';
import {API_BASE_URL} from '@/constants/apiConfig';
import {useLogout} from '@/hooks/user/useLogout';
import {useCurrentUser} from '@/store/useAuthStore';
import {fullName} from '@/utils/formatters';

// Profil > Privat: szemelyes adatok, szinkron, tema es nyelv, kijelentkezes.
export function PrivateProfilePanel() {
  const {t} = useTranslation();
  const user = useCurrentUser();
  const logout = useLogout();
  return (
    <>
      <Card>
        <AppText variant="subtitle">{fullName(user)}</AppText>
        <InfoRow label={t('common.email')} value={user.email} />
        <InfoRow label={t('profile.role')} value={t(`role.${user.role}`)} />
      </Card>
      <SyncPanel />
      <Card>
        <ThemeSelector />
        <LanguageSelector />
      </Card>
      {/* fejlesztoi info: csak dev buildben latszik, a felhasznalonak nem mond semmit */}
      {__DEV__ ? (
        <Card>
          <Label>{t('profile.server')}</Label>
          <AppText variant="muted" selectable>
            {API_BASE_URL}
          </AppText>
        </Card>
      ) : null}
      <Button
        title={t('auth.logout')}
        variant="danger"
        icon={{ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout'}}
        onPress={logout}
      />
    </>
  );
}
