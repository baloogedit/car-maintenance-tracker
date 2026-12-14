import {useTranslation} from 'react-i18next';

import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {ErrorText} from '@/components/atoms/ErrorText';
import {Label} from '@/components/atoms/Label';
import {CreateCompanyForm} from '@/components/forms/CompanyForms/CreateCompanyForm';
import {JoinCompanyForm} from '@/components/forms/CompanyForms/JoinCompanyForm';
import {InfoRow} from '@/components/molecules/common/InfoRow';
import {MemberRow} from '@/components/molecules/company/MemberRow';
import {useCompanyPage} from '@/hooks/company/useCompanyPage';

// Profil > Ceg: maganszemelynek csatlakozas / cegalapitas, ceges felhasznalonak a
// ceg adatai, adminnak a kod es a taglista is.
export function CompanyPanel() {
  const {t} = useTranslation();
  const page = useCompanyPage();
  const {user, isAdmin, company} = page;

  if (!user.companyId) {
    return (
      <>
        <AppText variant="muted">{t('company.privateIntro')}</AppText>
        <JoinCompanyForm />
        <CreateCompanyForm />
      </>
    );
  }

  return (
    <>
      <ErrorText message={page.error} />
      {company ? (
        <Card>
          <AppText variant="subtitle">{company.name}</AppText>
          <InfoRow label={t('company.taxId')} value={company.taxId} />
          <InfoRow label={t('company.myRole')} value={t(`role.${user.role}`)} />
        </Card>
      ) : null}

      {isAdmin && company?.joinCode ? (
        <Card>
          <Label>{t('company.joinCode')}</Label>
          <AppText variant="title" selectable style={{letterSpacing: 3}}>
            {company.joinCode}
          </AppText>
          <AppText variant="muted">{t('company.joinCodeHint')}</AppText>
          <Button title={t('company.shareCode')} variant="secondary" onPress={page.shareJoinCode} />
          <Button
            title={t('company.newCode')}
            variant="secondary"
            onPress={page.regenerateJoinCode}
          />
        </Card>
      ) : null}

      {isAdmin ? (
        <Card>
          <Label>{t('company.members', {count: page.members.length})}</Label>
          {page.members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              isMe={member.id === user.id}
              onToggleRole={() => page.toggleMemberRole(member)}
              onRemove={() => page.removeMember(member)}
            />
          ))}
        </Card>
      ) : null}

      <Button
        title={t('company.leave')}
        variant="danger"
        onPress={page.leaveCompany}
        loading={page.leaving}
      />
    </>
  );
}
