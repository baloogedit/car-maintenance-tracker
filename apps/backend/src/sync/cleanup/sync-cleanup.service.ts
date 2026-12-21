import {Injectable, Logger} from '@nestjs/common';
import {Cron, CronExpression} from '@nestjs/schedule';

import {
  SYNC_MUTATION_RETENTION_DAYS,
  SYNC_STATE_PURGED_VERSION,
  SYNC_TOMBSTONE_RETENTION_DAYS,
} from '../../shared/constants/sync.constants';
import {PrismaService} from '../../shared/modules/db/prisma.service';
import {nextPurgedVersion, retentionCutoff} from '../../shared/policies/sync.policy';
import {SyncDb} from '../handlers/sync-entity-handler.interface';

export interface SyncCleanupResult {
  mutations: number; // torolt SyncMutation sorok
  tombstones: number; // fizikailag torolt tombstone-ok (jarmu + tankolas)
  purgedVersion: string | null; // az uj purgedVersion (null = meg sosem torlodott semmi)
}

// A szinkron takaritasa, naponta egyszer:
//   1. SyncMutation: 30 nap utan torolheto. Az idempotenciahoz csak addig kell,
//      amig egy elveszett valasz utan a telefon ujrakuldheti ugyanazt (nehany perc).
//   2. Tombstone-ok: a torolt sorok 90 nap utan fizikailag is torlodnek. A torles
//      idejet az updated_at adja (a szerver ideje), nem a deletedAt: az offline
//      torlesnel az a telefon (akar regi) ideje.
//      A torolt sorok legnagyobb versionje a SyncState purgedVersion-be kerul; az
//      ennel regebbi kurzorral jovo pull 410-et kap (SyncPullService), mert a
//      torlesrol mar nem tudna szolni. A telefon ilyenkor since=0-rol ujrahuz.
//
// Uj szinkronizalt tabla: a purgeTombstones-ban is fel kell venni, a gyereket a
// szulo (jarmu) elott.
@Injectable()
export class SyncCleanupService {
  private readonly logger = new Logger(SyncCleanupService.name);

  constructor(private readonly prisma: PrismaService) {}

  // Hajnali 3-kor (a szerver ideje szerint), amikor a legkisebb a forgalom.
  @Cron(CronExpression.EVERY_DAY_AT_3AM, {name: 'sync-cleanup'})
  async runScheduled(): Promise<void> {
    const result = await this.run(new Date());
    this.logger.log(
      `Szinkron takaritas: ${result.mutations} SyncMutation, ${result.tombstones} tombstone torolve`,
    );
  }

  async run(now: Date): Promise<SyncCleanupResult> {
    const {count: mutations} = await this.prisma.syncMutation.deleteMany({
      where: {createdAt: {lt: retentionCutoff(now, SYNC_MUTATION_RETENTION_DAYS)}},
    });
    const cutoff = retentionCutoff(now, SYNC_TOMBSTONE_RETENTION_DAYS);
    const {tombstones, purgedVersion} = await this.prisma.$transaction((tx) =>
      this.purgeTombstones(tx, cutoff),
    );
    return {mutations, tombstones, purgedVersion};
  }

  // Egy tranzakcioban: a torolt sorok es az uj purgedVersion egyszerre latszik.
  private async purgeTombstones(
    tx: SyncDb,
    cutoff: Date,
  ): Promise<{tombstones: number; purgedVersion: string | null}> {
    // a torolt tankolasok, es a torolt jarmuvek osszes tankolasa (azok a jarmuvel
    // egyutt lettek tombstone-ok)
    const fuelLogs = await tx.$queryRaw<{version: bigint}[]>`
      DELETE f
      OUTPUT CAST(deleted.version AS bigint) AS version
      FROM [dbo].[FuelLog] f
      JOIN [dbo].[Vehicle] v ON v.id = f.vehicleId
      WHERE (f.deletedAt IS NOT NULL AND f.updated_at < ${cutoff})
         OR (v.deletedAt IS NOT NULL AND v.updated_at < ${cutoff})`;
    // az ertesites idegen kulcsa nem kaszkados (NoAction), ezert kezzel
    await tx.notification.deleteMany({
      where: {vehicle: {deletedAt: {not: null}, updatedAt: {lt: cutoff}}},
    });
    // a jarmu tobbi (meg nem szinkronizalt) bejegyzese kaszkaddal torlodik
    const vehicles = await tx.$queryRaw<{version: bigint}[]>`
      DELETE FROM [dbo].[Vehicle]
      OUTPUT CAST(deleted.version AS bigint) AS version
      WHERE deletedAt IS NOT NULL AND updated_at < ${cutoff}`;

    const purged = [...fuelLogs, ...vehicles].map((row) => BigInt(row.version));
    const state = await tx.syncState.findUnique({where: {key: SYNC_STATE_PURGED_VERSION}});
    const current = state ? BigInt(state.value) : null;
    const next = nextPurgedVersion(current, purged);
    if (next !== null && next !== current) {
      await tx.syncState.upsert({
        where: {key: SYNC_STATE_PURGED_VERSION},
        create: {key: SYNC_STATE_PURGED_VERSION, value: String(next)},
        update: {value: String(next)},
      });
    }
    return {tombstones: purged.length, purgedVersion: next === null ? null : String(next)};
  }
}
