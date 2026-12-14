import {useState} from 'react';
import {useTranslation} from 'react-i18next';

import {SegmentedControl, type SegmentOption} from '@/components/molecules/common/SegmentedControl';
import {ScreenContainer} from '@/components/organisms/common/ScreenContainer';
import {CompanyPanel} from '@/components/organisms/company/CompanyPanel';
import {PrivateProfilePanel} from '@/components/organisms/profile/PrivateProfilePanel';
import {useCurrentUser} from '@/store/useAuthStore';

type ProfileSection = 'private' | 'company';

export default function ProfileScreen() {
  const {t} = useTranslation();
  const sectionOptions: SegmentOption<ProfileSection>[] = [
    {value: 'private', label: t('profile.private')},
    {value: 'company', label: t('profile.company')},
  ];
  const user = useCurrentUser();
  const [section, setSection] = useState<ProfileSection>('private');
  // Cegvaltaskor (csatlakozas, kilepes) a key miatt uj panel jon letre, friss adatokkal.
  const companyPanelKey = user.companyId ?? 'no-company';
  return (
    <ScreenContainer title={t('nav.profile')}>
      <SegmentedControl options={sectionOptions} value={section} onChange={setSection} />
      {section === 'private' ? <PrivateProfilePanel /> : <CompanyPanel key={companyPanelKey} />}
    </ScreenContainer>
  );
}
