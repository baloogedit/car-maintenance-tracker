import {useTranslation} from 'react-i18next';

import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {ErrorText} from '@/components/atoms/ErrorText';
import {Label} from '@/components/atoms/Label';
import {InfoRow} from '@/components/molecules/common/InfoRow';
import {SyncStatusPill} from '@/components/molecules/sync/SyncStatusPill';
import {useSyncNow} from '@/hooks/sync/useSyncNow';
import {useSyncStore} from '@/store/useSyncStore';
import {formatDateTime} from '@/utils/formatters';

// Profil > Privat: a szinkron allapota es kezi inditasa.
export function SyncPanel() {
  const {t} = useTranslation();
  const pending = useSyncStore((state) => state.pendingCount);
  const failed = useSyncStore((state) => state.failedCount);
  const lastSyncAt = useSyncStore((state) => state.lastSyncAt);
  const lastError = useSyncStore((state) => state.lastError);
  const {refreshing, syncNow, retryFailedNow} = useSyncNow();

  return (
    <Card>
      <Label>{t('sync.title')}</Label>
      <SyncStatusPill />
      <InfoRow
        label={t('sync.lastSync')}
        value={lastSyncAt ? formatDateTime(lastSyncAt) : t('sync.never')}
      />
      <InfoRow label={t('sync.pendingLabel')} value={pending} />
      {failed > 0 ? <InfoRow label={t('sync.rejectedLabel')} value={failed} /> : null}
      <ErrorText message={lastError} />
      <AppText variant="muted">{t('sync.info')}</AppText>
      <Button
        title={t('sync.syncNow')}
        variant="secondary"
        loading={refreshing}
        onPress={syncNow}
      />
      {failed > 0 ? (
        <Button title={t('sync.retryRejected')} variant="secondary" onPress={retryFailedNow} />
      ) : null}
    </Card>
  );
}
