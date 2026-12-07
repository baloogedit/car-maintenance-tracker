import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {Label} from '@/components/atoms/Label';
import {InfoRow} from '@/components/molecules/common/InfoRow';
import {ThemeSelector} from '@/components/molecules/profile/ThemeSelector';
import {SyncPanel} from '@/components/organisms/sync/SyncPanel';
import {API_BASE_URL} from '@/constants/apiConfig';
import {ROLE_LABELS} from '@/constants/UserRoles';
import {useLogout} from '@/hooks/user/useLogout';
import {useCurrentUser} from '@/store/useAuthStore';
import {fullName} from '@/utils/formatters';

// Profil > Privat: szemelyes adatok, szinkron, tema, kijelentkezes.
export function PrivateProfilePanel() {
  const user = useCurrentUser();
  const logout = useLogout();
  return (
    <>
      <Card>
        <AppText variant="subtitle">{fullName(user)}</AppText>
        <InfoRow label="E-mail" value={user.email} />
        <InfoRow label="Szerepkör" value={ROLE_LABELS[user.role]} />
      </Card>
      <SyncPanel />
      <Card>
        <ThemeSelector />
      </Card>
      {/* fejlesztoi info: csak dev buildben latszik, a felhasznalonak nem mond semmit */}
      {__DEV__ ? (
        <Card>
          <Label>Szerver</Label>
          <AppText variant="muted" selectable>
            {API_BASE_URL}
          </AppText>
        </Card>
      ) : null}
      <Button
        title="Kijelentkezés"
        variant="danger"
        icon={{ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout'}}
        onPress={logout}
      />
    </>
  );
}
